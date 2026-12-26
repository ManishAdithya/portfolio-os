/* Builds the page from content.js, and ties scrolling, menus, demos and Porunga to the storm scene. */
import { WIDE, TALL, PHONE } from './stops.js';
import { makeGuide } from './guide.js';
import { soundSwitch } from './sound.js';
import { makeClaw } from './claw.js';
const P = window.PORTFOLIO, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), stars = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, flowQ = matchMedia('(max-width:820px),(max-aspect-ratio:1/1),(max-height:520px)'), phoneQ = matchMedia('(max-width:600px) and (max-aspect-ratio:4/5)'), X = P.experience?.[0], posts = P.blog?.posts || [], out = 'target="_blank" rel="noopener"';
const rise = (html) => html.split(/(<em>.*?<\/em>|\s+)/).filter((w) => w?.trim()).map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
const date = (d) => new Date(`${d}T12:00`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }), groups = [...new Set(P.skills.map((s) => s.group))];
const name = P.name.split(' ').slice(0, 2).join(' ');

/* pages */
const sec = (id, stop, body, cls = '') => `<section class="stop ${cls}" id="${id}" data-stop="${stop}"><i class="snap"></i><i class="snap end"></i><div class="pin">${body}</div></section>`;
$('#top').innerHTML = `<a class="logo" href="#home"><i aria-hidden="true"></i>5H3NR0N</a><button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav" aria-label="Main"><a href="#work">Work</a><a href="#about">About</a>${posts.length ? '<a href="#writing">Writing</a>' : ''}${P.resume ? `<a href="${P.resume}" ${out}>Résumé</a>` : ''}<a class="only" href="#porunga">Ask Porunga</a><a href="#contact">Contact</a></nav><button id="sound" type="button" aria-label="Storm sound"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="wave" d="M15.2 9.2a4 4 0 0 1 0 5.6M17.8 6.6a7.6 7.6 0 0 1 0 10.8"/><path class="mute" d="m16 9.5 5 5m0-5-5 5"/></svg><span class="s-on">Sound on</span><span class="s-off">Sound off</span></button>`; const sound = soundSwitch($('#sound'));
$('#main').innerHTML = [
  sec('home', 'home', `<div class="big" aria-hidden="true">5H3NR0N</div><div class="id up"><h1>${esc(name)}</h1><p>AI/ML and Software Development</p></div><div class="go up"><button class="btn" type="button" data-do="wake">Summon Shenron</button><button class="btn o" type="button" data-do="porunga">Ask Porunga</button></div>`),
  sec('about', 'about', `<div class="text"><h2>${rise(stars('One thread through all of it: *Curiosity*'))}</h2><p class="lead up">I build machine learning systems and the software around them: computer vision that runs on an ordinary laptop, language tools that understand Telugu the way people really type it, and full-stack apps a whole class uses.</p><p class="up">${esc(P.about[P.about.length - 1])}</p><dl class="up">${P.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>`, 'panel'),
  `<div class="gate" id="gate" data-stop="work"><h2>${['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][P.projects.length] || P.projects.length} projects</h2></div>`,
  ...P.projects.map((p, i) => sec(i ? p.id : 'work', `p${i}`, `<button class="cover" type="button" data-do="demo" data-v="${p.id}" aria-label="Play the ${esc(p.title)} demo"><img src="assets/${p.id}-cover.webp" alt="" loading="lazy" width="1920" height="1080"><span class="play">Play demo</span></button><div class="t"><h2>${rise(esc(p.title))}</h2><p class="lead up">${stars(p.tagline)}</p><div class="row up"><button class="btn" type="button" data-do="demo" data-v="${p.id}">Play demo</button><button class="btn o" type="button" data-do="details" data-v="${p.id}">Details</button></div></div><dl class="facts up">${p.stats.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`, `project ${i % 2 ? 'flip' : ''}`)),
  sec('toolkit', 'toolkit', `<div class="text"><h2>${rise('What I work with')}</h2><div class="kit">${groups.map((g) => `<div class="up"><h3>${esc(g)}</h3><ul>${P.skills.filter((s) => s.group === g).map((s) => `<li>${esc(s.name)}</li>`).join('')}</ul></div>`).join('')}</div></div>`, 'panel'),
  ...(X ? [sec('bi0s', 'bi0s', `<div class="text"><h2>${rise(stars(X.heading))}</h2><p class="lead up">${esc(X.role)}<br>${esc(X.when)}, ${esc(X.where)}</p><p class="num up"><b>${esc(X.number)}</b> ${esc(X.meaning)}</p><dl class="did up">${X.did.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>`, 'panel'),
    sec('nullcon', 'photos', `<h2>${rise(esc(X.photosTitle))}</h2><div class="photos">${X.photos.map(([src, r, alt], i) => `<figure class="up" style="--r:${r};--i:${i}"><img src="${src}" alt="${esc(alt)}" loading="lazy"></figure>`).join('')}</div>`, 'panel')] : []),
  ...(posts.length ? [sec('writing', 'writing', `<div class="text"><h2>${rise(stars('Taking apps apart, *In Writing*'))}</h2><ol class="posts">${posts.map((b) => `<li class="up"><a href="${b.url}" ${out}><img src="${b.image}" alt="" loading="lazy" referrerpolicy="no-referrer"><span><b>${esc(b.title)}</b><small>${esc(b.kind)} · ${date(b.date)} · ${b.minutes}&nbsp;min</small></span></a></li>`).join('')}</ol><p class="up"><a class="btn o" href="${P.blog.url}" ${out}>All posts on Medium</a></p></div>`, 'panel')] : []),
  sec('porunga', 'porunga', `<div class="say"><h2>${rise('I’m Porunga.')}</h2><p class="lead up">Ask me about Manish’s projects, or tell me where to take you.</p><div class="log up" role="log" aria-live="polite" aria-label="Conversation with Porunga" tabindex="0"></div><div class="chips up"></div><form class="ask up"><label class="sr" for="q">Ask Porunga</label><input id="q" name="q" autocomplete="off" maxlength="160" placeholder="Ask Porunga anything" enterkeyhint="send"><button class="btn" type="submit">Send</button></form></div>`),
  sec('contact', 'contact', `<div class="text"><h2>${rise("Let's Build Something")}</h2><p class="lead up">Open to AI/ML and SDE internships and collaborations.</p><p class="row up"><a class="btn" href="mailto:${P.email}">${esc(P.email)}</a>${P.resume ? `<a class="btn o" href="${P.resume}" ${out}>Résumé</a>` : ''}</p></div><footer class="up"><span>${P.socials.map((s) => `<a href="${s.url}" ${out}>${esc(s.label)}</a>`).join('')}</span><p>Designed &amp; built by <b>${esc(name)}</b> ·&nbsp;©&nbsp;2026</p></footer>`)
].join('');
const secs = $$('.stop'), ids = secs.map((s) => s.id), work0 = ids.indexOf('work'), label = (i) => { const p = P.projects[i - work0]; return i >= work0 && p ? p.title : { home: 'Top', about: 'About', toolkit: 'Toolkit', bi0s: 'Team bi0s', nullcon: 'Nullcon', writing: 'Writing', porunga: 'Porunga', contact: 'Contact' }[ids[i]]; };
$('#rail').innerHTML = ids.map((id, i) => `<a href="#${id}"><span>${esc(label(i))}</span></a>`).join('');

/* where we are */
/* phone: held upright, one swipe per scene. flow: tablets, phones on their side and anything without the 3D, a page that scrolls */
let phone = phoneQ.matches, flow = flowQ.matches && !phone, tall = innerWidth / innerHeight < 1.05, S = null, cur = -1, key = null, part = 0, covered = false, lost = false, hot = false, running = false; const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
const stopsFor = () => { const K = phone ? PHONE : tall ? TALL : WIDE; if (flow) return ['home', 'work', 'porunga', 'contact'].map((n) => ({ name: n, ...(K[n] || K.workA) })); return ids.map((id, i) => { const n = secs[i].dataset.stop; return /^p\d/.test(n) ? { name: 'work', project: +n.slice(1), side: +n.slice(1) % 2 ? -1 : 1, ...(+n.slice(1) % 2 ? K.workB : K.workA) } : { name: n, ...K[n] }; }); };
let stops = stopsFor();
const lay = () => { root.classList.toggle('flow', flow); root.classList.toggle('phone', phone); };
const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;visibility:hidden;width:0;height:100svh'; document.body.append(probe);
let tops = [], ends = [], slots = [], vs = innerHeight; const pins = secs.map((s) => $('.pin', s)), measure = () => { if (phone) { vs = probe.offsetHeight || innerHeight; ends = pins.map((p) => { const o = Math.max(0, p.offsetHeight - vs); p.style.setProperty('--over', `${-o}px`); p.parentElement.classList.toggle('long', o > 6); return o; }); slots = secs.map((s) => { const c = $('.cover', s); return c && { x: c.offsetLeft + c.offsetWidth / 2, y: c.offsetTop + c.offsetHeight / 2, w: c.offsetWidth }; }); } tops = secs.map((s) => s.offsetTop); }, dwell = () => 0.78 * innerHeight;
function where(cut) {
  const y = scrollY, h = innerHeight; let i = 0; tops.forEach((t, k) => { if (y >= t - h * (phone ? 0.42 : flow ? 0.5 : 0.16)) i = k; }); if (y + h >= root.scrollHeight - 4) i = secs.length - 1;
  if (i !== cur) { cur = i; secs.forEach((s, k) => s.classList.toggle('on', flow ? s.classList.contains('on') || k === i : k === i)); $$('#rail a').forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); const here = i >= work0 && i < work0 + P.projects.length ? 'work' : ids[i] === 'toolkit' || ids[i] === 'nullcon' ? '' : ids[i]; $$('#nav a').forEach((a) => (a.hash === `#${here}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); root.dataset.at = secs[i].dataset.stop.replace(/^p\d/, 'work'); hot = false; }
  if (phone) { // the words follow the finger a little, and he leans into the next scene
    for (let k = Math.max(0, i - 1); k <= Math.min(secs.length - 1, i + 1); k++) { const a = y - tops[k], d = a < 0 ? a : Math.max(0, a - ends[k]); pins[k].style.setProperty('--d', Math.max(-1, Math.min(1, d / vs)).toFixed(3)); }
    part = Math.min(1, Math.max(0, (y - tops[i] - ends[i]) / vs)); S?.slot(slots[i]);
  } else part = flow ? 0 : Math.min(1, Math.max(0, (y - tops[i]) / dwell()));
  if (flow) { // on phones the storm shows through between the panels
    let best = null, most = 0; for (const e of windows) { const r = e.getBoundingClientRect(), v = Math.min(h, r.bottom) - Math.max(0, r.top); if (v > most) { most = v; best = e; } } covered = most < 8; if (best && !covered) { const k = stops.findIndex((s) => s.name === best.dataset.stop); if (k !== key) { key = k; S?.go(k, { cut }); } }
  } else { covered = false; if (key !== i) { key = i; S?.go(i, { cut }); } }
}
const windows = [$('#home'), $('#gate'), $('#porunga'), $('#contact')];
const seen = new IntersectionObserver((l) => l.forEach((e) => e.isIntersecting && flow && e.target.classList.add('on')), { rootMargin: '0px 0px -12%' }); secs.forEach((s) => seen.observe(s));

/* getting around: near sections fly, far ones cut on a lightning strike */
function goTo(id, { focus = true, push = true } = {}) {
  const i = ids.indexOf(id); if (i < 0) return; const e = flow && id === 'work' ? $('#gate') : secs[i], y = flow ? e.getBoundingClientRect().top + scrollY - (id === 'home' || id === 'work' || id === 'porunga' || id === 'contact' ? 0 : 56)  : tops[i] + (i && !phone ? 2 : 0), far = flow ? Math.abs(y - scrollY) > innerHeight * 2.5 : Math.abs(i - cur) > 2; closeMenu();
  if (far) S?.flash(1); scrollTo({ top: y, behavior: S && flow && !far && !still ? 'smooth' : 'instant' }); if (!flow || far) where(far); if (push && location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
  if (focus) { secs[i].tabIndex = -1; secs[i].focus({ preventScroll: true }); }
}
addEventListener('popstate', () => goTo(location.hash.slice(1) || 'home', { push: false }));
const nav = $('#nav'), menu = $('.menu'), closeMenu = () => { menu.setAttribute('aria-expanded', 'false'); root.classList.remove('open'); };
menu.onclick = () => { const o = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', o); root.classList.toggle('open', o); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('open')) { closeMenu(); menu.focus(); } if (flow || e.target.closest('input,dialog,.log') || e.ctrlKey || e.metaKey || e.altKey) return; const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] || (e.key === ' ' && !e.target.closest('button,a') ? (e.shiftKey ? -1 : 1) : 0); if (d && ids[cur + d]) { e.preventDefault(); goTo(ids[cur + d], { focus: false, push: false }); } });
document.addEventListener('focusin', (e) => { const s = e.target.closest?.('.stop'); if (!flow && s && s !== secs[cur]) goTo(s.id, { focus: false, push: false }); });

/* demos and details */
const project = (id) => P.projects.find((p) => p.id === id), film = $('#film'), sheet = $('#sheet');
function play(id) {
  const p = project(id); if (!p) return; const small = flow || innerWidth < 900, m = p.links.demo.replace('-demo.mp4', small ? '-demo-m.mp4' : '-demo.mp4');
  film.innerHTML = `<div class="bar"><h2>${esc(p.title)}</h2><button class="btn o" type="button" data-do="close">Close</button></div><video src="${m}" poster="assets/${p.id}-cover.webp" controls playsinline loop ${p.demoSound ? '' : 'muted'}></video><p class="err" hidden>The demo could not be played here. <a href="${m}" ${out}>Open the video file</a></p>`; const v = $('video', film); if (!p.demoSound) v.muted = true; v.onerror = () => { $('.err', film).hidden = false; }; if (!film.open) film.showModal(); sound.hush(true); v.play().catch(() => {}); S?.flash(0.6);
}
film.addEventListener('close', () => { film.innerHTML = ''; sound.hush(false); });
function details(id) {
  const p = project(id); if (!p) return;
  sheet.innerHTML = `<div class="bar"><h2 id="sheet-t">${esc(p.title)}</h2><button class="btn o" type="button" data-do="close">Close</button></div><p class="lead">${stars(p.tagline)}</p><button class="shot" type="button" data-do="demo" data-v="${p.id}" aria-label="Play the ${esc(p.title)} demo"><img src="assets/${p.id}-cover.webp" alt=""><span class="play">Play demo</span></button><p>${esc(p.description)}</p><dl class="facts">${p.stats.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><h3>What stands out</h3><ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul><h3>Built with</h3><p>${p.tech.map(esc).join(', ')}</p><p class="row">${p.links.live ? `<a class="btn" href="${p.links.live}" ${out}>Visit ${esc(p.title)}</a>` : ''}<a class="btn o" href="${p.links.code}" ${out}>View the code</a></p>`;
  if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
}
for (const d of [film, sheet]) d.addEventListener('click', (e) => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });

/* Porunga */
const guide = makeGuide(P, { email: P.email, resume: P.resume }), log = $('.log'), chips = $('.chips'); let turn = 0;
const act = ([k, v]) => ({ go: () => goTo(v), project: () => goTo(v === P.projects[0].id ? 'work' : v), demo: () => play(v), details: () => details(v), link: () => (v.startsWith('mailto:') ? (location.href = v) : open(v, '_blank', 'noopener')), ask: () => say(v) })[k]?.();
const offer = (list) => { chips.innerHTML = ''; list.forEach(([t, a]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => act(a); chips.append(b); }); };
const line = (c, t) => { const d = document.createElement('div'); d.className = c; d.textContent = t; log.append(d); log.scrollTop = log.scrollHeight; return d; };
async function say(text) {
  const me = ++turn; line('q', text); const r = guide.ask(text), d = line('a', still ? r.say : ''); offer([]); if (!still) { S?.mood('think'); d.classList.add('dots'); await new Promise((f) => setTimeout(f, 950)); d.classList.remove('dots'); if (me !== turn) { d.textContent = r.say; return; } } offer(r.acts); S?.talk(true); if (!still) { d.setAttribute('aria-hidden', 'true'); const words = r.say.split(' '); for (let i = 0; i < words.length && me === turn; i++) { d.textContent += (i ? ' ' : '') + words[i]; log.scrollTop = log.scrollHeight; await new Promise((f) => setTimeout(f, 34)); } d.textContent = r.say; d.removeAttribute('aria-hidden'); log.scrollTop = log.scrollHeight; }
  if (me === turn) { S?.talk(false); if (r.act) setTimeout(() => me === turn && act(r.act), still ? 0 : 500); }
}
line('a', 'What do you wish to know? I answer from what is on this site, and I can fly you to any part of it.'); offer(guide.starters.map((t) => [t, ['ask', t]]));
let typing = 0; $('#q').oninput = () => { S?.mood('type'); S?.key(); clearTimeout(typing); typing = setTimeout(() => S?.mood(null), 2600); };
$('#q').onfocus = () => root.classList.add('typing'); $('#q').onblur = () => { root.classList.remove('typing'); dispatchEvent(new Event('resize')); };
$('.ask').onsubmit = (e) => { e.preventDefault(); const i = $('#q'), t = i.value.trim(); clearTimeout(typing); if (t) { i.value = ''; say(t); } };
const callPorunga = () => { goTo('porunga', { focus: false }); if (!flow && !phone) $('#q').focus({ preventScroll: true }); };
$('#bot').onclick = callPorunga;

/* one place for every button */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); goTo(a.hash.slice(1)); return; }
  const b = e.target.closest('[data-do]'); if (!b) return; const v = b.dataset.v;
  ({ wake: () => { if (S?.rouse(() => { root.classList.remove('intro'); })) root.classList.add('intro'); }, porunga: callPorunga, demo: () => play(v), details: () => details(v), close: () => b.closest('dialog').close() })[b.dataset.do]?.();
});
addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('a,button,input,dialog,.text,.say,.t,figure,.facts')) S?.strikeAt(e.clientX, e.clientY); });
addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mouse.tx = (e.clientX / innerWidth - 0.5) * 2; mouse.ty = -(e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
$$('.cover').forEach((c) => { c.onpointerenter = c.onfocus = () => (hot = true); c.onpointerleave = c.onblur = () => (hot = false); });
$$('.photos figure').forEach((f) => { if (still) return; f.onpointermove = (e) => { if (e.pointerType !== 'mouse') return; const r = f.getBoundingClientRect(); f.style.setProperty('--x', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); f.style.setProperty('--y', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); }; f.onpointerleave = () => { f.style.removeProperty('--x'); f.style.removeProperty('--y'); }; });

/* the loop */
const canvas = $('#sky'), bot = $('#bot'); let opened = false, dpr = 1, top = 1, floor = 0.8, held = 0, calm = 0, vw = 0, vh = 0, last = 0, slow = 0, frames = 0, sum = 0, drawnFor = null, raised = -1e5, wait = 0;
const crisp = () => Math.max(dpr, Math.min(devicePixelRatio || 1, phone ? 2.5 : 2)); // the project pictures are drawn at this, even when the storm gets softer
const size = (force) => { const w = innerWidth, h = flow || phone ? Math.max(innerHeight, canvas.clientHeight || 0) : innerHeight; if (!force && w === vw && h === vh) return; vw = w; vh = h; S?.resize(w, h, dpr, crisp()); drawnFor = null; if (opened) S?.draw(); /* or one empty frame flashes by */ };
const place = (e, r) => { e.style.cssText = `left:${r.l}px;top:${r.t}px;width:${r.r - r.l}px;height:${r.b - r.t}px`; };
function frame(now) {
  requestAnimationFrame(frame); const ms = now - last; last = now; if (!S || lost || window.storm?.manual || document.hidden || film.open || (flow && covered)) return; const dt = Math.min(0.05, ms / 1000);
  if (still) { if (drawnFor === key) return; drawnFor = key; }
  mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-4 * dt)); mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-4 * dt)); S.update({ t: now / 1000, dt, mouse, part, hot, near: !flow && bot.matches(':hover') });
  if (!flow) { const c = !phone && $('.cover', secs[cur]); if (c) { const r = S.boardRect(); if (r) { const o = c.parentElement.getBoundingClientRect(); place(c, { l: r.l - o.left, r: r.r - o.left, t: r.t - o.top, b: r.b - o.top }); } c.style.visibility = r ? '' : 'hidden'; } if (secs[cur].id !== 'porunga') place(bot, S.botRect()); }
  // a slow computer gets a slightly softer picture, never below 0.8, and full sharpness comes back once it keeps up. If that was too much, it waits a minute before trying again
  if (!still && ms < 200 && !root.classList.contains('intro')) { sum += ms; if (++frames === 50) { const a = sum / 50; frames = sum = 0; if (held && a > held * 0.92) { /* softer did not make it faster, as on a phone saving its battery: give the sharpness back for good */ dpr = floor = top; held = slow = 0; size(true); } else if (a > (phone ? 24 : 21)) { held = calm = 0; if (++slow > 2 && dpr > floor) { if (now - raised < 8000) wait = now + 60000; if (phone && dpr === top) held = a; dpr = Math.max(floor, dpr * 0.84); slow = 0; size(true); } } else { held = slow = 0; if (a < 18 && dpr < top && now > wait) { if (++calm > 3) { calm = 0; raised = now; dpr = Math.min(top, dpr / 0.84); size(true); } } else calm = 0; } } }
}
let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (phone && document.activeElement?.id === 'q') return; /* only the keyboard */ const p = phoneQ.matches && !root.classList.contains('flat'), f = flowQ.matches && !p, t = innerWidth / innerHeight < 1.05, at = ids[cur]; if (f !== flow || t !== tall || p !== phone) { flow = f; tall = t; phone = p; S?.slot(null); lay(); measure(); stops = stopsFor(); S?.route(stops, { flow, tall }); key = null; cur = -1; $('.cover[style]')?.removeAttribute('style'); $$('.cover').forEach((c) => c.removeAttribute('style')); bot.removeAttribute('style'); goTo(at, { focus: false, push: false }); } measure(); size(); where(); }, 80); });
addEventListener('scroll', () => where(), { passive: true });
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; plain(); });

/* without the 3D: a plain page */
const plain = () => { root.classList.add('flat'); if (phone) { phone = false; flow = true; lay(); measure(); key = null; where(); } };

/* opening */
lay(); measure(); if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; new ResizeObserver(() => { measure(); }).observe($('#main'));
const land = () => { const id = location.hash.slice(1); if (ids.includes(id)) goTo(id, { focus: false, push: false }); }; // a link to a section opens there, with everyone already in place
const openUp = () => { if (opened) return; opened = true; if (!S) land(); where(true); root.classList.remove('loading'); root.classList.add('ready'); setTimeout(() => $('#load')?.remove(), 900); };
// the four claw marks on the way in: they follow the seven steps of the loading, and never land two at a time
const claw = makeClaw($('#load'), still); let due = 0, shown = 0, busy = 0, allCut; const marked = new Promise((r) => (allCut = r)), slash = () => { if (shown >= Math.ceil(due * 4 / 7)) return void (busy = 0); claw.cut(); if (++shown === 4) return setTimeout(allCut, 520); busy = setTimeout(slash, 300); }, step = () => { due++; if (!busy) slash(); };
step();
const giveUp = setTimeout(() => { plain(); openUp(); }, 15000);
try {
  await Promise.race([Promise.all([document.fonts.load('400 40px "Zen Dots"', '5H3NR0N'), document.fonts.load('500 16px Sora')]), new Promise((r) => setTimeout(r, 3500))]);
  step(); const { makeScene } = await import('./scene.js'); step(); const small = phone ? (navigator.deviceMemory || 8) < 4 || (navigator.hardwareConcurrency || 8) < 6 : flow || matchMedia('(pointer:coarse)').matches; /* a phone gets the same dragon as a laptop, unless it is a weak one */ dpr = Math.min(devicePixelRatio || 1, phone ? (small ? 1.8 : 2.2) : small ? 1.6 : 1.5); top = dpr; if (phone) floor = small ? 1.2 : 1.6;
  const heard = sound.prepare(); const scene = await makeScene(canvas, { small, phone, stops, flow, tall, covers: P.projects.map((p) => `assets/${p.id}-cover.webp`), still, onStrike: sound.strike, onVoice: sound.voice, onStep: step }); step(); scene.resize(innerWidth, innerHeight, dpr, crisp()); await scene.warm(); step(); await heard; step(); clearTimeout(giveUp); measure(); land(); S = scene; root.classList.remove('flat'); size(true);
  key = null; cur = -1; where(true); S.update({ t: performance.now() / 1000, dt: 0.016, mouse, part, hot }); const film = !still && root.dataset.at === 'home' && !location.hash.slice(1).match(/^(?!home$)./);
  let free; const quiet = new Promise((r) => (free = r)); if (!flow) S.pictures(Math.max(0, stops[cur]?.project ?? 0), quiet); if (!film) free();
  // he is already there, alive, behind the claw marks
  const done = () => { setTimeout(free, 1500); root.classList.remove('intro'); ['wheel', 'keydown', 'pointerdown', 'touchmove'].forEach((e) => removeEventListener(e, skip)); }, skip = (e) => { if (!e.target.closest?.('#sound') && !(sound.blocked() && e.type !== 'wheel' && e.type !== 'touchmove')) S.skip(); };
  if (film) { S.prowl(done); last = performance.now(); requestAnimationFrame(frame); requestAnimationFrame(() => requestAnimationFrame(claw.live)); }
  // sound from the first drop of rain. Browsers keep a page silent until it is clicked, so where that is so, the way in is a click
  const soon = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]); await soon(sound.begin(), 250);
  if (!still) await marked; const way = $('#load');
  if (film && sound.blocked()) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Enter the storm'; way.append(b); way.classList.add('wait'); b.focus({ preventScroll: true }); await soon(new Promise((r) => { way.onclick = () => { sound.begin().then(r); setTimeout(r, 600); }; }), 10000); way.onclick = null; }
  // the marks tear open while the camera goes in to his eye. It closes, the last of the dark leaves the screen, and it opens
  if (film) { root.classList.add('intro'); way.classList.remove('wait'); claw.tear().then(openUp); S.enter(); sound.strike(0, 1, 1.3); sound.voice('growl'); setTimeout(() => ['wheel', 'keydown', 'pointerdown', 'touchmove'].forEach((e) => addEventListener(e, skip, { passive: true })), 400); }
  else setTimeout(() => { openUp(); drawnFor = null; last = performance.now(); requestAnimationFrame(frame); }, still ? 0 : 260);
  window.storm = { S, info: () => ({ dpr, cur, key, covered }) };
} catch (e) { console.warn('The storm scene could not start:', e); clearTimeout(giveUp); plain(); openUp(); }
