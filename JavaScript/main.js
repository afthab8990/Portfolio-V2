/* =========================================================
   Afthab Ansari — Portfolio interactions
   GSAP + ScrollTrigger + SplitText + Lenis
   ========================================================= */
(() => {
    const root = document.documentElement;
    const body = document.body;
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];

    // Year
    $$('.year').forEach((el) => (el.textContent = new Date().getFullYear()));

    /* ---------- Toast ---------- */
    const toastEl = $('.toast');
    let toastTimer;
    function toast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('is-on');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
    }

    /* ---------- Email: copy to clipboard, fall back to mail app ---------- */
    const EMAIL = 'afthab.pblc@gmail.com';
    $$('[data-copy-email]').forEach((el) => {
        el.addEventListener('click', (e) => {
            if (!navigator.clipboard) return; // let mailto: open
            e.preventDefault();
            navigator.clipboard.writeText(EMAIL)
                .then(() => toast(`Email copied: ${EMAIL}`))
                .catch(() => { location.href = `mailto:${EMAIL}`; });
        });
    });

    /* ---------- Contact form: opens a pre-filled email ---------- */
    const form = $('.form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('#name').value.trim();
        const from = $('#email').value.trim();
        const msg = $('#message').value.trim();
        const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
        const bodyText = encodeURIComponent(`${msg}\n\n${name}\n${from}`);
        location.href = `mailto:${EMAIL}?subject=${subject}&body=${bodyText}`;
        toast('Opening your mail app…');
    });

    /* ---------- Theme & accent ----------
       Saved in localStorage; applied before paint by the script in <head>. */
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

    // If GSAP failed to load (offline / CDN blocked) show the static page.
    if (!window.gsap || !window.ScrollTrigger) {
        root.classList.replace('js', 'no-js');
        return;
    }

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);

    /* ---------- Smooth scroll ---------- */
    let lenis = null;
    if (window.Lenis && !reduced) {
        lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
    }
    const scrollTo = (target) => {
        if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
        else target.scrollIntoView();
    };

    /* ---------- Fit giant type to its container ---------- */
    // Each [data-fit] element is one line per .line (nowrap) and is scaled so its
    // widest line exactly fills the container: words can never break or overflow.
    // Optional data-fit-max caps the size in px.
    const fitEls = $$('[data-fit]');
    function fit() {
        fitEls.forEach((el) => {
            el.style.fontSize = '';
            const parent = el.parentElement;
            const cs = getComputedStyle(parent);
            const avail = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            const current = parseFloat(getComputedStyle(el).fontSize);
            const width = el.getBoundingClientRect().width || el.offsetWidth;
            let size = (current * avail) / width - 0.5;
            if (el.dataset.fitMax) size = Math.min(size, parseFloat(el.dataset.fitMax));
            el.style.fontSize = `${size}px`;
        });
    }
    fit();

    /* ---------- Word wrapping for scrub text ---------- */
    function wrapWords(node) {
        [...node.childNodes].forEach((child) => {
            if (child.nodeType === 3) {
                const frag = document.createDocumentFragment();
                child.textContent.split(/(\s+)/).forEach((part) => {
                    if (!part) return;
                    if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
                    else {
                        const s = document.createElement('span');
                        s.className = 'w';
                        s.textContent = part;
                        frag.appendChild(s);
                    }
                });
                child.replaceWith(frag);
            } else if (child.nodeType === 1) wrapWords(child);
        });
    }
    $$('.scrub').forEach(wrapWords);

    /* ---------- Preloader + intro ---------- */
    const heroWords = $$('.hero__title .word');
    const heroFade = $$('.hero__meta, .hero__lede, .hero__scroll');

    gsap.set(heroWords, { yPercent: 115 });
    gsap.set(heroFade, { autoAlpha: 0, y: 20 });

    function intro() {
        gsap.timeline()
            .to(heroWords, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12 })
            .to(heroFade, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '-=1');
    }

    async function runLoader() {
        const loader = $('.loader');
        const num = $('.loader__num');
        const bar = $('.loader__bar span');
        body.classList.add('is-loading');
        if (lenis) lenis.stop();

        const counter = { v: 0 };
        const counting = gsap.to(counter, {
            v: 100,
            duration: reduced ? 0.2 : 2.2,
            ease: 'power3.inOut',
            onUpdate: () => {
                num.textContent = Math.round(counter.v);
                bar.style.width = `${counter.v}%`;
            },
        });

        await Promise.all([document.fonts.ready, counting.then()]);
        fit();

        gsap.timeline({
            onComplete: () => {
                loader.remove();
                body.classList.remove('is-loading');
                if (lenis) lenis.start();
                ScrollTrigger.refresh();
            },
        })
            .to('.loader__top, .loader__count, .loader__bar', { yPercent: -60, autoAlpha: 0, duration: 0.6, ease: 'power3.in', stagger: 0.05 })
            .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=0.15')
            .add(intro, '-=0.55');
    }
    runLoader();

    let resizeTimer;
    addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => { fit(); ScrollTrigger.refresh(); }, 150);
    });

    /* ---------- Nav: hide on scroll down ---------- */
    const nav = $('.nav');
    let lastY = 0;
    ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
            const y = self.scroll();
            if (body.classList.contains('menu-open')) return;
            // body.nav-hidden also lifts the sticky section tags into the freed space
            body.classList.toggle('nav-hidden', y > lastY && y > 200);
            lastY = y;
        },
    });

    /* ---------- Mobile menu ---------- */
    const burger = $('.nav__burger');
    const menu = $('.menu');
    function setMenu(open) {
        body.classList.toggle('menu-open', open);
        burger.setAttribute('aria-expanded', open);
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menu.setAttribute('aria-hidden', !open);
        if (lenis) open ? lenis.stop() : lenis.start();
    }
    burger.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));

    /* ---------- Page curtain navigation ---------- */
    const curtain = $('.curtain');
    const curtainLabel = $('.curtain__label');
    let navigating = false;
    gsap.set(curtain, { yPercent: 100, visibility: 'visible' });
    $$('a[data-page]').forEach((link) => {
        link.addEventListener('click', (e) => {
            const target = $(link.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            if (navigating) return;
            navigating = true;
            const name = link.dataset.page === 'Home' ? 'Welcome' : link.dataset.page;
            curtainLabel.textContent = name;

            if (reduced) {
                setMenu(false);
                scrollTo(target);
                navigating = false;
                return;
            }
            gsap.timeline({ onComplete: () => (navigating = false) })
                .set(curtain, { yPercent: 100 })
                .set(curtainLabel, { yPercent: 60, autoAlpha: 0 })
                .to(curtain, { yPercent: 0, duration: 0.8, ease: 'expo.inOut' })
                .to(curtainLabel, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out' }, '-=0.3')
                .add(() => {
                    setMenu(false);
                    scrollTo(target);
                    body.classList.remove('nav-hidden');
                })
                .to(curtainLabel, { yPercent: -60, autoAlpha: 0, duration: 0.5, ease: 'power3.in' }, '+=0.15')
                .to(curtain, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.25');
        });
    });

    /* ---------- Custom cursor ---------- */
    const cursor = $('.cursor');
    const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
    if (finePointer && !reduced) {
        root.classList.add('has-cursor');
        const pos = { x: mouse.x, y: mouse.y };
        const setX = gsap.quickSetter(cursor, 'x', 'px');
        const setY = gsap.quickSetter(cursor, 'y', 'px');
        gsap.ticker.add(() => {
            pos.x += (mouse.x - pos.x) * 0.22;
            pos.y += (mouse.y - pos.y) * 0.22;
            setX(pos.x);
            setY(pos.y);
        });
        document.addEventListener('mouseleave', () => cursor.classList.add('is-hidden'));
        document.addEventListener('mouseenter', () => cursor.classList.remove('is-hidden'));
    }
    addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

    /* ---------- Magnetic elements ---------- */
    if (finePointer && !reduced) {
        $$('[data-magnetic]').forEach((el) => {
            const strength = 0.35;
            el.addEventListener('mousemove', (e) => {
                const r = el.getBoundingClientRect();
                gsap.to(el, {
                    x: (e.clientX - (r.left + r.width / 2)) * strength,
                    y: (e.clientY - (r.top + r.height / 2)) * strength,
                    duration: 0.6,
                    ease: 'power3.out',
                });
            });
            el.addEventListener('mouseleave', () => gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)' }));
        });
    }

    /* ---------- Hero stack tiles (revealed inside the lens) ----------
       The stack repeats until the tiles cover the whole hero. */
    const STACK = [
        'Python', 'React', 'TypeScript', 'Django', 'FastAPI', 'PostgreSQL', 'Docker', 'AWS',
        'LangChain', 'Pinecone', 'n8n', 'JavaScript', 'Node.js', 'Tailwind', 'MongoDB', 'Java',
        'MySQL', 'Flask', 'OpenCV', 'Git', 'SQL', 'Figma', 'Photoshop', 'Blender',
    ];
    const gridEl = $('.skillgrid');
    function buildTiles() {
        const box = gridEl.getBoundingClientRect();
        const cols = Math.max(1, getComputedStyle(gridEl).gridTemplateColumns.split(' ').length);
        const rowH = parseFloat(getComputedStyle(gridEl).gridAutoRows) || 80;
        const count = cols * Math.ceil(box.height / rowH + 1);
        let html = '';
        for (let i = 0; i < count; i++) {
            html += `<div class="tile"><small>${String((i % STACK.length) + 1).padStart(2, '0')}</small>${STACK[i % STACK.length]}</div>`;
        }
        gridEl.innerHTML = html;
    }
    buildTiles();
    let tileTimer;
    addEventListener('resize', () => { clearTimeout(tileTimer); tileTimer = setTimeout(buildTiles, 200); });

    /* ---------- Hero: cursor-following reveal lens ---------- */
    const hero = $('.hero');
    const mask = $('#expertise');
    const lens = $('.hero__lens');
    const m = { x: innerWidth / 2, y: innerHeight / 2, r: 0, tr: 0 };
    let inHero = false;
    let heroVisible = true;
    let heroRect = hero.getBoundingClientRect();
    const measureHero = () => { heroRect = hero.getBoundingClientRect(); };
    addEventListener('scroll', measureHero, { passive: true });
    addEventListener('resize', measureHero);
    new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
    }).observe(hero);
    if (finePointer) {
        hero.addEventListener('pointerenter', () => { inHero = true; });
        hero.addEventListener('pointerleave', () => { inHero = false; });
    }
    const baseR = () => Math.min(innerWidth, innerHeight) * (finePointer ? 0.26 : 0.32);
    const setLens = gsap.quickSetter(lens, 'css');
    gsap.ticker.add((time) => {
        if (!heroVisible) return;
        const loading = body.classList.contains('is-loading');
        let tx, ty;
        if (finePointer) {
            tx = mouse.x - heroRect.left;
            ty = mouse.y - heroRect.top;
            m.tr = inHero && !loading ? baseR() : 0;
        } else {
            // touch: the lens drifts around on its own
            tx = heroRect.width * (0.5 + 0.32 * Math.sin(time * 0.6));
            ty = heroRect.height * (0.5 + 0.26 * Math.sin(time * 0.9 + 1));
            m.tr = loading ? 0 : baseR();
        }
        if (m.tr === 0 && m.r < 0.5) return;   // nothing to draw
        m.x += (tx - m.x) * 0.12;
        m.y += (ty - m.y) * 0.12;
        m.r += (m.tr - m.r) * 0.1;
        mask.style.setProperty('--x', `${m.x}px`);
        mask.style.setProperty('--y', `${m.y}px`);
        mask.style.setProperty('--r', `${m.r}px`);
        const ring = m.r + 10;
        setLens({ x: m.x - ring, y: m.y - ring, width: ring * 2, height: ring * 2, opacity: Math.min(1, m.r / 40) });
    });

    /* ---------- Hover resolution (also while scrolling) ----------
       mouseenter/mouseover do not fire when the page scrolls under a still
       cursor, so we check what is under the pointer on move AND on scroll. */
    const hoverHandlers = [];
    let pointerInside = false;
    document.addEventListener('pointerover', () => { pointerInside = true; });
    document.documentElement.addEventListener('pointerleave', () => { pointerInside = false; hoverHandlers.forEach((h) => h(null)); });
    let hoverQueued = false;
    function queueHover() {
        if (hoverQueued) return;
        hoverQueued = true;
        requestAnimationFrame(() => {
            hoverQueued = false;
            const el = pointerInside ? document.elementFromPoint(mouse.x, mouse.y) : null;
            hoverHandlers.forEach((h) => h(el));
        });
    }
    addEventListener('pointermove', queueHover, { passive: true });
    addEventListener('scroll', queueHover, { passive: true });
    if (lenis) lenis.on('scroll', queueHover);

    if (finePointer && !reduced) {
        hoverHandlers.push((el) => {
            // Projects show a "Click to view" label on the trailing card instead of a cursor bubble.
            const view = el && el.closest('[data-cursor]');
            const link = el && el.closest('a, button, [data-magnetic], input, textarea');
            cursor.classList.toggle('is-link', !view && !!link);
        });
    }

    /* ---------- Projects: trailing boxes that follow the cursor ---------- */
    const trail = $('.trail');
    const work = $('.work');
    if (finePointer && trail && work) {
        const boxes = $$('.trail__box', trail);          // 3 ghosts, then the card (on top)
        const card = boxes[boxes.length - 1];
        const ghosts = boxes.slice(0, -1);
        const speeds = reduced ? [1, 1, 1, 1] : [0.06, 0.09, 0.13, 0.2];
        const offsets = [-18, -12, -6, 0];              // stacked-layer offset, like the original design
        const pts = boxes.map(() => ({ x: mouse.x, y: mouse.y }));
        const setters = boxes.map((b) => gsap.quickSetter(b, 'css'));
        const content = $('.trail__content', card);
        const f = {
            num: $('.trail__num', card),
            type: $('.trail__type', card),
            name: $('.trail__name', card),
            info: $('.trail__info', card),
            stack: $('.trail__stack', card),
        };
        let current = null;
        let shown = false;
        let rot = 0;
        let cw = 0;
        let ch = 0;

        gsap.set(trail, { autoAlpha: 0 });
        gsap.set(boxes, { visibility: 'visible' });

        function fill(item) {
            const stack = $('.work__stack', item);
            f.num.textContent = $('.work__num', item).textContent;
            f.type.textContent = $('.work__type', item).textContent;
            f.name.textContent = $('.work__name', item).textContent;
            f.info.textContent = $('.work__info p', item).textContent;
            f.stack.textContent = stack ? stack.textContent : '';
            f.stack.style.display = stack ? '' : 'none';
            cw = card.offsetWidth;                       // measure once per change, not every frame
            ch = card.offsetHeight;
            ghosts.forEach((g) => (g.style.height = `${ch}px`));
        }

        function setActive(item) {
            if (item === current) return;
            if (current) current.classList.remove('is-active');
            current = item;
            work.classList.toggle('is-hovering', !!item);
            if (!item) {
                shown = false;
                gsap.to(trail, { autoAlpha: 0, duration: 0.25, overwrite: true });
                return;
            }
            item.classList.add('is-active');
            fill(item);
            if (!reduced) gsap.fromTo(content, { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'expo.out', overwrite: true });
            if (!shown) {
                shown = true;
                gsap.to(trail, { autoAlpha: 1, duration: 0.25, overwrite: true });
                if (!reduced) gsap.fromTo(boxes, { scale: 0.85 }, { scale: 1, duration: 0.6, ease: 'expo.out', stagger: 0.04 });
            }
        }
        hoverHandlers.push((el) => setActive(el ? el.closest('.work__item') : null));

        gsap.ticker.add(() => {
            if (!shown && trail.style.visibility === 'hidden') return;
            let tx = mouse.x + 32;
            let ty = mouse.y + 32;
            if (tx + cw > innerWidth - 16) tx = mouse.x - 32 - cw;   // flip to the left near the edge
            ty = Math.min(ty, innerHeight - 16 - ch);
            boxes.forEach((box, i) => {
                const p = pts[i];
                p.x += (tx + offsets[i] - p.x) * speeds[i];
                p.y += (ty + offsets[i] - p.y) * speeds[i];
                if (i < boxes.length - 1) setters[i]({ x: p.x, y: p.y });
            });
            const dx = tx - pts[3].x;
            rot += (gsap.utils.clamp(-8, 8, dx * 0.03) - rot) * 0.12;
            setters[3]({ x: pts[3].x, y: pts[3].y, rotate: reduced ? 0 : rot });
        });
    }

    if (reduced) return; // everything below is decorative motion
    document.fonts.ready.then(() => {

    /* ---------- Hero parallax on scroll ---------- */
    gsap.to('.hero__title', {
        yPercent: 35,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('.hero__meta, .hero__bottom', {
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: '60% top', scrub: true },
    });

    /* ---------- Marquee with scroll velocity ---------- */
    const track = $('.marquee__track');
    const wrapX = gsap.utils.wrap(-50, 0);
    let mx = 0;
    let dir = -1;
    let boost = 0;
    const setTrack = gsap.quickSetter(track, 'xPercent');
    ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
            dir = self.direction === 1 ? -1 : 1;
            boost = Math.min(Math.abs(self.getVelocity()) / 400, 6);
        },
    });
    gsap.ticker.add(() => {
        boost *= 0.94;
        mx = wrapX(mx + dir * (0.045 + boost * 0.06));
        setTrack(mx);
    });

    /* ---------- Split headings ---------- */
    if (window.SplitText) {
        $$('.split').forEach((el) => {
            const split = new SplitText(el, { type: 'words,chars', wordsClass: 'word', mask: 'chars' });
            gsap.from(split.chars, {
                yPercent: 120,
                rotate: 8,
                duration: 1.1,
                ease: 'expo.out',
                stagger: 0.035,
                scrollTrigger: { trigger: el, start: 'top 85%' },
            });
        });

        const footerName = new SplitText('.footer__name', { type: 'words,chars', wordsClass: 'word', mask: 'chars' });
        gsap.from(footerName.chars, {
            yPercent: 110,
            duration: 1.2,
            ease: 'expo.out',
            stagger: 0.04,
            scrollTrigger: { trigger: '.footer', start: 'top 60%' },
        });
    }

    fit();
    ScrollTrigger.refresh();

    /* ---------- Contact big lines ---------- */
    gsap.from('.contact__big .word', {
        yPercent: 110,
        duration: 1.2,
        ease: 'expo.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '.contact__big', start: 'top 80%' },
    });

    /* ---------- Statement scrub ---------- */
    $$('.scrub').forEach((el) => {
        gsap.to($$('.w', el), {
            opacity: 1,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 50%', scrub: true },
        });
    });

    /* ---------- Generic reveals ---------- */
    ScrollTrigger.batch('.reveal', {
        start: 'top 90%',
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.1, overwrite: true }),
    });

    /* ---------- Services: stacked rows ----------
       Rows are sticky in CSS. While the next row slides over, the covered
       row's body darkens; its strip (name + number) stays readable. */
    const panels = $$('.panel');
    panels.forEach((panel, i) => {
        const next = panels[i + 1];
        if (!next) return;
        gsap.to($('.panel__shade', panel), {
            opacity: 0.5,
            ease: 'none',
            scrollTrigger: {
                trigger: next,
                start: 'top bottom',
                end: () => `top ${parseFloat(getComputedStyle(next).top)}px`,
                scrub: true,
                invalidateOnRefresh: true,
            },
        });
    });
    });
})();
