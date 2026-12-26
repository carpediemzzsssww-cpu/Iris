// ================================================
// Projects: a catalogue of works
// - Works are grouped by the month they were made (Latest), numbered in the order they were
//   made (No. 01 is the oldest), and shown as plates with a wall label underneath.
// - Search, sort and tags sit above as a quiet index; the tally says how many works are shown.
// - Opening a work carries its plate into the work's page (cross-document view transition).
// ================================================

function getLocalizedField(project, field) {
    var lang = window.i18n ? window.i18n.getLang() : 'en';
    if (lang === 'zh' && project[field + '_zh']) {
        return project[field + '_zh'];
    }
    return project[field] || '';
}

// Loaded from content/projects-data.json at boot (built from content/projects/*.md).
let allProjects = [];
let allTags = [];
let categories = [];
let categoryLabels = {};
const searchIndex = new Map();


function getPrimaryProjectLink(project) {
    if (!project || !project.links) return '#';
    return project.links.caseStudy || project.links.demo || project.links.figma || project.links.repo || '#';
}

// Most-used tags first, so the short visible row covers most projects.
function computeAllTags() {
    const counts = new Map();
    allProjects.forEach(p => p.tags.forEach(tag => counts.set(tag, (counts.get(tag) || 0) + 1)));
    return [...counts.keys()].sort((a, b) => (counts.get(b) - counts.get(a)) || a.localeCompare(b));
}

// A work has one home in the catalogue. Tags and free-text keywords cross those sections.
function tagLabel(tag) {
    return t('tag.' + tag, tag);
}

function normalize(text) {
    return String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function indexProject(project) {
    const category = categoryLabels[project.category];
    const fields = [project.slug, project.title, project.title_zh, project.oneLiner, project.oneLiner_zh,
        project.medium, project.medium_zh, project.outcome, project.outcome_zh,
        category?.en, category?.zh, project.role, project.role_zh,
        project.links.repo && 'GitHub source code 源码',
        /^https:\/\//.test(project.links.demo) && 'Live demo 在线体验 试玩',
        project.time, project.date, ...project.tags, ...(project.tags_zh || []), ...(project.keywords || [])];
    // Keep field boundaries so that adjoining words from different fields don't form a match.
    const text = fields.filter(Boolean).map(normalize).join(' | ');
    return { text, compact: text.replace(/[.\s'’_-]+/g, '') };
}

function matchesTerm(entry, term) {
    // Short abbreviations like AI should not match Trail or Rain.
    if (/^[a-z]{1,2}$/.test(term)) {
        return new RegExp('(^|[^a-z])' + term + '([^a-z]|$)').test(entry.text);
    }
    const compact = term.replace(/[.'’_-]+/g, '');
    return entry.text.includes(term) || (compact.length > 0 && entry.compact.includes(compact));
}

function escapeAttr(value) {
    return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

// State
let currentFilters = {
    search: '',
    category: '',
    tags: [],
    sort: 'latest'
};

function getProjectDateScore(project) {
    // Optional `date` (YYYY-MM-DD) orders projects that share a month; otherwise fall back to `time`.
    const exact = String(project.date || '').match(/^(20\d{2})-(\d{1,2})-(\d{1,2})$/);
    if (exact) {
        return Number(exact[1]) * 10000 + Number(exact[2]) * 100 + Number(exact[3]);
    }

    const time = String(project.time || '');
    const matches = Array.from(time.matchAll(/(20\d{2})(?:[.\-/](\d{1,2}))?/g));
    if (matches.length === 0) return 0;

    let latest = 0;
    matches.forEach(([, yearRaw, monthRaw]) => {
        const year = Number.parseInt(yearRaw, 10);
        const month = monthRaw ? Number.parseInt(monthRaw, 10) : 1;
        if (!Number.isFinite(year)) return;
        const safeMonth = Number.isFinite(month) ? Math.min(12, Math.max(1, month)) : 1;
        latest = Math.max(latest, year * 100 + safeMonth);
    });

    return latest * 100;
}

function getProjectImpactScore(project) {
    const outcome = String(project.outcome || '');
    let score = project.featured ? 25 : 0;

    const numberMatches = Array.from(outcome.matchAll(/(\d+(?:\.\d+)?)(%?)/g));
    numberMatches.forEach(([, valueRaw, isPercent]) => {
        const value = Number.parseFloat(valueRaw);
        if (!Number.isFinite(value)) return;
        if (isPercent) {
            score += value * 2;
            return;
        }
        score += Math.log10(value + 1) * 12;
    });

    return score;
}

function getProjectTechnicalScore(project) {
    const technicalTags = new Set([
        'AI/ML',
        'Prototyping',
        'Interaction Design',
        'Design Systems',
        'Industry Analysis',
        'Research',
        'Automation',
        'Claude Code Skill', 'Three.js', 'WebGL', 'Canvas 2D', 'Physics', 'Sound Design'
    ]);
    const tagScore = project.tags.reduce((score, tag) => score + (technicalTags.has(tag) ? 1 : 0), 0);
    const text = `${project.oneLiner || ''} ${project.outcome || ''}`;
    const keywordScore = (text.match(/\b(ai|agent|model|python|hashing|analysis|system|skill|automation|rpa|llm|rag|api)\b/ig) || []).length;
    return tagScore * 10 + keywordScore;
}

function sortProjects(projects, sortBy) {
    const sorted = [...projects];

    sorted.sort((a, b) => {
        // Latest is purely chronological; the other modes keep featured projects on top.
        if (sortBy !== 'latest') {
            const featuredDiff = Number(b.featured) - Number(a.featured);
            if (featuredDiff !== 0) return featuredDiff;
        }

        switch (sortBy) {
            case 'latest':
                // Use the same tie-breaker as the numbers for works made on the same day.
                return catalogueNumbers.get(b.slug) - catalogueNumbers.get(a.slug);
            case 'impact': {
                const impactDiff = getProjectImpactScore(b) - getProjectImpactScore(a);
                if (impactDiff !== 0) return impactDiff;
                return getProjectDateScore(b) - getProjectDateScore(a);
            }
            case 'technical': {
                const techDiff = getProjectTechnicalScore(b) - getProjectTechnicalScore(a);
                if (techDiff !== 0) return techDiff;
                return getProjectDateScore(b) - getProjectDateScore(a);
            }
            default:
                return 0;
        }
    });

    return sorted;
}

async function loadProjectsData() {
    try {
        var response = await fetch('content/projects-data.json', { cache: 'no-cache' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        var data = await response.json();
        allProjects = Array.isArray(data.projects) ? data.projects : [];
        allTags = computeAllTags();
        categoryLabels = data.categories || {};
        categories = Object.keys(categoryLabels);
        allProjects.forEach(p => searchIndex.set(p.slug, indexProject(p)));
    } catch (err) {
        console.error('Failed to load projects-data.json:', err);
        allProjects = [];
        allTags = [];
    }
}

// Render tag filters: the most-used tags stay visible, the rest fold behind "More tags".
const smallIndex = window.matchMedia('(max-width: 760px)');
let showAllTags = false;

function t(key, fallback) {
    return (window.i18n && window.i18n.t(key)) || fallback || '';
}

function isZh() {
    return !!(window.i18n && window.i18n.getLang() === 'zh');
}

function renderFilters(matches, results) {
    const categoryContainer = document.getElementById('categoryFilters');
    const tagContainer = document.getElementById('tagFilters');
    const count = n => '<span class="tag-count" aria-hidden="true">' + n + '</span>';
    const button = (key, value, label, n, active) =>
        `<button class="tag-filter${active ? ' active' : ''}" type="button" data-${key}="${escapeAttr(value)}" aria-pressed="${active}">${escapeAttr(label)}${count(n)}</button>`;

    categoryContainer.innerHTML = ['', ...categories].map(category => {
        const label = category ? t('category.' + category, category) : t('projects.all', 'All');
        const n = category ? matches.filter(p => p.category === category).length : matches.length;
        return button('category', category, label, n, category === currentFilters.category);
    }).join('');

    // Only offer tags that can narrow these results. Selected tags always remain removable.
    const counts = new Map();
    results.forEach(p => p.tags.forEach(tag => counts.set(tag, (counts.get(tag) || 0) + 1)));
    const selected = tag => currentFilters.tags.includes(tag);
    const tags = allTags.filter(tag => counts.has(tag) || selected(tag));
    const limit = smallIndex.matches ? 2 : 6;
    const visible = tags.filter((tag, i) => showAllTags || i < limit || selected(tag));
    const extra = tags.length - visible.length;
    const toggle = extra || (showAllTags && tags.length > limit)
        ? `<button class="tag-more" type="button" aria-expanded="${showAllTags}">${showAllTags ? t('projects.fewerTags', 'Fewer tags') : t('projects.moreTags', 'More tags') + ' +' + extra}</button>`
        : '';
    tagContainer.parentElement.hidden = !tags.length;
    tagContainer.innerHTML = visible.map(tag => button('tag', tag, tagLabel(tag), counts.get(tag) || 0, selected(tag))).join('') + toggle;
    document.getElementById('clearFilters').hidden = !currentFilters.search && !currentFilters.category && !currentFilters.tags.length;
}

// ---- Catalogue numbers and periods ----

// No. 01 is the oldest work; numbers never change with sorting or filtering.
let catalogueNumbers = new Map();

function computeCatalogueNumbers() {
    const chronological = [...allProjects].sort((a, b) =>
        (getProjectDateScore(a) - getProjectDateScore(b)) || String(a.slug).localeCompare(String(b.slug)));
    catalogueNumbers = new Map(chronological.map((p, i) => [p.slug, i + 1]));
}

function pad2(n) {
    return n < 10 ? '0' + n : String(n);
}

// The month a work belongs to. Work from before 2026 is gathered by year.
function getPeriod(project) {
    let year = 0;
    let month = 0;
    const exact = String(project.date || '').match(/^(20\d{2})-(\d{1,2})-/);
    if (exact) {
        year = Number(exact[1]);
        month = Number(exact[2]);
    } else {
        Array.from(String(project.time || '').matchAll(/(20\d{2})(?:[.\-/](\d{1,2}))?/g)).forEach(([, y, m]) => {
            const score = Number(y) * 100 + (m ? Number(m) : 0);
            if (score > year * 100 + month) {
                year = Number(y);
                month = m ? Number(m) : 0;
            }
        });
    }
    if (year && year < 2026) month = 0;
    return { year, month, key: year ? year + '-' + pad2(month) : 'undated' };
}

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function periodLabel(period) {
    if (!period.year) return { mark: '—', name: t('projects.undated', 'Undated') };
    if (!period.month) return { mark: String(period.year), name: '' };
    return {
        mark: ROMAN[period.month - 1],
        name: isZh() ? `${period.year} 年 ${period.month} 月` : `${MONTHS_EN[period.month - 1]} ${period.year}`
    };
}

function worksLabel(n) {
    return (n === 1 ? t('projects.work', '1 work') : t('projects.works', '{n} works')).replace('{n}', n);
}

function shortDate(project) {
    const p = getPeriod(project);
    if (!p.year) return '';
    if (p.month) return `${p.year}.${pad2(p.month)}`;
    return String(project.time || p.year).replace(/"/g, '');
}

// The line under a title: the museum-label medium if the work has one, else its first tags.
function mediumLine(project) {
    const medium = getLocalizedField(project, 'medium');
    if (medium) return medium;
    return project.tags.slice(0, 3).map(tagLabel).join(isZh() ? '、' : ', ');
}

function renderKicker(shown) {
    const kicker = document.getElementById('catalogueKicker');
    if (kicker) {
        let meta = kicker.querySelector('.catalogue-kicker-meta');
        if (!meta) {
            meta = document.createElement('span');
            meta.className = 'catalogue-kicker-meta';
            kicker.appendChild(meta);
        }
        const years = allProjects.map(p => getPeriod(p).year).filter(Boolean);
        const span = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : '';
        meta.textContent = ` · ${worksLabel(allProjects.length)}${span ? ' · ' + span : ''}`;
    }
    const tally = document.getElementById('catalogueTally');
    if (tally) {
        const filtered = shown !== allProjects.length;
        tally.textContent = filtered
            ? t('projects.showing', '{n} of {total}').replace('{n}', shown).replace('{total}', allProjects.length)
            : worksLabel(allProjects.length);
        tally.classList.toggle('is-filtered', filtered);
    }
}

// ---- Rendering ----

function entryMarkup(project) {
    const projectLink = getPrimaryProjectLink(project);
    // Internal work with nothing public to open is shown as a plain entry, not a dead link.
    const isStatic = projectLink === '#';
    const isExternal = /^https?:\/\//.test(projectLink) || /\.pdf($|[?#])/i.test(projectLink);
    const tag = isStatic ? 'article' : 'a';
    const linkAttrs = isStatic ? '' : `href="${escapeAttr(projectLink)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}`;
    const title = getLocalizedField(project, 'title');
    const number = catalogueNumbers.get(project.slug) || 0;
    const cover = project.coverImage
        ? `<span class="cat-plate" data-cover="${escapeAttr(project.coverImage)}"><span class="cat-media"></span><span class="cat-light" aria-hidden="true"></span></span>`
        : `<span class="cat-plate is-text" aria-hidden="true"><span class="cat-plate-kind">${escapeAttr(tagLabel(project.tags[0] || ''))}</span><span class="cat-plate-title">${title}</span></span>`;
    const arrow = isStatic ? '' : `<span class="cat-arrow" aria-hidden="true">${isExternal ? '↗' : '→'}</span>`;

    return `
        <${tag} ${linkAttrs} class="cat-entry${isStatic ? ' is-static' : ''}${project.coverImage ? '' : ' no-cover'}">
            ${cover}
            <span class="cat-caption">
                <span class="cat-meta"><span class="cat-no">No.&nbsp;${pad2(number)}</span><span class="cat-date">${shortDate(project)}</span></span>
                <h3 class="cat-title">${title}${arrow}</h3>
                <span class="cat-medium">${mediumLine(project)}</span>
                <span class="cat-line">${getLocalizedField(project, 'oneLiner')}</span>
            </span>
        </${tag}>`;
}

function renderProjects(projects) {
    const list = document.getElementById('allProjectsGrid');
    const noResults = document.getElementById('noResults');
    if (!list) return;

    renderKicker(projects.length);

    if (projects.length === 0) {
        list.innerHTML = '';
        list.style.display = 'none';
        if (noResults) noResults.style.display = 'block';
        return;
    }
    list.style.display = '';
    if (noResults) noResults.style.display = 'none';

    // Latest reads as a calendar of months; the other orders are one continuous run.
    let groups;
    if (currentFilters.sort === 'latest') {
        groups = [];
        projects.forEach(project => {
            const period = getPeriod(project);
            const last = groups[groups.length - 1];
            if (last && last.key === period.key) last.items.push(project);
            else groups.push({ key: period.key, period, items: [project] });
        });
    } else {
        groups = [{ key: 'all', period: null, items: projects }];
    }

    list.classList.toggle('is-flat', currentFilters.sort !== 'latest');
    list.innerHTML = groups.map(group => {
        const head = group.period ? (() => {
            const label = periodLabel(group.period);
            return `
            <header class="cat-period">
                <span class="cat-period-mark" lang="en">${label.mark}</span>
                ${label.name ? `<span class="cat-period-name">${label.name}</span>` : ''}
                <span class="cat-period-count">${worksLabel(group.items.length)}</span>
            </header>`;
        })() : '';
        return `
        <section class="cat-group">
            ${head}
            <div class="cat-grid">${group.items.map(entryMarkup).join('')}</div>
        </section>`;
    }).join('');

    observeEntries(list);
}

// Covers load when an entry nears the viewport; entries rise into place as they arrive.
let entryObserver = null;
let preload = null;

function showCover(plate) {
    const src = plate.getAttribute('data-cover');
    if (!src) return;
    plate.removeAttribute('data-cover');
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
        const media = plate.querySelector('.cat-media');
        if (media) media.style.backgroundImage = `url('${src.replace(/'/g, '%27')}')`;
        plate.classList.add('cover-ready');
    };
    img.src = src;
}

function observeEntries(scope) {
    const entries = Array.from(scope.querySelectorAll('.cat-entry'));
    if (!('IntersectionObserver' in window)) {
        entries.forEach(entry => {
            entry.classList.add('is-in');
            const plate = entry.querySelector('[data-cover]');
            if (plate) showCover(plate);
        });
        return;
    }
    if (entryObserver) entryObserver.disconnect();
    let batch = 0;
    let batchTimer = 0;
    entryObserver = new IntersectionObserver(list => {
        list.forEach(item => {
            const entry = item.target;
            if (!item.isIntersecting) return;
            entryObserver.unobserve(entry);
            // Entries that arrive together rise one after another, 60 ms apart.
            entry.style.transitionDelay = `${Math.min(batch, 6) * 60}ms`;
            batch += 1;
            requestAnimationFrame(() => entry.classList.add('is-in'));
        });
        clearTimeout(batchTimer);
        batchTimer = setTimeout(() => { batch = 0; }, 120);
    }, { rootMargin: '0px 0px -6% 0px' });
    // A second, wider observer starts loading covers before entries come into view.
    if (preload) preload.disconnect();
    preload = new IntersectionObserver(list => {
        list.forEach(item => {
            if (!item.isIntersecting) return;
            preload.unobserve(item.target);
            const plate = item.target.querySelector('[data-cover]');
            if (plate) showCover(plate);
        });
    }, { rootMargin: '600px 0px' });
    entries.forEach(entry => {
        entryObserver.observe(entry);
        preload.observe(entry);
    });
}

// Keep a filtered catalogue addressable, including after opening a story and going back.
function readFilters() {
    const params = new URLSearchParams(location.search);
    currentFilters.search = (params.get('q') || '').trim();
    currentFilters.category = categories.includes(params.get('category')) ? params.get('category') : '';
    currentFilters.tags = allTags.filter(tag => params.getAll('tag').includes(tag));
    currentFilters.sort = ['impact', 'technical'].includes(params.get('sort')) ? params.get('sort') : 'latest';
    document.getElementById('searchInput').value = currentFilters.search;
    document.querySelectorAll('#sortButtons [data-sort]').forEach(b =>
        b.setAttribute('aria-pressed', String(b.dataset.sort === currentFilters.sort)));
}

function writeFilters() {
    const url = new URL(location.href);
    const params = url.searchParams;
    for (const key of ['q', 'category', 'tag', 'sort']) params.delete(key);
    if (currentFilters.search) params.set('q', currentFilters.search);
    if (currentFilters.category) params.set('category', currentFilters.category);
    currentFilters.tags.forEach(tag => params.append('tag', tag));
    if (currentFilters.sort !== 'latest') params.set('sort', currentFilters.sort);
    if (url.href !== location.href) history.replaceState(history.state, '', url);
}

function updateProjects(filtersOnly = false) {
    const terms = normalize(currentFilters.search).split(/[\s,，、]+/).filter(Boolean);
    const matches = allProjects.filter(p =>
        terms.every(term => matchesTerm(searchIndex.get(p.slug), term)) &&
        currentFilters.tags.every(tag => p.tags.includes(tag)));
    const results = matches.filter(p => !currentFilters.category || p.category === currentFilters.category);
    renderFilters(matches, results);
    if (!filtersOnly) renderProjects(sortProjects(results, currentFilters.sort));
}

function setupEventListeners() {
    const input = document.getElementById('searchInput');
    smallIndex.addEventListener('change', () => updateProjects(true));
    const update = () => {
        currentFilters.search = input.value.trim();
        writeFilters();
        updateProjects();
    };
    input.addEventListener('input', e => { if (!e.isComposing) update(); });
    input.addEventListener('compositionend', update);

    const index = document.querySelector('.catalogue-index');
    index.addEventListener('click', e => {
        const button = e.target.closest('button');
        if (!button) return;
        const { tag, category, sort } = button.dataset;
        if (button.id === 'clearFilters') {
            input.value = '';
            currentFilters.category = '';
            currentFilters.tags = [];
            showAllTags = false;
            input.focus();
        } else if (category !== undefined) {
            currentFilters.category = category;
        } else if (tag) {
            currentFilters.tags = currentFilters.tags.includes(tag)
                ? currentFilters.tags.filter(x => x !== tag)
                : currentFilters.tags.concat(tag);
        } else if (button.matches('.tag-more')) {
            showAllTags = !showAllTags;
        } else if (sort) {
            currentFilters.sort = sort;
            index.querySelectorAll('[data-sort]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        } else return;
        if (button.matches('.tag-more')) updateProjects(true);
        else update();
        // Filter buttons are recreated with their counts. Keep keyboard focus in place.
        if (!button.isConnected) {
            const next = [...index.querySelectorAll('.tag-filter, .tag-more')].find(b =>
                b.dataset.tag === tag && b.dataset.category === category);
            (next || index.querySelector('.tag-more') || input).focus({ preventScroll: true });
        }
    });

    // Opening a work: its plate carries over into the work's page where the browser can.
    const list = document.getElementById('allProjectsGrid');
    const crossDocTransitions = 'onpagereveal' in window && !!(window.CSS && CSS.supports && CSS.supports('view-transition-name', 'none'));
    if (list && crossDocTransitions) {
        list.addEventListener('click', (e) => {
            const entry = e.target.closest('a.cat-entry');
            if (!entry || entry.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            list.querySelectorAll('.cat-media').forEach(media => { media.style.viewTransitionName = ''; });
            const media = entry.querySelector('.cat-media');
            if (media) media.style.viewTransitionName = 'lot-cover';
        });
        window.addEventListener('pageshow', () => {
            list.querySelectorAll('.cat-media').forEach(media => { media.style.viewTransitionName = ''; });
        });
    }
}

async function initProjectsPage() {
    await loadProjectsData();
    computeCatalogueNumbers();
    readFilters();
    setupEventListeners();
    updateProjects();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProjectsPage);
} else {
    initProjectsPage();
}

// Tag labels and the "More tags" text live in projects-ui.json, which can arrive after the data.
// Only re-render once the data is in, so the loader never flashes "no results".
function rerenderLocalized() {
    if (!allProjects.length) return;
    updateProjects();
}
window.addEventListener('langChanged', rerenderLocalized);
window.addEventListener('i18nContentLoaded', rerenderLocalized);
