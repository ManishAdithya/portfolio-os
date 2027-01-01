/* Section transitions: sections arrive as tilted, inset panels with clipped corners and
 * straighten as they reach the top of the screen. Derived from the scroll position, so it
 * reverses cleanly. Off for reduced motion and when motion is switched off. */
(() => {
  'use strict';
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sm = (t) => t * t * (3 - 2 * t);
  const motionOn = () => !root.classList.contains('motion-off') && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 3. section transitions ---------------- */
  // Sections arrive as inset, tilted panels with clipped corners and straighten as they reach the
  // top. (The passage and the project scenes already have their own entrances.) Only transforms and
  // clip-path change; when a panel has settled its styles are cleared, so sticky content inside works.
  const targets = ['#about', '.work-heading', '#bi0s', '#toolkit', '#writing', '#contact']
    .map((s) => document.querySelector(s)).filter(Boolean)
    .map((el) => ({ el, top: 0, h: 0, w: 0, last: '' }));
  function measure() {
    targets.forEach((t) => { t.el.style.transform = ''; t.el.style.clipPath = ''; t.last = ''; });
    targets.forEach((t) => { t.top = t.el.getBoundingClientRect().top + scrollY; t.h = t.el.offsetHeight; t.w = t.el.offsetWidth; });
  }
  let pending = false;
  function draw() {
    pending = false;
    const on = motionOn();
    const H = innerHeight, y = scrollY, small = innerWidth < 701;
    targets.forEach((t) => {
      const top = t.top - y;
      let tf = '', cp = '';
      if (on && top < H * 1.02 && top > -t.h) {
        const e = sm(clamp((H - top) / (H * .8)));
        if (e < 1) {
          const tilt = small ? 4 : 2.8, inset = (small ? 20 : 4 * innerWidth / 100) * (1 - e), cut = (small ? 36 : 56) * (1 - e);
          tf = `translate3d(0,${((1 - e) * (small ? 80 : 60)).toFixed(1)}px,0) rotate(${(-tilt * (1 - e)).toFixed(3)}deg) scale(${((small ? .84 : .86) + (small ? .16 : .14) * e).toFixed(4)})`;
          const x1 = inset, x2 = t.w - inset, y2 = t.h;
          cp = `polygon(${x1}px 0, ${x2 - cut}px 0, ${x2}px ${cut}px, ${x2}px ${y2}px, ${x1 + cut}px ${y2}px, ${x1}px ${y2 - cut}px)`;
        }
      }
      const key = tf + '|' + cp;
      if (key !== t.last) { t.last = key; t.el.style.transform = tf; t.el.style.clipPath = cp; t.el.style.transformOrigin = tf ? '50% 0' : ''; }
    });
  }
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', () => { measure(); schedule(); }, { passive: true });
  addEventListener('load', () => { measure(); schedule(); });
  document.fonts?.ready.then(() => { measure(); schedule(); });
  new MutationObserver(() => { measure(); schedule(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
  addEventListener('portfolio-layout', () => { measure(); schedule(); });
  // lazy images and rendered content change the page height after load; keep the cached tops true
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); schedule(); }).observe(document.querySelector('main') || document.body);
  measure(); schedule();
})();
