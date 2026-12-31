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

    /* ---------- Config generated from .env (see CONTACT.md) ---------- */
    const config = window.PORTFOLIO_CONFIG || {};
    const EMAIL = config.contactEmail || 'afthab.pblc@gmail.com';

    /* ---------- Email: copy to clipboard, fall back to mail app ---------- */
    $$('[data-copy-email]').forEach((el) => {
        el.addEventListener('click', (e) => {
            if (!navigator.clipboard) return; // let mailto: open
            e.preventDefault();
            navigator.clipboard.writeText(EMAIL)
                .then(() => toast(`Email copied: ${EMAIL}`))
                .catch(() => { location.href = `mailto:${EMAIL}`; });
        });
    });

    /* ---------- Contact form: deliver to Gmail via Web3Forms ----------
       Access key is loaded from JavaScript/config.js (generated from .env),
       then posted client-side to Web3Forms' /submit endpoint. */
    const form = $('.form');
    if (form) {
        const btn = $('.btn', form);
        const btnText = $('.btn__text', form);
        const keyInput = $('input[name="access_key"]', form);
        if (config.web3formsAccessKey && keyInput) {
            keyInput.defaultValue = config.web3formsAccessKey;
            keyInput.value = config.web3formsAccessKey;
        }
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = $('#name', form).value.trim();
            const from = $('#email', form).value.trim();
            const msg = $('#message', form).value.trim();
            if (!name || !from || !msg) return;
            if (!keyInput || !keyInput.value) {
                toast('Contact form is not configured yet.');
                return;
            }

            const data = new FormData(form);
            data.set('name', name);
            data.set('email', from);
            data.set('message', msg);
            data.set('subject', `Portfolio enquiry from ${name}`);
            data.set('from_name', 'Afthab Ansari Portfolio');

            btn.disabled = true;
            btnText.textContent = 'Sending…';
            try {
                const res = await fetch(form.action, {
                    method: 'POST',
                    body: data,
                    headers: { Accept: 'application/json' },
                });
                const result = await res.json().catch(() => ({}));
                if (!res.ok || result.success !== true) {
                    throw new Error(result.message || 'Delivery failed');
                }
                toast('Message sent — I’ll get back to you soon.');
                form.reset();
            } catch (err) {
                // Fall back to the visitor's mail app if the service is unreachable.
                const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
                const bodyText = encodeURIComponent(`${msg}\n\n${name}\n${from}`);
                location.href = `mailto:${EMAIL}?subject=${subject}&body=${bodyText}`;
                toast('Could not send automatically — opening your mail app…');
            } finally {
                btn.disabled = false;
                btnText.textContent = 'Send it';
            }
        });
    }

    // Theme & accent controls live in prefs.js (shared with project.html).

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
    const heroFade = $$('.hero__meta, .hero__lede');

    gsap.set(heroWords, { yPercent: 115 });
    gsap.set(heroFade, { autoAlpha: 0, y: 20 });

    // Scroll-linked hero animations must be created only after the intro has
    // shown the hero; otherwise they record "hidden" as their start state.
    let introDone = false;
    let afterIntro = () => {};
    function intro() {
        gsap.timeline({ onComplete: () => { introDone = true; afterIntro(); } })
            .to(heroWords, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12 })
            .to(heroFade, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '-=1');
    }

    // Set by project.js when leaving a project page (link or browser Back).
    let returnLabel = null;
    try { returnLabel = sessionStorage.getItem('return'); sessionStorage.removeItem('return'); } catch (e) { /* ignore */ }
    const RETURN_TARGETS = { Welcome: '#home', About: '#about', Services: '#services', Projects: '#projects', Contact: '#contact' };

    // Back from a project: no loader. The curtain (already covering, see index.html)
    // shows the section name, the page jumps there, and the curtain lifts.
    async function runReturn() {
        $('.loader').remove();
        if (lenis) lenis.stop();
        if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
        await document.fonts.ready;
        fit();
        const target = (location.hash.length > 1 && $(location.hash)) || $(RETURN_TARGETS[returnLabel] || '#projects');
        gsap.set(heroWords, { yPercent: 0 });
        gsap.set(heroFade, { autoAlpha: 1, y: 0 });
        introDone = true;
        afterIntro();
        ScrollTrigger.refresh();
        scrollTo(target);
        gsap.timeline({
            onComplete: () => {
                root.classList.remove('is-return');
                if (lenis) lenis.start();
                ScrollTrigger.refresh();
            },
        })
            .to(curtainLabel, { yPercent: -60, autoAlpha: 0, duration: 0.45, ease: 'power3.in' }, 0.2)
            .to(curtain, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.2');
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
    if (returnLabel && root.classList.contains('is-return')) runReturn();
    else runLoader();

    let resizeTimer;
    addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => { fit(); ScrollTrigger.refresh(); }, 150);
    });

    /* ---------- Nav: hide on scroll down (+ accent progress bar) ---------- */
    const progressBar = $('.progress');
    const setProgress = progressBar ? gsap.quickSetter(progressBar, 'scaleX') : () => {};
    const nav = $('.nav');
    let lastY = 0;
    ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
            const y = self.scroll();
            setProgress(self.progress);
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
    gsap.set(curtain, { yPercent: root.classList.contains('is-return') ? 0 : 100, visibility: 'visible' });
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
        'MySQL', 'OpenCV', 'Git', 'SQL', 'Figma', 'Photoshop', 'Blender',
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
            const pref = el && el.closest('.prefs');      // blending would invert the swatch colours
            const link = el && el.closest('a, button, [data-magnetic], input, textarea');
            cursor.classList.toggle('is-pref', !!pref);
            cursor.classList.toggle('is-link', !view && !pref && !!link);
        });
    }

    /* ---------- Projects: trailing boxes that follow the cursor ---------- */
    const trail = $('.trail');
    const work = $('.work');
    if (finePointer && trail && work) {
        const boxes = $$('.trail__box', trail);          // 3 ghosts, then the card (on top)
        const card = boxes[boxes.length - 1];
        const ghosts = boxes.slice(0, -1);
        // original feel: the ghosts lag behind (trail stretches out while moving,
        // gathers back into a stack when the cursor stops)
        const speeds = reduced ? [1, 1, 1, 1] : [0.06, 0.09, 0.13, 0.2];
        const offsets = [-18, -12, -6, 0];              // stacked-layer offset, like the original design
        const pts = boxes.map(() => ({ x: mouse.x, y: mouse.y }));
        const setters = boxes.map((b) => gsap.quickSetter(b, 'css'));
        const pages = $('.trail__pages', card);
        let content = $('.trail__content', card);
        const pageTpl = content.cloneNode(true);       // clean, empty page (no inline animation styles)
        const fields = (c) => ({
            num: $('.trail__num', c),
            type: $('.trail__type', c),
            name: $('.trail__name', c),
            info: $('.trail__info', c),
            stack: $('.trail__stack', c),
        });
        let f = fields(content);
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
            if (shown && !reduced) {
                // "Pull the next page": a fresh page slides up over the old one, quickly.
                // Moving fast: drop any page still leaving and settle the current one
                // first, so pages never stack up, grow the box, or inherit half a tween.
                $$('.trail__content', pages).forEach((n) => {
                    if (n === content) return;
                    gsap.killTweensOf(n);
                    n.remove();
                });
                gsap.killTweensOf(content);
                gsap.set(content, { clearProps: 'transform,opacity,visibility' });
                content.classList.remove('is-entering');
                const old = content;
                old.classList.add('is-leaving');
                const next = pageTpl.cloneNode(true);
                next.classList.add('is-entering');
                pages.appendChild(next);
                content = next;
                f = fields(content);
                fill(item);
                gsap.to(old, { yPercent: -18, autoAlpha: 0.4, duration: 0.26, ease: 'power2.out', onComplete: () => old.remove() });
                gsap.fromTo(next, { yPercent: 100 }, {
                    yPercent: 0, duration: 0.26, ease: 'power3.out',
                    onComplete: () => next.classList.remove('is-entering'),
                });
            } else {
                fill(item);
            }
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

    /* ---------- Projects: open the project page behind the curtain ---------- */
    $$('.work__link').forEach((link) => {
        link.addEventListener('click', (e) => {
            if (reduced || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            if (navigating) return;
            navigating = true;
            curtainLabel.textContent = $('.work__name', link.closest('.work__item')).textContent;
            gsap.timeline({ onComplete: () => { location.href = link.href; } })
                .set(curtain, { yPercent: 100 })
                .set(curtainLabel, { yPercent: 60, autoAlpha: 0 })
                .to(curtain, { yPercent: 0, duration: 0.7, ease: 'expo.inOut' })
                .to(curtainLabel, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out' }, '-=0.25');
        });
    });
    // Coming back with the browser's Back button: lift the curtain again.
    addEventListener('pageshow', (e) => {
        if (!e.persisted) return;
        navigating = false;
        gsap.to(curtain, { yPercent: -100, duration: 0.8, ease: 'expo.inOut' });
    });

    if (reduced) return; // everything below is decorative motion
    document.fonts.ready.then(() => {

    /* ---------- Hero parallax on scroll ---------- */
    gsap.to('.hero__title', {
        yPercent: 35,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
    // Fade each piece itself (not .hero__bottom): opacity on a parent would
    // isolate the lede's mix-blend-mode and turn it plain white.
    const heroScrollFade = () => gsap.fromTo('.hero__meta, .hero__lede',
        { autoAlpha: 1 },
        {
            autoAlpha: 0,
            ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top top', end: '60% top', scrub: true },
        });
    if (introDone) heroScrollFade();
    else afterIntro = heroScrollFade;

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
