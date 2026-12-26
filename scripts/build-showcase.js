#!/usr/bin/env node
// ================================================
// Build projects + AI Lab JSON from markdown files
// Zero dependencies. Run: node scripts/build-showcase.js
//
// Sources:
//   content/projects/*.md         type: project
//   content/ai-lab/*.md           type: gallery | idea
//
// Outputs:
//   content/projects-data.json    { projects: [...] }
//   content/ai-lab-data.json      { gallery: [...], ideas: [...] }
// ================================================

const fs = require('fs');
const path = require('path');
const { parseFrontmatter, withZh } = require('./lib/frontmatter');
const { buildProjectStories } = require('./build-project-stories');

const ROOT = path.resolve(__dirname, '..');
const PROJECTS_SRC = path.join(ROOT, 'content', 'projects');
const AI_LAB_SRC = path.join(ROOT, 'content', 'ai-lab');
const PROJECTS_OUT = path.join(ROOT, 'content', 'projects-data.json');
const AI_LAB_OUT = path.join(ROOT, 'content', 'ai-lab-data.json');
const labels = require('../content/projects-ui.json').translations;
const categories = Object.fromEntries(Object.entries(labels)
    .filter(([key]) => key.startsWith('category.'))
    .map(([key, value]) => [key.slice('category.'.length), value]));

const REQUIRED = {
    project: ['slug', 'title', 'oneLiner', 'role', 'time', 'outcome', 'tags', 'category', 'keywords'],
    gallery: ['id', 'title', 'goal', 'prompt', 'model', 'date', 'image'],
    idea:    ['id', 'title', 'content', 'tags', 'date'],
};

function validate(fm, file) {
    if (!fm.type) {
        throw new Error(`${file}: missing required field "type"`);
    }
    if (!REQUIRED[fm.type]) {
        throw new Error(`${file}: unknown type "${fm.type}" (must be project|gallery|idea)`);
    }
    for (const field of REQUIRED[fm.type]) {
        const value = fm[field];
        if (value === undefined || value === null || value === '' ||
            (Array.isArray(value) && value.length === 0)) {
            throw new Error(`${file}: missing required field "${field}" for type "${fm.type}"`);
        }
    }
}

// Flat keys like linkDemo/linkRepo/linkFigma become nested { demo, repo, figma }.
const LINK_KEYS = ['demo', 'repo', 'figma', 'game', 'caseStudy'];

function collectLinks(fm) {
    const links = {};
    for (const key of LINK_KEYS) {
        const flatKey = 'link' + key.charAt(0).toUpperCase() + key.slice(1);
        if (fm[flatKey]) links[key] = fm[flatKey];
    }
    return links;
}

function shapeProject(fm) {
    const out = withZh(fm, {
        slug: fm.slug,
        category: fm.category,
        keywords: fm.keywords,
        title: fm.title,
        oneLiner: fm.oneLiner,
        featured: Boolean(fm.featured),
        coverImage: fm.coverImage || '',
        role: fm.role,
        time: fm.time,
        // Optional YYYY-MM-DD, used only to order projects within a month.
        ...(fm.date ? { date: String(fm.date) } : {}),
        // Home page gallery: `exhibit: true` puts the work on display; `medium` is its museum-label line.
        ...(fm.exhibit === true ? { exhibit: true } : {}),
        ...(fm.medium ? { medium: fm.medium } : {}),
        outcome: fm.outcome,
        tags: fm.tags,
        tags_zh: fm.tags.map(tag => labels['tag.' + tag].zh),
        links: collectLinks(fm),
    });
    return out;
}

function shapeGallery(fm) {
    const out = withZh(fm, {
        id: fm.id,
        title: fm.title,
        goal: fm.goal,
        prompt: fm.prompt,
        model: fm.model,
        date: fm.date,
        image: fm.image,
    });
    // Auto-derive a thumbnail path from the image stem: `foo.webp` -> `foo-thumb.webp`.
    // Explicit `thumbnail:` in frontmatter overrides this.
    if (fm.thumbnail) {
        out.thumbnail = fm.thumbnail;
    } else if (typeof fm.image === 'string') {
        const m = fm.image.match(/^(.*?)(\.[a-zA-Z0-9]+)$/);
        if (m) out.thumbnail = m[1] + '-thumb.webp';
    }
    return out;
}

function shapeIdea(fm) {
    return withZh(fm, {
        id: fm.id,
        title: fm.title,
        content: fm.content,
        tags: fm.tags,
        pinned: Boolean(fm.pinned),
        date: fm.date,
    });
}

function readDir(dir) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .filter(f => f.endsWith('.md'))
        .filter(f => !f.startsWith('_'))
        .filter(f => f.toLowerCase() !== 'readme.md')
        .sort();
}

function parseFile(dir, file) {
    const source = fs.readFileSync(path.join(dir, file), 'utf8');
    const { frontmatter } = parseFrontmatter(source);
    return frontmatter;
}

function buildProjects(errors) {
    const projects = [];
    const slugs = new Set();
    for (const file of readDir(PROJECTS_SRC)) {
        try {
            const fm = parseFile(PROJECTS_SRC, file);
            if (fm.type !== 'project') {
                throw new Error(`${file}: content/projects/ expects type: project (got "${fm.type}")`);
            }
            validate(fm, file);
            if (slugs.has(fm.slug) || file !== fm.slug + '.md') {
                throw new Error(`${file}: expected a unique slug matching the filename`);
            }
            slugs.add(fm.slug);
            if (!Object.hasOwn(categories, fm.category)) {
                throw new Error(`${file}: unknown category "${fm.category}"`);
            }
            for (const field of ['tags', 'keywords']) {
                const values = fm[field];
                if (!Array.isArray(values) || values.some(v => !v.trim()) ||
                    new Set(values.map(v => v.toLowerCase())).size !== values.length) {
                    throw new Error(`${file}: ${field} must be a list of distinct, non-empty terms`);
                }
            }
            for (const tag of fm.tags) {
                if (!labels['tag.' + tag]?.zh) throw new Error(`${file}: add "${tag}" to projects-ui.json`);
            }
            if (fm.tags_zh && (!Array.isArray(fm.tags_zh) || fm.tags_zh.length !== fm.tags.length)) {
                throw new Error(`${file}: tags_zh and tags must match in length`);
            }
            projects.push({ shape: shapeProject(fm), order: typeof fm.order === 'number' ? fm.order : Infinity });
        } catch (err) {
            errors.push('  - ' + err.message);
        }
    }
    // Sort by explicit order then by slug for stability. Render-time sorting
    // (latest/impact/technical) still happens in projects.js.
    projects.sort((a, b) => {
        if (a.order !== b.order) return a.order - b.order;
        return a.shape.slug.localeCompare(b.shape.slug);
    });
    return projects.map(e => e.shape);
}

function buildAiLab(errors) {
    const gallery = [];
    const ideas = [];
    for (const file of readDir(AI_LAB_SRC)) {
        try {
            const fm = parseFile(AI_LAB_SRC, file);
            validate(fm, file);
            if (fm.type === 'gallery') {
                gallery.push({ shape: shapeGallery(fm), date: fm.date || '' });
            } else if (fm.type === 'idea') {
                ideas.push({ shape: shapeIdea(fm), pinned: Boolean(fm.pinned), date: fm.date || '' });
            } else {
                throw new Error(`${file}: content/ai-lab/ expects type: gallery|idea (got "${fm.type}")`);
            }
        } catch (err) {
            errors.push('  - ' + err.message);
        }
    }
    // Gallery: reverse chronological by date, newest first
    gallery.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    // Ideas: pinned first, then reverse chronological
    ideas.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    });
    return {
        gallery: gallery.map(e => e.shape),
        ideas: ideas.map(e => e.shape),
    };
}

function main() {
    const errors = [];
    const projects = buildProjects(errors);
    const aiLab = buildAiLab(errors);

    if (errors.length) {
        console.error('Build failed:\n' + errors.join('\n'));
        process.exit(1);
    }

    buildProjectStories();
    fs.writeFileSync(PROJECTS_OUT, JSON.stringify({ categories, projects }, null, 2) + '\n', 'utf8');
    fs.writeFileSync(AI_LAB_OUT, JSON.stringify(aiLab, null, 2) + '\n', 'utf8');

    console.log(`Built ${PROJECTS_OUT}`);
    console.log(`  ${projects.length} projects`);
    console.log(`Built ${AI_LAB_OUT}`);
    console.log(`  ${aiLab.gallery.length} gallery, ${aiLab.ideas.length} ideas`);
}

main();
