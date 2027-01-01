/* =========================================================
   Project page: fills the template from window.PROJECTS
   (projects-data.js) and adds the same motion as the home page.
   ========================================================= */
(() => {
    const root = document.documentElement;
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];
    const esc = (t) => String(t).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

    $$('.year').forEach((el) => (el.textContent = new Date().getFullYear()));

    /* ---------- Content ---------- */
    const list = window.PROJECTS || [];
    const slug = new URLSearchParams(location.search).get('p');
    let index = list.findIndex((p) => p.slug === slug);
    if (index < 0) index = 0;               // unknown slug: show the first project
    const p = list[index];
    const next = list[(index + 1) % list.length];

    document.title = `${p.name} — Afthab Ansari`;
    $('.pj__num').textContent = String(index + 1).padStart(2, '0');
    $('.pj__type').textContent = p.type;
    $('.pj__title .word').textContent = p.name;
    $('.pj__summary').textContent = p.summary;
    $('.pj__year').textContent = p.year;
    if (p.role) $('.pj__role').textContent = p.role;
    else { $('.pj__role').parentElement.remove(); $('.pj__meta').classList.add('no-role'); }
    $('.pj__stack').innerHTML = p.stack.map((s) => `<span>${esc(s)}</span>`).join('');
    $('.curtain__label').textContent = p.name;

    // A picture or video: the real media if src is given, else a themed placeholder box.
    const figure = (img, n) => {
        const video = /\.(mp4|webm|mov)(\?.*)?$/i.test(img.src || '');
        const inner = img.src
            ? (video
                ? `<video src="${esc(img.src)}" controls loop muted playsinline preload="metadata" aria-label="${esc(img.label)}"></video>`
                : `<img src="${esc(img.src)}" alt="${esc(img.label)}" loading="lazy">`)
            : `<div class="ph"><span class="ph__icon" aria-hidden="true"></span><span class="ph__label">${esc(img.label)}</span><span class="ph__hint">Placeholder image</span></div>`;
        return `<div class="pj__frame" style="aspect-ratio:${esc(img.ratio || '16/9')}">${inner}<figcaption class="pj__cap"><span class="pj__cap-name">${esc(img.label)}</span></figcaption></div>`;
    };
    const [cover, ...rest] = p.images || [];
    if (cover) $('.pj__cover').innerHTML = figure(cover, 1);
    else $('.pj__cover').remove();

    if (!rest.length) $('.pj__gallery').remove();
    else $('.pj__gallery').innerHTML = rest.map((img, i) => `<figure class="pj__shot reveal">${figure(img, i + 2)}</figure>`).join('');

    $('.pj__sections').innerHTML = p.sections.map((s, i) => `
        <li class="pj__section reveal">
            <span class="pj__section-num">${String(i + 1).padStart(2, '0')}</span>
            <h2>${esc(s.title)}</h2>
            <p>${esc(s.text)}</p>
        </li>`).join('');

    const nextLink = $('.pj__next');
    nextLink.href = `project.html?p=${encodeURIComponent(next.slug)}`;
    $('.pj__next-name').textContent = next.name;

    /* ---------- Motion ---------- */
    if (!window.gsap || !window.ScrollTrigger) {
        root.classList.replace('js', 'no-js');
        return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

    let lenis = null;
    if (window.Lenis && !reduced) {
        lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
    }

    // Fit the title to the width (same idea as the home page's data-fit)
    const title = $('.pj__title');
    function fit() {
        title.style.fontSize = '';
        const avail = title.parentElement.clientWidth - parseFloat(getComputedStyle(title.parentElement).paddingLeft) * 2;
        const cur = parseFloat(getComputedStyle(title).fontSize);
        const size = Math.min((cur * avail) / title.getBoundingClientRect().width - 0.5, 220);
        title.style.fontSize = `${size}px`;
    }
    fit();
    document.fonts.ready.then(() => { fit(); ScrollTrigger.refresh(); });
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { fit(); ScrollTrigger.refresh(); }, 150); });

    // Cursor (square, like the home page)
    const cursor = $('.cursor');
    const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
    addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    if (finePointer && !reduced) {
        root.classList.add('has-cursor');
        const pos = { ...mouse };
        const setX = gsap.quickSetter(cursor, 'x', 'px');
        const setY = gsap.quickSetter(cursor, 'y', 'px');
        gsap.ticker.add(() => {
            pos.x += (mouse.x - pos.x) * 0.22;
            pos.y += (mouse.y - pos.y) * 0.22;
            setX(pos.x);
            setY(pos.y);
        });
        document.addEventListener('pointerover', (e) => {
            const pref = !!e.target.closest('.prefs');   // blending would invert the swatch colours
            cursor.classList.toggle('is-pref', pref);
            cursor.classList.toggle('is-link', !pref && !!e.target.closest('a, button'));
        });
    }

    // Progress bar + nav hide
    const setProgress = gsap.quickSetter('.progress', 'scaleX');
    let lastY = 0;
    ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
            setProgress(self.progress);
            const y = self.scroll();
            document.body.classList.toggle('nav-hidden', y > lastY && y > 200);
            lastY = y;
        },
    });

    // Curtain: lift on enter, drop on leave
    const curtain = $('.curtain');
    const label = $('.curtain__label');
    gsap.set(curtain, { yPercent: 0, visibility: 'visible' });
    const enter = gsap.timeline({ delay: 0.15 })
        .to(label, { yPercent: -60, autoAlpha: 0, duration: 0.45, ease: 'power3.in' })
        .to(curtain, { yPercent: -100, duration: 0.85, ease: 'expo.inOut' }, '-=0.2')
        .from('.pj__title .word', { yPercent: 110, duration: 1.1, ease: 'expo.out' }, '-=0.45')
        .from('.pj__eyebrow, .pj__summary, .pj__meta > div', { y: 24, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, '-=0.9')
        .from(cover ? '.pj__cover .pj__frame' : [], { clipPath: 'inset(100% 0 0 0)', duration: 1.1, ease: 'expo.inOut' }, '-=1');
    if (reduced) enter.progress(1);

    // Home reads this to skip its loader and show the curtain instead.
    // Default covers the browser's Back button.
    const setReturn = (v) => { try { sessionStorage.setItem('return', v); } catch (e) { /* ignore */ } };
    setReturn('Projects');

    function leave(href, name) {
        if (reduced) { location.href = href; return; }
        label.textContent = name;
        gsap.timeline({ onComplete: () => { location.href = href; } })
            .set(curtain, { yPercent: 100 })
            .set(label, { yPercent: 60, autoAlpha: 0 })
            .to(curtain, { yPercent: 0, duration: 0.7, ease: 'expo.inOut' })
            .to(label, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out' }, '-=0.25');
    }
    $$('a[href]').forEach((a) => {
        const href = a.getAttribute('href');
        if (!href || href.startsWith('#') || a.target === '_blank') return;
        a.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            const name = a === nextLink ? next.name : (a.dataset.label || 'Welcome');
            if (a !== nextLink) setReturn(name);
            leave(a.href, name);
        });
    });
    // Back/forward cache: make sure the curtain is lifted again
    addEventListener('pageshow', (e) => {
        if (e.persisted) { gsap.set(curtain, { yPercent: -100 }); setReturn('Projects'); }
    });

    if (reduced) {
        gsap.set('.reveal', { opacity: 1, y: 0 });
        return;
    }

    // Reveals + gentle parallax inside each picture
    ScrollTrigger.batch('.reveal', {
        start: 'top 90%',
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.1, overwrite: true }),
    });
    // Gentle parallax on stills (videos stay put so their controls remain clickable)
    $$('.pj__frame > img').forEach((el) => {
        gsap.fromTo(el, { yPercent: -6 }, {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        });
    });
})();
