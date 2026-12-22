/* fills the page from content.js, tracks scroll, runs the 3D scene. */
export const P = window.PORTFOLIO;
const ROOT = document.documentElement.dataset.root || '';
export const asset = (p) => (/^https?:/.test(p) ? p : ROOT + p);
export const poster = (p) => asset(`assets/${p.id}-cover.webp`);
export const reduce = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// *stars* mark the words to highlight
const words = (s) => { let i = 0; return s.split(/(\*[^*]+\*)/).filter((x) => x.trim()).map((part) => { const hot = part[0] === '*', t = part.replaceAll('*', '').trim().split(' ').map((w) => `<span class="w"><i style="--i:${i++}">${esc(w)}</i></span>`).join(' '); return hot ? `<em class="hl">${t}</em>` : t; }).join(' '); };
const mark = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em class="hl">$1</em>');
const ext = 'target="_blank" rel="noopener"';
const fmtDate = (d) => new Date(d + 'T00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

export const groups = [];
P.skills.forEach((s) => { let g = groups.find((x) => x.name === s.group); if (!g) groups.push((g = { name: s.group, items: [] })); g.items.push(s.name); });
groups.sort((a, b) => (b.name === 'AI / ML') - (a.name === 'AI / ML'));
const arrow = `<svg class="ar" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10 10 2M3.5 2H10v6.5" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>`;

const cv = (cls) => (P.resume ? `<a class="${cls}" href="${esc(asset(P.resume))}" ${ext} aria-label="Résumé, PDF, opens in a new tab">Résumé${arrow}</a>` : '');

export function render(copy) {
  const [first, ...rest] = P.name.split(' ');
  document.body.insertAdjacentHTML('afterbegin', `
  <a class="skip" href="#about">Skip to content</a>
  <div class="loader" role="status" aria-label="Loading"><i class="logo"></i><p>5H3NR0N</p><svg viewBox="0 0 230 26" aria-hidden="true"><defs><linearGradient id="lg"><stop stop-color="#2450ff"/><stop offset=".5" stop-color="#ff6ab0"/><stop offset="1" stop-color="#ff6a1a"/></linearGradient></defs><path d="M2 13c14-22 22-11 36 0s22 11 36 0 22-11 36 0 22 11 36 0 22-11 36 0 22 11 46 0"/><path pathLength="1" d="M2 13c14-22 22-11 36 0s22 11 36 0 22-11 36 0 22 11 36 0 22-11 36 0 22 11 46 0"/></svg></div>
  <canvas id="gl" aria-hidden="true"></canvas>
  <header class="top"><a href="#home" class="mark" aria-label="5H3NR0N, back to start"><i class="logo"></i>5H3NR0N</a>
    <button type="button" class="menu" aria-expanded="false" aria-controls="nav"><span>Menu</span><span>Close</span></button><nav id="nav" aria-label="Main">${[['work', 'Work'], ['about', 'About'], ['writing', 'Writing'], ['contact', 'Contact']].map(([h, t]) => `<a href="#${h}"${h === 'contact' ? ' class="cta"' : ` aria-label="${t}"`}>${h === 'contact' ? t : `<span><i>${t}</i><i aria-hidden="true">${t}</i></span>`}</a>${h === 'writing' && P.resume ? `<a href="${esc(asset(P.resume))}" ${ext} aria-label="Résumé, PDF"><span><i>Résumé</i><i aria-hidden="true">Résumé</i></span></a>` : ''}`).join('')}</nav></header>
  <main>
  <section id="home" class="home" data-scene><div class="pin">
    <h1 class="split"><span class="line">${words(first)}</span> <span class="line">${words(rest[0])}</span></h1>
    <div class="intro"><p class="role">${esc(copy.role)}</p><p class="say">${esc(copy.intro)}</p><div class="start"><span class="rip"><button type="button" class="btn" id="poke"><svg viewBox="0 0 34 16" aria-hidden="true"><path d="M1 8c4-8 8-8 12 0s8 8 12 0 5-5 8 0"/></svg>${esc(copy.poke)}</button></span>${cv('btn alt')}</div></div>
  </div></section>
  <section id="about" class="about" data-scene data-tone="${copy.tones?.about || ''}">
    <h2 class="split rv">${words(copy.about)}</h2>
    <div class="prose">${P.about.map((t) => `<p class="rv">${esc(t)}</p>`).join('')}
    <dl class="facts rv">${P.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
  </section>
  <section id="work" class="work" data-scene style="--n:${P.projects.length}">
    <h2 class="vh">Work</h2>
    <div class="stage">
      ${P.projects.map((p, i) => `<article class="pj" aria-label="${esc(p.title)}">
        <img class="fb" src="${esc(poster(p))}" alt="" loading="lazy">
        <h3 class="split">${words(p.title)}</h3><p class="tag">${mark(p.tagline)}</p>
        ${p.stats ? `<dl class="stats">${p.stats.map(([v, l], k) => `<div style="--k:${k}"><dt>${esc(l)}</dt><dd data-v="${esc(v)}">${esc(v)}</dd></div>`).join('')}</dl>` : ''}
        <div class="acts"><button type="button" class="btn" data-open="${i}">Details</button>
        ${p.links.demo ? `<button type="button" class="btn alt" data-play="${i}" aria-pressed="false">Play demo</button>` : ''}
        ${p.links.live ? `<a class="btn alt" href="${esc(p.links.live)}" ${ext}>Visit${arrow}</a>` : ''}</div></article>`).join('')}
      <nav class="jump" aria-label="Projects">${P.projects.map((p, i) => `<button type="button" data-jump="${i}">${esc(p.title)}</button>`).join('')}</nav>
    </div>
  </section>
  <section id="toolkit" class="toolkit" data-scene data-tone="${copy.tones?.toolkit || ''}">
    <div class="hold"><h2 class="split rv">${words(copy.toolkit)}</h2>
    <ul class="groups">${groups.map((g, i) => `<li class="rv" data-g="${i}" tabindex="0"><h3>${esc(g.name)}</h3><p>${g.items.map((x) => `<span>${esc(x)}</span>`).join(' ')}</p></li>`).join('')}</ul></div>
  </section>
  ${P.experience.map((x) => `<section id="bi0s" class="xp" data-scene data-tone="dark">
    <h2 class="split rv">${words(x.heading)}</h2>
    <div class="xp-top rv"><p class="xp-role">${esc(x.role)}<small>${esc(x.when)}, ${esc(x.where)}</small></p><p class="xp-num"><b>${esc(x.number)}</b><span>${esc(x.meaning)}</span></p></div>
    <ul class="xp-did">${x.did.map(([h, t]) => `<li class="rv"><h3>${esc(h)}</h3><p>${esc(t)}</p></li>`).join('')}</ul>
    ${x.photos?.length ? `<div class="xp-shots"><h3 class="rv">${esc(x.photosTitle)}</h3><div>${x.photos.map(([f, r, alt]) => `<div class="rv" style="--r:${r}"><div class="shot"><img src="${esc(asset(f))}" alt="${esc(alt)}" loading="lazy" decoding="async"></div></div>`).join('')}</div></div>` : ''}
  </section>`).join('')}
  <section id="writing" class="writing" data-scene data-tone="${copy.tones?.writing || ''}">
    <h2 class="split rv">${words(copy.writing)}</h2>
    <ul class="posts">${P.blog.posts.map((b) => `<li class="rv"><a href="${esc(b.url)}" ${ext} data-img="${esc(b.image)}"><h3>${esc(b.title)}</h3><p>${esc(b.summary)}</p><small>${esc(b.kind)}, ${fmtDate(b.date)}, ${b.minutes} min read</small></a></li>`).join('')}</ul>
    <a class="btn alt rv" href="${esc(P.blog.url)}" ${ext}>All posts on Medium${arrow}</a>
  </section>
  <section id="contact" class="contact" data-scene>
    <h2 class="split rv">${words(copy.contact)}</h2>
    <p class="rv">${esc(copy.open)}</p>
    <div class="reach rv"><a class="btn mail" href="mailto:${esc(P.email)}">${esc(P.email)}</a>${cv('btn alt')}</div>
    <p class="soc rv">${P.socials.map((s) => `<a href="${esc(s.url)}" ${ext}>${esc(s.label)}</a>`).join('')}</p>
  </section><footer>${esc(P.name)}, ${esc(P.location.split(',')[0])}</footer></main>
  <svg class="leads" aria-hidden="true"><path/><path/><path/><circle r="4"/><circle r="4"/><circle r="4"/></svg>
  <nav class="thread" aria-label="Sections"><svg viewBox="0 0 14 300" preserveAspectRatio="none" aria-hidden="true"><path d="M7 0c-9 25-9 25 0 50s9 25 0 50-9 25 0 50 9 25 0 50-9 25 0 50 9 25 0 50"/><path pathLength="1" d="M7 0c-9 25-9 25 0 50s9 25 0 50-9 25 0 50 9 25 0 50-9 25 0 50 9 25 0 50"/></svg>${[['home', 'Start'], ['about', 'About'], ['work', 'Work'], ['toolkit', 'Skills'], ['bi0s', 'Team bi0s'], ['writing', 'Writing'], ['contact', 'Contact']].map(([h, t]) => `<a href="#${h}"><span>${t}</span></a>`).join('')}</nav>
  <img class="peek" alt="" hidden>
  <dialog id="sheet" aria-labelledby="sheet-t"></dialog>`);
  $$('.pj').forEach((a) => (a.inert = true));
}

/* Camera poses: {p,t} position and target, s: shift of the picture on screen, m: overrides for tall screens */
export function pose(cam, a, b, k, w, h) {
  const tall = w / h < 0.8, get = (o) => { const m = (tall && o.m) || {}; const z = m.z || 1, t = m.t || o.t, p = m.p || o.p; return { p: p.map((v, i) => t[i] + (v - t[i]) * z), t, s: m.s || o.s || [0, 0], f: m.f || o.f || 30 }; };
  const A = get(a), B = get(b), L = (x, y) => x.map((v, i) => lerp(v, y[i], k));
  const p = L(A.p, B.p), t = L(A.t, B.t), s = L(A.s, B.s);
  cam.position.set(...p); cam.up.set(0, 1, 0); cam.fov = lerp(A.f, B.f, k); cam.aspect = w / h; cam.lookAt(...t);
  cam.setViewOffset(w, h, -s[0] * w, -s[1] * h, w, h); cam.updateMatrixWorld();
}

export async function start(makeScene) {
  const html = document.documentElement, canvas = $('#gl');
  let scene = null, W = 1, H = 1, tops = [], heights = [], active = -1, playing = -1, video = null, last = 0, S = 0, w = 0, y0 = scrollY, vel = 0, raf = 0, slow = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  const secs = $$('[data-scene]'), workI = secs.findIndex((s) => s.id === 'work'), arts = $$('.pj'), jumps = $$('[data-jump]');
  const n = P.projects.length, mouse = { x: 0, y: 0, tx: 0, ty: 0, on: 0, down: 0 };
  let size = '', lettersKey = '';
  const layout = () => { W = innerWidth; H = canvas.clientHeight || innerHeight; dpr = Math.min(dpr, Math.max(1, Math.sqrt(2.6e6 / (W * H)))); tops = secs.map((s) => s.getBoundingClientRect().top + scrollY); heights = secs.map((s) => s.offsetHeight); if (scene && size !== `${W}x${H}`) { size = `${W}x${H}`; scene.resize(W, H, dpr); }
    if (scene?.letters) { const pin = $('.pin').getBoundingClientRect(), tall = W / H < 0.8, key = [W, H, document.fonts.check('600 20px "Clash Display"')].join();
      if (key !== lettersKey) { lettersKey = key; const drawn = !tall && scene.letters($$('h1 .line').map((l) => { const z = parseFloat(getComputedStyle(l).fontSize), b = l.getBoundingClientRect(); return { text: l.textContent.trim(), size: z, x: b.left - pin.left, w: b.width, base: b.top - pin.top + b.height / 2 + z * 0.35 }; })); html.classList.toggle('letters', !!drawn); } } };
  const menu = (on) => { html.classList.toggle('menuing', on); $('.menu').setAttribute('aria-expanded', on); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && html.classList.contains('menuing')) { menu(false); $('.menu').focus(); } });
  matchMedia('(max-width:760px),(max-aspect-ratio:4/5)').addEventListener('change', () => menu(false));
  const targetS = () => { let s = 0; for (let i = 1; i < secs.length; i++) s += clamp((scrollY + H - tops[i]) / (H * 0.95)); return s; };
  const workRaw = () => clamp((scrollY - tops[workI]) / Math.max(1, heights[workI] - H)) * (n - 1);
  const targetW = () => { const r = workRaw(), f = Math.floor(r); return f + smooth(0.22, 0.78, r - f); };
  const prog = () => secs.map((_, i) => clamp((scrollY + H * 0.6 - tops[i]) / Math.max(1, heights[i])));

  const leads = $('.leads'), lp = $$('path', leads), lc = $$('circle', leads); let since = 0;
  // numbers count up when their project arrives
  const count = (el) => { const v = el.dataset.v, m = /^([\d.,]+)(.*)$/.exec(v); if (!m || reduce.matches || /D$/.test(v)) return (el.textContent = v); const to = parseFloat(m[1].replace(/,/g, '')), dec = (m[1].split('.')[1] || '').length, t0 = performance.now(), my = active; const step = (now) => { const k = clamp((now - t0 - 250) / 1100), x = to * (1 - (1 - k) ** 4); el.textContent = k === 1 || my !== active ? v : x.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: m[1].includes(',') }) + m[2]; if (k < 1 && my === active) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  function lines(i) { // thin leads from each number to the edge of the 3D screen
    const a = i >= 0 && W > 1100 && Math.abs(arts[i].parentNode.getBoundingClientRect().top) < 4 ? $$('.stats dd', arts[i]) : []; leads.classList.toggle('on', a.length > 0); if (!a.length) return; const go = clamp((performance.now() - since - 450) / 900);
    a.forEach((el, k) => { const p = scene.anchor?.(i, 0.34 - k * 0.34); if (!p) return; const r = el.getBoundingClientRect(), x = r.right + 14, y = r.top + r.height * 0.55, q = smooth(0, 1, clamp(go * 1.5 - k * 0.2)), ex = p[0], ey = p[1], mx = x + (ex - x) * 0.45; lp[k].setAttribute('d', `M${x} ${y}H${mx - 14}Q${mx} ${y} ${mx + (ex - mx) * 0.2} ${y + (ey - y) * 0.3}L${ex} ${ey}`); lp[k].style.strokeDasharray = `${q * 1200} 2000`; lc[k].setAttribute('cx', ex); lc[k].setAttribute('cy', ey); lc[k].style.opacity = q > 0.95 ? 1 : 0; });
  }
  function setActive(i) {
    if (i === active) return; active = i; since = performance.now(); if (i >= 0) $$('.stats dd', arts[i]).forEach(count);
    arts.forEach((a, k) => { a.classList.toggle('on', k === i); a.classList.toggle('past', k < i); a.inert = html.classList.contains('nogl') ? false : k !== i; });
    jumps.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    if (playing >= 0 && playing !== i) stop();
  }
  function stop() {
    if (playing < 0) return; const b = $(`[data-play="${playing}"]`); b.setAttribute('aria-pressed', 'false'); b.textContent = 'Play demo';
    video.classList.remove('on'); scene?.play(playing, null); video.pause(); video.removeAttribute('src'); video.load(); playing = -1;
  }
  function play(i) {
    const p = P.projects[i]; if (playing === i) return stop(); stop();
    if (!scene) return open(i, true);
    video ||= Object.assign(document.createElement('video'), { loop: true, playsInline: true, crossOrigin: 'anonymous', className: 'live-video' }); if (!video.isConnected) { video.setAttribute('aria-hidden', 'true'); document.body.append(video); }
    video.muted = !p.demoSound; video.src = asset(p.links.demo); playing = i;
    const b = $(`[data-play="${i}"]`); b.setAttribute('aria-pressed', 'true'); b.textContent = 'Stop demo';
    video.play().catch(() => { video.muted = true; return video.play(); }).catch(() => stop());
    const v = video; v.addEventListener('playing', () => { if (playing === i) scene.play(i, v); }, { once: true });
  }
  // at rest the real video sits exactly on the 3D card: full sharpness, whatever resolution the scene runs at
  let copied = 0, wide = 0;
  function overlay() {
    if (playing < 0 || !video) return; const r = scene.flat(playing, w, vel); video.classList.toggle('on', !!r); const now = performance.now();
    // copying full frames into the scene is costly: every frame while the card moves, now and then for the reflections otherwise
    if (now - copied > (r ? 500 : 30)) { copied = now; scene.refresh(playing); }
    if (!r) return; const width = Math.round(r.r - r.l);
    if (width !== wide) { wide = width; Object.assign(video.style, { width: `${width}px`, height: `${Math.round(r.b - r.t)}px`, borderRadius: `${r.round}px` }); }
    Object.assign(video.style, { transform: `translate(${r.l}px,${r.t}px)` });
  }
  const sheet = $('#sheet');
  function open(i, auto) {
    stop(); const p = P.projects[i], l = p.links, j = (i + 1) % n, q = P.projects[j], r = scene?.rect?.(i);
    sheet.style.setProperty('--pc', p.color);
    if (r && !sheet.open) [['--ct', r.t], ['--cr', W - r.r], ['--cb', H - r.b], ['--cl', r.l]].forEach(([k, v]) => sheet.style.setProperty(k, `${Math.max(0, v)}px`));
    sheet.innerHTML = `<div class="d"><button type="button" class="x close" aria-label="Close" autofocus><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2l16 16M18 2 2 18" stroke="currentColor" stroke-width="2.4"/></svg></button>
      <header class="d-top"><h2 id="sheet-t">${esc(p.title)}</h2><div style="--k:1"><p class="d-tag">${mark(p.tagline)}</p><div class="acts">${l.live ? `<a class="btn" href="${esc(l.live)}" ${ext}>Visit the site${arrow}</a>` : ''}${l.code ? `<a class="btn alt" href="${esc(l.code)}" ${ext}>Source${arrow}</a>` : ''}</div></div></header>
      <div class="screen" style="--k:2"><img src="${esc(poster(p))}" alt="">${l.demo ? '<button type="button" class="go"><span><svg viewBox="0 0 20 22" aria-hidden="true"><path d="M1 1v20l18-10z" fill="currentColor"/></svg>Watch the demo</span></button>' : ''}</div>
      <div class="d-body" style="--k:3"><aside class="d-side"><h3>Built with</h3><ul>${p.tech.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></aside>
      <div><p class="d-lead">${esc(p.description)}</p><h3>What it does well</h3><ul class="d-high">${p.highlights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      <button type="button" class="next" data-open="${j}"><span>Next project<b>${esc(q.title)}</b></span><img src="${esc(poster(q))}" alt=""></button></div>`;
    const watch = () => { $('.screen', sheet).innerHTML = `<video controls playsinline autoplay src="${esc(asset(l.demo))}" ${p.demoSound ? '' : 'muted'}></video>`; $('.screen video', sheet).focus(); };
    $('.go', sheet)?.addEventListener('click', watch);
    if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; html.classList.add('locked'); if (auto) watch();
  }
  sheet.addEventListener('close', () => { html.classList.remove('locked'); $('video', sheet)?.pause(); });
  const go = (y) => scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' });
  document.addEventListener('click', (e) => {
    const t = e.target, b = t.closest('button,a');
    if (e.clientX || e.clientY) { mouse.tx = (e.clientX / W) * 2 - 1; mouse.ty = 1 - (e.clientY / H) * 2; } // a tap has no pointermove before it
    if (b?.classList.contains('menu')) return menu(!html.classList.contains('menuing')); if (b?.hash) menu(false);
    if (!b) { if (t === sheet) return sheet.close(); if (!t.closest('dialog,li,p,h1,h2,h3') && scene) { const r = scene.click?.(mouse); if (r >= 0) open(r); } return; }
    if (b.dataset.open) open(+b.dataset.open);
    else if (b.dataset.play) play(+b.dataset.play);
    else if (b.dataset.jump) html.classList.contains('nogl') ? arts[+b.dataset.jump].scrollIntoView() : go(tops[workI] + (+b.dataset.jump / (n - 1)) * (heights[workI] - H));
    else if (b.classList.contains('close')) sheet.close();
    else if (b.id === 'poke') scene?.poke();
    else if (b.hash && b.getAttribute('href').startsWith('#')) { const el = $(b.hash); if (el) { e.preventDefault(); history.replaceState(null, '', b.hash); go(el.getBoundingClientRect().top + scrollY); el.tabIndex = -1; el.focus({ preventScroll: true }); } }
  });
  addEventListener('pointermove', (e) => { mouse.tx = (e.clientX / W) * 2 - 1; mouse.ty = 1 - (e.clientY / H) * 2; mouse.on = e.pointerType === 'mouse' ? 1 : 0; const pk = $('.peek'); if (!pk.hidden) pk.style.translate = `${e.clientX}px ${e.clientY}px`; }, { passive: true });
  document.addEventListener('pointerleave', () => (mouse.on = 0));
  $$('[data-img]').forEach((a) => { const pk = $('.peek'); a.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; pk.src = a.dataset.img; pk.style.translate = `${e.clientX}px ${e.clientY}px`; pk.hidden = false; }); a.addEventListener('pointerleave', () => (pk.hidden = true)); });
  $('.peek').addEventListener('error', (e) => (e.target.hidden = true));
  $$('[data-g]').forEach((g) => { const f = (v) => () => scene?.group?.(v); g.addEventListener('pointerenter', f(+g.dataset.g)); g.addEventListener('focus', f(+g.dataset.g)); g.addEventListener('pointerleave', f(-1)); g.addEventListener('blur', f(-1)); });
  // team photos lean towards the pointer
  $$('.shot').forEach((s) => { const box = s.parentNode, lean = (x, y) => { s.style.setProperty('--ry', `${x * 9}deg`); s.style.setProperty('--rx', `${y * -7}deg`); };
    box.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || reduce.matches) return; const r = box.getBoundingClientRect(); lean((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); });
    box.addEventListener('pointerleave', () => lean(0, 0)); });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('section:not(.contact) .rv').forEach((x) => io.observe(x));
  // the contact text waits until the ring has formed around it
  const outro = $('.contact');
  new IntersectionObserver(([e], ob) => { if (e.intersectionRatio >= 0.72) { $$('.rv', outro).forEach((x) => x.classList.add('in')); ob.disconnect(); } }, { threshold: [0.72, 0.9] }).observe(outro);

  const tone = (s) => { const el = secs[Math.round(clamp(s, 0, secs.length - 1))]; html.dataset.tone = el.dataset.tone || ''; html.dataset.at = el.id; };
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), raw = now - last; last = now;
    if (sheet.open) return;
    const still = reduce.matches, sT = targetS(), wT = targetW();
    S = still ? Math.round(sT) : damp(S, sT, 5, dt); w = still ? Math.round(wT) : damp(w, wT, 5.5, dt);
    vel = damp(vel, clamp((scrollY - y0) / (H * dt * 4), -1, 1), 7, dt); y0 = scrollY;
    mouse.x = damp(mouse.x, mouse.tx, 6, dt); mouse.y = damp(mouse.y, mouse.ty, 6, dt);
    const inWork = scrollY + H * 0.45 > tops[workI] && scrollY + H * 0.55 < tops[workI] + heights[workI];
    setActive(inWork ? Math.round(wT) : -1); $('.stage').classList.toggle('live', inWork); tone(sT);
    scene.update({ t: still ? 0 : now / 1000, dt, S, w, vel: still ? 0 : vel, mouse, prog: prog(), still, tone: html.dataset.tone, playing, hp: clamp(scrollY / Math.max(1, heights[0] - H)), contact: (tops[secs.length - 1] - scrollY) / H, off: secs.map((_, i) => { const y = tops[i] - scrollY, end = i === workI ? Math.max(0, heights[i] - innerHeight) : 0; return (y > 0 ? y : Math.min(0, y + end)) / H; }) }); overlay(); html.classList.toggle('scrolled', scrollY > 40); lines(active);
    html.style.setProperty('--hp', clamp(scrollY / Math.max(1, heights[0] - H)).toFixed(3)); html.style.setProperty('--sp', clamp(sT / (secs.length - 1) + (Math.floor(sT) === workI ? (wT / Math.max(1, n - 1)) * 0 : 0)).toFixed(3));
    html.classList.toggle('clear', scrollY < (heights[0] - H) * 0.3 || (scrollY > tops[workI] - 10 && scrollY < tops[workI] + heights[workI] - H + 10) || tops[secs.length - 1] - scrollY < H * 0.06);
    const hit = scene.hover ? scene.hover(mouse) : -1; document.body.style.cursor = hit >= 0 ? 'pointer' : '';
    // Drop resolution on machines that cannot keep up
    slow = raw > 19.5 && raw < 200 ? slow + 1 : Math.max(0, slow - 0.4); if (slow > 40 && dpr > 1) { dpr = Math.max(1, dpr - 0.2); slow = 0; scene.resize(W, H, dpr); }
  }
  const nogl = (e) => { console.warn('3D unavailable, showing the plain page', e); cancelAnimationFrame(raf); scene = null; html.classList.remove('letters'); html.classList.add('nogl', 'ready'); arts.forEach((a) => { a.inert = false; a.classList.add('on'); }); layout(); };
  try {
    layout(); const bar = $('.loader'); let done = 0, seen = false; try { seen = !!sessionStorage.seen; sessionStorage.seen = 1; } catch {}
    const hold = new Promise((r) => setTimeout(r, reduce.matches ? 0 : seen ? 900 : 2100));
    scene = makeScene(canvas, () => bar.style.setProperty('--p', ++done / n));
    layout(); await Promise.race([Promise.all([scene.ready, document.fonts.ready]), new Promise((r) => setTimeout(r, 8000))]); await hold;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); nogl('context lost'); });
    layout(); S = targetS(); w = targetW(); last = performance.now(); scene.begin?.(S < 0.5 && !reduce.matches);
    raf = requestAnimationFrame(frame); html.classList.add('ready');
  } catch (e) { nogl(e); }
  addEventListener('resize', layout); new ResizeObserver(layout).observe(document.body);
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && scene) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  if (location.hash) requestAnimationFrame(() => $(location.hash)?.scrollIntoView());
}
