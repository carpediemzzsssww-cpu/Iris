(function () {
    'use strict';
    // Return to the actual catalogue selection. The footer still opens the full archive.
    const back = document.querySelector('.story-back');
    if (back && document.referrer) {
        const source = new URL(document.referrer);
        const archive = new URL(back.href);
        if (source.origin === archive.origin && source.pathname === archive.pathname && source.search) {
            back.href = source.href;
            back.dataset.en = '← Results';
            back.dataset.zh = '← 返回筛选结果';
        }
    }
    function setLanguage(language, persist) {
        const lang = language === 'zh' ? 'zh' : 'en';
        document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
        document.documentElement.dataset.lang = lang;
        document.querySelectorAll('[data-story-language]').forEach(section => {
            section.hidden = section.dataset.storyLanguage !== lang;
        });
        document.querySelectorAll('[data-story-lang]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.storyLang === lang));
        });
        document.querySelectorAll('[data-en][data-zh]').forEach(element => {
            element.textContent = element.dataset[lang];
        });
        const title = document.querySelector('[data-story-language="' + lang + '"] h1');
        if (title) document.title = title.textContent + ' — Iris Zhou';
        if (persist) {
            try { localStorage.setItem('langPreference', lang); } catch (error) {}
        }
    }
    let preference = 'en';
    try { preference = localStorage.getItem('langPreference') || 'en'; } catch (error) {}
    setLanguage(preference, false);
    document.querySelectorAll('[data-story-lang]').forEach(button => {
        button.addEventListener('click', () => setLanguage(button.dataset.storyLang, true));
    });
})();
