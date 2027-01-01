/* Porunga, Manish's assistant: the conversation, and the link between the page and his stage (scene.js).
   The conversation works by itself; the 3D is only loaded as the section comes near, and is left out if it cannot run. */
import { makeGuide } from './guide.js';
const P = window.PORTFOLIO, root = document.documentElement, $ = (s, r = document) => r.querySelector(s), section = $('#porunga'), stage = $('.porunga-stage'), canvas = $('.porunga-canvas'), panel = $('.porunga-panel'), log = $('.porunga-log'), chips = $('.porunga-chips'), form = $('.porunga-form'), input = $('#porunga-q');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => x * x * (3 - 2 * x), wait = (ms) => new Promise((r) => setTimeout(r, ms)), quiet = () => root.classList.contains('motion-off'), make = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
let S = null, wake = () => {};

/* ---------- the conversation ---------- */
const guide = makeGuide(P, { email: P.email, resume: P.resume }); let turn = 0, leap = 0, leaping = false;
const show = (e) => log.scrollTo({ top: e.offsetTop - log.firstElementChild.offsetTop, behavior: quiet() ? 'instant' : 'smooth' }); // the newest question stays at the top, its answer under it
async function travel(id) { // he dives at the visitor, the page changes behind the shutter, and the shutter opens on the new place
  const to = document.getElementById({ home: 'arrival', work: P.projects[0].id }[id] || id); if (!to || leaping) return; const jump = () => { history.pushState(null, '', `#${to.id}`); to.scrollIntoView({ behavior: 'instant', block: 'start' }); to.tabIndex = -1; to.focus({ preventScroll: true }); };
  if (quiet()) return jump(); leaping = true; const veil = $('.porunga-veil'), move = (a, b, o) => veil.animate({ clipPath: [a, b] }, { duration: 620, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards', ...o }).finished;
  const flying = S && visible; if (flying) { S.mood(null); S.pulse(); leapAt = performance.now(); wake(); await wait(520); } veil.hidden = false;
  await move('polygon(0 130%,100% 100%,100% 100%,0 130%)', 'polygon(0 0,100% -30%,100% 100%,0 130%)'); jump(); leapAt = 0; leap = 0; await wait(120);
  await move('polygon(0 0,100% -30%,100% 100%,0 130%)', 'polygon(0 0,100% -30%,100% -30%,0 0)'); veil.hidden = true; leaping = false;
}
// on phones the page itself moves, so that the answer and the next question are both in view
const follow = () => { if (tall) form.scrollIntoView({ behavior: quiet() ? 'instant' : 'smooth', block: 'end' }); };
const act = ([k, v]) => ({ go: () => travel(v), project: () => travel(v), demo: () => dispatchEvent(new CustomEvent('portfolio-open', { detail: { id: v, demo: true } })), details: () => dispatchEvent(new CustomEvent('portfolio-open', { detail: { id: v } })), link: () => (v.startsWith('mailto:') ? (location.href = v) : open(v, '_blank', 'noopener')), ask: () => say(v) })[k]?.();
const offer = (list) => { chips.replaceChildren(...list.map(([label, a], i) => { const link = a[0] === 'link', b = make(link ? 'a' : 'button', '', label); if (link) { b.href = a[1]; if (!a[1].startsWith('mailto:')) { b.target = '_blank'; b.rel = 'noopener noreferrer'; } } else { b.type = 'button'; b.onclick = () => act(a); } b.style.setProperty('--i', i); return b; })); };
const speak = (box, text) => box.replaceChildren(...text.split(' ').flatMap((w, i) => { const e = make('span', '', w); e.style.setProperty('--i', i); return [e, ' ']; }));
function card(r) { // an answer about one project shows its picture
  const hit = r.acts.find(([, a]) => a[0] === 'details' || a[0] === 'demo'), p = hit && P.projects.find((x) => x.id === hit[1][1]); if (!p || r.act) return null; const b = make('button', 'porunga-card'), i = make('img'), c = make('span'); b.type = 'button'; b.dataset.does = p.links.demo ? 'demo' : 'details'; i.src = `assets/${p.id}-cover.webp`; i.alt = ''; c.append(make('strong', '', p.title), make('em', '', p.links.demo ? 'Play the demo' : 'See the details')); b.append(i, c); b.onclick = () => act([p.links.demo ? 'demo' : 'details', p.id]); return b;
}
async function say(text) {
  const me = ++turn, pair = make('div', 'porunga-pair'), a = make('p', 'porunga-a'), r = guide.ask(text); pair.append(make('p', 'porunga-you', text), a); log.append(pair); panel.classList.add('talking'); offer([]);
  if (!quiet()) { a.classList.add('thinking'); a.append(make('i')); S?.mood('think'); S?.pulse(); show(pair); follow(); await wait(950); a.classList.remove('thinking'); }
  speak(a, r.say); const c = card(r); if (c) pair.append(c); if (me !== turn) return; offer(c ? r.acts.filter(([, a]) => a[0] !== (c.dataset.does)) : r.acts); requestAnimationFrame(() => { show(pair); follow(); });
  if (!quiet()) { S?.talk(true); await wait(Math.min(6500, 900 + r.say.length * 32)); if (me !== turn) return; S?.talk(false); }
  if (r.act) act(r.act);
}
speak(log.appendChild(make('div', 'porunga-pair')).appendChild(make('p', 'porunga-a')), 'I’m Porunga. Ask about Manish’s work, his skills or how to reach him, and I’ll answer or take you there.'); offer(guide.starters.map((t) => [t, ['ask', t]]));
let typing = 0; input.oninput = () => { S?.mood('type'); S?.key(); clearTimeout(typing); typing = setTimeout(() => S?.mood(null), 2600); };
form.onsubmit = (e) => { e.preventDefault(); const t = input.value.trim(); clearTimeout(typing); if (!t) return input.focus(); input.value = ''; say(t); };

/* ---------- the stage ---------- */
const mouse = { x: 0, y: 0 }; let quick = false, called = 0, s = -0.02, word = 0, rise = 0, visible = false, leapAt = 0, near = false, raf = 0, last = 0, dpr = 1, sum = 0, count = 0, drawn = '', tall = false;
const pinned = () => root.classList.contains('cinematic');
/* the scroll position says where he should be. Off laptops nothing is pinned: he sets out once he can be seen */
function plan() { const b = section.getBoundingClientRect(), h = innerHeight, seen = b.top < h && b.bottom > 0; if (!pinned()) {  const on = b.top < h * 0.62; return { s: on ? 1 : 0, word: tall ? 0 : on ? 1 : 0, rise: on ? 1 : 0, open: 1, seen }; } const p = -b.top / Math.max(1, b.height - h); return { s: clamp((p + 0.06) / 0.76), word: clamp((p - 0.5) / 0.24), rise: clamp((h * 0.75 - b.top) / (h * 0.7)), open: ease(clamp((h - b.top) / h)), p, seen }; }
function page(to) { const pin = pinned(), on = pin ? Math.min(clamp((to.p - 0.6) / 0.14), !S || quick || quiet() ? 1 : clamp((s - 0.87) / 0.12)) : 1; stage.style.clipPath = pin && to.open < 1 ? `inset(${((1 - to.open) * 12).toFixed(2)}% round 2px)` : ''; panel.style.setProperty('--on', ease(on).toFixed(3)); panel.inert = on < 0.5; }
function frame(now) {
  raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016), still = quiet(), to = plan(); last = now; const coming = now < called; if (coming && to.s < 1) to.s = 0; if (!to.seen && !coming) { s = to.s; word = to.word; quick = false; } // out of sight he keeps up with the page, so he is always where a visitor expects him
   if (S && pinned() && !coming) { if (to.s === 1 && s < 0.06) { quick = true; word = 1; } else if (quick && (s >= 1 || (s < 0.01 && to.s < 0.5))) quick = false; } page(to); if (!S || !visible) return;
  if (still) { const key = [canvas.clientWidth, canvas.clientHeight, dpr].join(); s = 1; if (key !== drawn) { drawn = key; S.update({ t: 3, dt: 0, s: 1, gone: tall ? 0 : 1, rise: 1, mouse, still, near: 0 }); } return; }
  drawn = ''; const gap = to.s - s, v = clamp(gap * 3.2, -0.34, 0.27) * dt; s += Math.abs(v) > Math.abs(gap) ? gap : v;
  const pace = pinned() ? 9 : 1.6, wordTo = quick && pinned() ? 1 : Math.min(to.word, clamp((s - 0.56) / 0.2)); word += (wordTo - word) * (1 - Math.exp(-pace * dt)); rise += (to.rise - rise) * (1 - Math.exp(-(pinned() ? 9 : 2) * dt)); if (word > 0.999) word = 1; leap = leapAt ? clamp((now - leapAt) / 1000) : 0;
  S.update({ t: now / 1000, dt, s, gone: word, rise, leap, quick, mouse, still, near: +near });
  // keep it smooth: a slow machine gets a slightly softer picture
  if (dt < 0.05) { sum += dt; if (++count === 50) { if (sum / count > 0.025 && dpr > 0.85) { dpr *= 0.82; size(true); } sum = count = 0; } } raf = requestAnimationFrame(frame);
}
wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
let cw = 0, ch = 0; const size = (force) => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!S || !w || (!force && w === cw && h === ch)) return; cw = w; ch = h; tall = getComputedStyle(stage).getPropertyValue('--tall').trim() === '1'; S.resize(w, h, dpr, tall); drawn = ''; wake(); };
addEventListener('scroll', wake, { passive: true }); new ResizeObserver(() => size()).observe(canvas); new MutationObserver(() => { drawn = ''; if (!quiet()) S?.hover.reset(); size(true); wake(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(stage);
addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || !visible) return; mouse.x = (e.clientX / innerWidth - 0.5) * 2; mouse.y = -(e.clientY / innerHeight - 0.5) * 2; const over = on(e); if (over !== near) { near = over; stage.style.cursor = near ? 'pointer' : ''; } }, { passive: true });
const on = (e) => { if (!S || s < 0.95 || e.target.closest('.porunga-panel')) return false; const r = canvas.getBoundingClientRect(), [l, t, x, b] = S.box(), a = e.clientX - r.left, c = e.clientY - r.top; return a > l && a < x && c > t && c < b; };
let trick = 0; stage.addEventListener('click', (e) => { if (on(e) && !quiet()) { S.hover.trick(trick++ % 2 ? 'loop' : 'spin'); S.pulse(); } });
let loading = null; const load = () => (loading ??= (async () => {
  try { const { makeScene } = await import('./scene.js'), small = matchMedia('(max-width:820px),(pointer:coarse)').matches, made = await makeScene(canvas, { small, satin: 'assets/abstract-satin.jpg' }); dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75); S = made; size(true); await S.warm(); stage.classList.add('ready'); wake(); } catch (e) { S = null; stage.classList.add('plain'); console.warn('Porunga is shown without 3D:', e); }
})());
new IntersectionObserver((l, o) => { if (l.some((e) => e.isIntersecting)) { o.disconnect(); load(); } }, { rootMargin: '250% 0px' }).observe(section);
document.querySelectorAll('a[href="#porunga-chat"]').forEach((a) => { a.addEventListener('pointerenter', load, { once: true }); a.addEventListener('click', () => { load(); if (pinned() && !(visible && s > 0.9)) { quick = true; s = 0; word = 1; called = performance.now() + 2500; } wake(); }); });
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); S = null; stage.classList.remove('ready'); stage.classList.add('plain'); });
addEventListener('portfolio-layout', wake); wake();
