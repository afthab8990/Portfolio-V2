/* =========================================================
   Theme & accent controls (top right). Shared by every page.
   Saved in localStorage; applied before paint by the script in <head>.
   ========================================================= */
(() => {
    const root = document.documentElement;
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];

    const prefs = $('.prefs');
    const themeBtn = $('.prefs__theme');
    const accentBtn = $('.prefs__accent');
    const swatches = $$('.swatch');
    const metaTheme = $('meta[name="theme-color"]');
    const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } };

    function syncThemeUI() {
        const light = root.dataset.theme === 'light';
        themeBtn.textContent = light ? '☾' : '☀';
        themeBtn.setAttribute('aria-pressed', light);
        themeBtn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
        metaTheme.setAttribute('content', getComputedStyle(root).getPropertyValue('--page-bg').trim());
    }
    function syncAccentUI() {
        let current = '0';
        try { current = localStorage.getItem('accent') || '0'; } catch (e) { /* ignore */ }
        swatches.forEach((sw) => sw.setAttribute('aria-pressed', sw.dataset.swatch === current));
    }
    function crossFade() {
        root.classList.add('theme-anim');
        clearTimeout(crossFade.t);
        crossFade.t = setTimeout(() => root.classList.remove('theme-anim'), 500);
    }

    themeBtn.addEventListener('click', () => {
        crossFade();
        const light = root.dataset.theme !== 'light';
        if (light) root.dataset.theme = 'light';
        else delete root.dataset.theme;
        save('theme', light ? 'light' : 'dark');
        syncThemeUI();
    });

    // The picker closes itself after 5s; picking a colour or hovering it restarts the timer.
    let popTimer;
    function setPop(open) {
        prefs.classList.toggle('is-open', open);
        accentBtn.setAttribute('aria-expanded', open);
        clearTimeout(popTimer);
        if (open) popTimer = setTimeout(() => setPop(false), 5000);
    }
    $('.prefs__pop').addEventListener('pointerenter', () => { if (prefs.classList.contains('is-open')) setPop(true); });
    accentBtn.addEventListener('click', (e) => { e.stopPropagation(); setPop(!prefs.classList.contains('is-open')); });
    document.addEventListener('click', (e) => { if (!prefs.contains(e.target)) setPop(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setPop(false); });

    swatches.forEach((sw) => {
        sw.addEventListener('click', () => {
            crossFade();
            const n = sw.dataset.swatch;
            if (n === '0') root.style.removeProperty('--accent-choice');
            else root.style.setProperty('--accent-choice', `var(--swatch-${n})`);
            save('accent', n);
            syncAccentUI();
            setPop(true);   // restart the 5s auto-close
        });
    });
    syncThemeUI();
    syncAccentUI();

})();
