/* ---------- Sound effects ----------
   interact.wav: hovering (mouse) or touching an element that has a hover effect.
   click.wav:    clicking anything clickable.
   Uses Web Audio for low latency and overlapping playback; falls back to
   <audio> elements when the files cannot be fetched (e.g. opened via file://).
   Browsers keep audio locked until the first tap/click/key press, so hover
   sounds start after the visitor's first interaction. */
(() => {
    const HOVER = [
        'a', 'button', '[data-magnetic]',
        '.row', '.skill dd span', '.work__item',
    ].join(',');
    const CLICKABLE = 'a, button, [role="button"], input[type="submit"], input[type="button"], summary, label[for]';

    const SRC = { interact: './sfx/interact.wav', click: './sfx/click.wav' };
    const VOLUME = { interact: 0.18, click: 0.5 };


    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = AC ? new AC() : null;
    const buffers = {};
    const fallback = {};
    let lastInteract = null;                     // so a tap's click can cut its own touch sound

    // Outermost hover element under the target, so nested ones (a card's inner link) count once.
    function hoverTarget(node) {
        let found = null;
        for (let el = node && node.closest && node.closest(HOVER); el; el = el.parentElement && el.parentElement.closest(HOVER)) found = el;
        return found;
    }

    Object.entries(SRC).forEach(([name, url]) => {
        const useFallback = () => {
            const a = new Audio(url);
            a.preload = 'auto';
            fallback[name] = a;
        };
        if (!ctx) return useFallback();
        fetch(url)
            .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
            .then((data) => new Promise((ok, fail) => ctx.decodeAudioData(data, ok, fail)))
            .then((buf) => { buffers[name] = buf; })
            .catch(useFallback);
    });

    function play(name) {
        if (buffers[name] && ctx.state !== 'running') {
            // Still locked (no gesture yet): try to resume, but only play if it
            // happens right away. Otherwise every hover made before the first
            // click would pile up and all fire at once when audio unlocks.
            const asked = performance.now();
            let stopped = false;
            let handle = null;
            ctx.resume().then(() => {
                if (!stopped && ctx.state === 'running' && performance.now() - asked < 150) handle = play(name);
            }).catch(() => {});
            return { stop: () => { stopped = true; if (handle) handle.stop(); } };
        }
        if (buffers[name]) {
            const src = ctx.createBufferSource();
            const gain = ctx.createGain();
            gain.gain.value = VOLUME[name];
            src.buffer = buffers[name];
            src.connect(gain).connect(ctx.destination);
            src.start();
            return { stop: () => { try { src.stop(); } catch (e) { /* already ended */ } } };
        }
        const base = fallback[name];
        if (!base) return null;
        const a = base.cloneNode();
        a.volume = VOLUME[name];
        a.play().catch(() => {});
        return { stop: () => a.pause() };
    }

    // Unlock audio on the first real gesture. Only these events count as a
    // "user activation" for the browser: a touch unlocks on pointerup/touchend,
    // not on touchstart, so a first tap used to leave mobile audio locked.
    const unlock = () => { if (ctx && ctx.state !== 'running') ctx.resume(); };
    ['pointerdown', 'pointerup', 'mousedown', 'touchend', 'click', 'keydown'].forEach((t) =>
        addEventListener(t, unlock, { capture: true, passive: true }));

    /* Mouse hover, resolved from the pointer position on move AND on scroll:
       browsers fire no pointerover (and often leave :hover stale) when the page
       scrolls under a still cursor. The elements under the pointer get the
       .is-hover class, which main.css styles exactly like :hover. */
    const pos = { x: 0, y: 0 };
    let inside = false;
    let hovered = null;
    let chain = [];
    let queued = false;

    function resolveHover() {
        queued = false;
        const hit = inside ? document.elementFromPoint(pos.x, pos.y) : null;
        const next = [];
        for (let el = hit; el && el !== document.documentElement; el = el.parentElement) next.push(el);
        chain.forEach((el) => { if (!next.includes(el)) el.classList.remove('is-hover'); });
        next.forEach((el) => el.classList.add('is-hover'));
        chain = next;

        const target = hoverTarget(hit);
        if (target === hovered) return;
        hovered = target;
        if (target) lastInteract = play('interact');
    }
    function queueHover() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(resolveHover);
    }

    addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        pos.x = e.clientX;
        pos.y = e.clientY;
        inside = true;
        queueHover();
    }, { passive: true });
    addEventListener('scroll', () => { if (inside) queueHover(); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'mouse') return;
        inside = false;
        queueHover();
    });

    // Touch: touching a hover element plays the interact sound.
    document.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') return;
        unlock();
        const el = hoverTarget(e.target);
        if (el) lastInteract = play('interact');
    }, { passive: true });

    // Clicks on clickable elements (mouse, touch tap or keyboard).
    document.addEventListener('click', (e) => {
        if (!(e.target.closest && e.target.closest(CLICKABLE))) return;
        if (lastInteract) { lastInteract.stop(); lastInteract = null; }
        play('click');
    }, true);
})();
