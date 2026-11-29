/* ============================================================
   5H3NR0N verse
   Scroll-driven scenes: every .scene has a sticky .stage, and each frame we
   turn the scroll position into a 0..1 progress per scene and animate from it.
   Canvases: nebula (painted once), dust (warp streaks while scrolling),
   logo (the logotype you fly through) and wipe (glyph tiles between scenes).
   All text comes from content.js.
   ============================================================ */
(() => {
  "use strict";
  const P = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BG = "#05060b", INK = "#eceaf6", WIPE = "#0b0a17";

  let W = innerWidth, H = innerHeight, DPR = Math.min(devicePixelRatio || 1, 2);
  let sy = 0;                      // smoothed scroll, for animation
  let ready = false;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);

  /* ---------- text scramble ---------- */
  const GL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_#*";
  function scramble(el, text, dur = 650) {
    if (!el) return;
    if (REDUCE) { el.textContent = text; return; }
    cancelAnimationFrame(el._sc);
    const t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / dur), n = Math.floor(t * text.length);
      let s = text.slice(0, n);
      for (let i = n; i < text.length; i++) s += text[i] === " " ? " " : GL[(Math.random() * GL.length) | 0];
      el.textContent = s;
      if (t < 1) el._sc = requestAnimationFrame(step);
    };
    el._sc = requestAnimationFrame(step);
  }

  /* ============================================================
     Content
     ============================================================ */
  // 02 signal: the statement lights up word by word
  const statement = "I am Manish Adithya. Applied machine learning and software development.";
  const words = statement.split(" ");
  $("#signal-h").innerHTML = words.map((w, i) => `<span class="w${i >= 4 ? " hl" : ""}">${esc(w)}</span>`).join("");
  const wordEls = [...document.querySelectorAll("#signal-h .w")];
  $("#sig-lede").textContent = "Final year Computer Science student at Amrita Vishwa Vidyapeetham. I build machine learning systems for real problems and am also into security.";

  // 03 about
  $("#about-text").innerHTML = P.about.map((t) => `<p>${esc(t)}</p>`).join("");
  const aboutPs = [...document.querySelectorAll("#about-text p")];
  $("#facts").innerHTML = P.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd data-v="${esc(v)}">${esc(v)}</dd></div>`).join("");

  // 04 work: card fan + info panel
  const projects = [...P.projects.filter((p) => p.id !== "bvi-navigation"), ...P.projects.filter((p) => p.id === "bvi-navigation")];
  const posterOf = (p) => (p.links?.demo ? p.links.demo.replace(/-demo\.gif$/, "-poster.jpg") : p.image || "");
  $("#work-count").textContent = `04 // SELECTED WORK · ${pad(projects.length)} PROJECTS`;
  $("#fan").innerHTML = projects.map((p, i) => {
    const media = posterOf(p);
    return `<div class="card" data-i="${i}" role="button" tabindex="0" aria-label="${esc(p.title)}">
      ${media ? `<img data-src="${esc(media)}" alt="${esc(p.title)} preview" />` : `<div class="ph">${esc(p.title)}</div>`}
      <span class="num">${pad(i + 1)} / ${pad(projects.length)}</span></div>`;
  }).join("");
  const cards = [...document.querySelectorAll(".card")];
  let activeCard = -1;
  function renderInfo(i) {
    const p = projects[i], L = p.links || {};
    const links = [
      L.demo && `<button type="button" class="demo-btn" data-i="${i}" aria-pressed="false">&#9654; PLAY DEMO</button>`,
      L.live && `<a href="${esc(L.live)}" target="_blank" rel="noopener">VISIT &#8599;</a>`,
      L.code && `<a href="${esc(L.code)}" target="_blank" rel="noopener">SOURCE &#8599;</a>`
    ].filter(Boolean).join("");
    $("#work-info").innerHTML = `
      <div class="swap"><p class="mono tag">${pad(i + 1)} / ${pad(projects.length)}</p><h3>${esc(p.title)}</h3><p class="tl">${esc(p.tagline)}</p></div>
      <div class="swap"><div class="chips">${(p.tech || []).slice(0, 8).map((t) => `<span>${esc(t)}</span>`).join("")}</div><div class="links">${links}</div></div>`;
  }

  // Demo playback: cards show the first frame of their demo. PLAY DEMO swaps in the
  // GIF; a fresh object URL each time restarts it from the first frame without
  // downloading it again. Turning the fan or pressing STOP returns to the still.
  const blobs = {};
  let playURL = "", playingCard = -1, playToken = 0;
  const getBlob = (i) => {
    const d = projects[i]?.links?.demo; if (!d) return null;
    return (blobs[i] ||= fetch(d).then((r) => (r.ok ? r.blob() : null)).catch(() => null));
  };
  const demoBtn = () => $("#work-info .demo-btn");
  function setDemoLabel(state) {
    const b = demoBtn(); if (!b) return;
    b.innerHTML = state === "playing" ? "&#9632; STOP DEMO" : state === "loading" ? "LOADING&hellip;" : "&#9654; PLAY DEMO";
    b.setAttribute("aria-pressed", state === "playing");
  }
  function stopPlaying() {
    playToken++;
    if (playingCard >= 0) {
      const img = cards[playingCard].querySelector("img");
      if (img) img.src = posterOf(projects[playingCard]);
      playingCard = -1;
    }
    if (playURL) { URL.revokeObjectURL(playURL); playURL = ""; }
    setDemoLabel("idle");
  }
  async function playDemo(i) {
    stopPlaying();
    const token = playToken;
    setDemoLabel("loading");
    const b = await getBlob(i);
    if (token !== playToken || activeCard !== i) return;
    const img = cards[i].querySelector("img"); if (!img) return;
    img.removeAttribute("data-src");
    playURL = b ? URL.createObjectURL(b) : "";
    img.src = playURL || projects[i].links.demo;
    playingCard = i;
    setDemoLabel("playing");
  }
  $("#work-info").addEventListener("click", (e) => {
    const b = e.target.closest(".demo-btn"); if (!b) return;
    const i = +b.dataset.i;
    if (playingCard === i) stopPlaying(); else playDemo(i);
  });

  // 05 toolkit: group index on the left, the selected group's skills on the right
  const groups = [];
  P.skills.forEach((x) => { let g = groups.find((y) => y.name === x.group); if (!g) groups.push(g = { name: x.group, items: [] }); g.items.push(x); });
  $("#tk-groups").innerHTML = groups.map((g, i) => `<li><button type="button" data-g="${i}"><span class="n">${pad(i + 1)}</span><span class="t">${esc(g.name)}</span><span class="c">${pad(g.items.length)}</span></button></li>`).join("");
  const tkLis = [...document.querySelectorAll("#tk-groups li")];
  // phones: every group listed at once (no switching while you scroll)
  $("#tk-all").innerHTML = groups.map((g, i) => `<div class="tk-grp"><p class="mono tag">${pad(i + 1)} // ${esc(g.name)}</p><div class="pills">${g.items.map((x) => `<span>${esc(x.name)}<b>${x.level}</b></span>`).join("")}</div></div>`).join("");
  let tkCur = -1;
  function renderGroup(i) {
    const g = groups[i];
    tkLis.forEach((li, k) => li.classList.toggle("on", k === i));
    $("#tk-big").textContent = pad(i + 1);
    $("#tk-cap").textContent = `${pad(i + 1)} / ${pad(groups.length)} // ${g.name}`;
    $("#tk-items").innerHTML = g.items.map((x, k) => `<li style="animation-delay:${k * 40}ms"><div class="row1"><span class="nm">${esc(x.name)}</span><span class="lv">${x.level}</span></div><div class="bar"><i data-w="${x.level}"></i></div></li>`).join("");
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll("#tk-items .bar i").forEach((b) => (b.style.width = b.dataset.w + "%"))));
  }
  document.querySelectorAll("#tk-groups button").forEach((b) => b.addEventListener("click", () => {
    const i = +b.dataset.g, p = .03 + ((i + .5) / groups.length) * .8;
    scrollTo({ top: S.skills.top + p * (S.skills.len - H), behavior: REDUCE ? "auto" : "smooth" });
  }));

  // 06 writing: horizontal track of posts
  const posts = P.blog?.posts || [];
  $("#track").insertAdjacentHTML("beforeend", posts.map((b, i) => `
    <a class="panel post" href="${esc(b.url)}" target="_blank" rel="noopener">
      <div class="img" style="background-image:url('${esc(b.image)}')"></div>
      <div class="body">
        <div class="meta mono"><span>${pad(i + 1)} · ${esc(b.kind)}</span><span>${b.minutes ? `${b.minutes} MIN` : ""}</span></div>
        <h3>${esc(b.title)}</h3><p>${esc(b.summary)}</p><p class="go mono">READ ON MEDIUM &#8599;</p>
      </div></a>`).join("") + `
    <a class="panel post more" href="${esc(P.blog?.url || "#")}" target="_blank" rel="noopener">
      <span class="mono">MORE FROM ${esc(P.blog?.handle || "")}</span><b>Read everything on Medium</b><span class="mono">VISIT &#8599;</span></a>`);

  // 07 contact
  $("#mail-txt").textContent = P.email;
  $("#mail-btn").href = `mailto:${P.email}`;
  $("#copy-btn").addEventListener("click", async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(P.email); b.textContent = "COPIED"; } catch { b.textContent = P.email; }
    setTimeout(() => (b.textContent = "COPY EMAIL"), 1800);
  });
  $("#socials").innerHTML = P.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} &#8599;</a>`).join("");
  $("#foot-name").textContent = `© ${P.name}`;

  /* ============================================================
     Scenes, rail and index
     ============================================================ */
  const scenes = [...document.querySelectorAll(".scene")].map((el) => ({ el, stage: el.querySelector(".stage"), id: el.id, name: el.dataset.name, top: 0, len: 0, _v: true }));
  const S = Object.fromEntries(scenes.map((s) => [s.id, s]));
  const WIPED = ["about", "work", "skills", "writing", "contact"];   // a glyph wipe hides each of these seams

  const rail = $("#rail");
  rail.innerHTML = scenes.map((s, i) => `<a href="#${s.id}" data-i="${i}" aria-label="${s.name}"><span>${pad(i + 1)} ${s.name}</span></a>`).join("") +
    `<div class="reticle" id="reticle"><svg viewBox="0 0 30 30" fill="none" stroke="#fff" stroke-width="1"><circle cx="15" cy="15" r="9" stroke-dasharray="4 3"/><path d="M15 0v9M15 21v9M0 15h9M21 15h9"/></svg></div>`;
  const railLinks = [...rail.querySelectorAll("a")];
  $("#index-list").innerHTML = scenes.map((s) => `<li><a href="#${s.id}">${s.name}</a></li>`).join("");
  $("#index-foot").innerHTML = P.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("") + `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`;

  function goTo(id) {
    const s = S[id]; if (!s) return;
    const y = s.top + 2;
    scrollTo({ top: id === "arrival" ? 0 : y, behavior: REDUCE ? "auto" : "smooth" });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (!S[id]) return;
    e.preventDefault(); closeIndex(); goTo(id);
  });

  const indexEl = $("#index"), indexBtn = $("#index-btn");
  function openIndex() { indexEl.hidden = false; indexBtn.setAttribute("aria-expanded", "true"); indexBtn.textContent = "CLOSE"; }
  function closeIndex() { if (indexEl.hidden) return; indexEl.hidden = true; indexBtn.setAttribute("aria-expanded", "false"); indexBtn.textContent = "INDEX"; }
  indexBtn.addEventListener("click", () => (indexEl.hidden ? openIndex() : closeIndex()));
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeIndex(); });

  /* ============================================================
     Nebula: painted once per size, fixed behind the transparent scenes
     ============================================================ */
  const neb = $("#nebula");
  function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
  function paintNebula() {
    const k = Math.min(DPR, 1.5), w = Math.round(W * k), h = Math.round(H * k);
    neb.width = w; neb.height = h;
    const x = neb.getContext("2d"), r = rng(5313), M = Math.max(w, h), fa = w < h ? .55 : 1;   // portrait: softer, or the blobs pile up
    x.fillStyle = "#070512"; x.fillRect(0, 0, w, h);
    const blob = (cx, cy, rad, rgb, a) => {
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, `rgba(${rgb},${a * fa})`); g.addColorStop(1, `rgba(${rgb},0)`);
      x.fillStyle = g; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    };
    x.globalCompositeOperation = "lighter";
    blob(w * .28, h * .36, M * .62, "92,72,220", .55);
    blob(w * .74, h * .22, M * .42, "255,95,210", .30);
    blob(w * .62, h * .70, M * .46, "56,227,198", .22);
    blob(w * .08, h * .86, M * .55, "36,54,190", .40);
    blob(w * .94, h * .92, M * .34, "243,162,107", .20);
    const pal = ["124,104,240", "255,95,210", "56,227,198", "120,150,255", "243,162,107"];
    for (let i = 0; i < 320; i++) {                       // cloud texture along a diagonal band
      const t = r(), cx = t * w, cy = h * (.85 - t * .6) + (r() - .5) * h * .5;
      blob(cx, cy, (20 + r() * 140) * k, pal[(r() * pal.length) | 0], .025 + r() * .06);
    }
    for (let i = 0; i < (w * h) / 2600; i++) {             // stars
      x.fillStyle = `rgba(255,255,255,${.25 + r() * .6})`;
      const s = r() < .93 ? .7 * k : 1.4 * k; x.fillRect(r() * w, r() * h, s, s);
    }
    for (let i = 0; i < 14; i++) {                         // a few bright ones with a soft halo
      const cx = r() * w, cy = r() * h; blob(cx, cy, 10 * k, "220,230,255", .9);
      x.fillStyle = "#fff"; x.fillRect(cx - k, cy - k, 2 * k, 2 * k);
    }
    x.globalCompositeOperation = "source-over";
    // planet horizon low on the screen
    const pr = Math.max(w, h * 1.6) * .9, pcx = w * .5, pcy = h * .9 + pr;
    x.save(); x.beginPath(); x.arc(pcx, pcy, pr, 0, Math.PI * 2);
    const pg = x.createLinearGradient(0, pcy - pr, 0, pcy - pr + h * .25);
    pg.addColorStop(0, "#160f33"); pg.addColorStop(1, "#05040c"); x.fillStyle = pg; x.fill();
    x.shadowColor = "rgba(56,227,198,.9)"; x.shadowBlur = 40 * k; x.lineWidth = 1.6 * k; x.strokeStyle = "rgba(140,250,230,.85)"; x.stroke(); x.restore();
    blob(pcx, pcy - pr, w * .5, "56,227,198", .10);
    const v = x.createRadialGradient(w / 2, h / 2, M * .25, w / 2, h / 2, M * .75);  // vignette
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.6)"); x.fillStyle = v; x.fillRect(0, 0, w, h);
  }

  /* ============================================================
     Dust: depth particles that stretch into streaks with scroll speed
     ============================================================ */
  const dust = $("#dust"), dctx = dust.getContext("2d");
  let parts = [], vel = 0, lastY = 0;
  function layoutDust() {
    dust.width = W * DPR; dust.height = H * DPR;
    const n = W < 820 ? 80 : 150;
    parts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: .2 + Math.random() * .8, tw: Math.random() * 6 }));
  }
  function drawDust(t) {
    const c = dctx; c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= vel * p.z * .55 + .05 * p.z;
      if (p.y < -150) p.y += H + 300; else if (p.y > H + 150) p.y -= H + 300;
      const len = Math.min(Math.abs(vel) * p.z * 1.6, 160), a = (.25 + .5 * p.z) * (.75 + .25 * Math.sin(t / 700 + p.tw));
      if (len > 2) {
        c.strokeStyle = `rgba(210,225,255,${a})`; c.lineWidth = p.z * 1.2;
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y + len * Math.sign(vel)); c.stroke();
      } else { c.fillStyle = `rgba(230,235,255,${a})`; c.fillRect(p.x, p.y, p.z * 1.6, p.z * 1.6); }
    }
  }

  /* ============================================================
     Logo: tiles assemble the word, the nebula shows through it, then we zoom
     through a stroke of the "0" until the nebula fills the screen
     ============================================================ */
  const lcv = $("#logo"), lctx = lcv.getContext("2d");
  const WORD = "5H3NR0N";
  const L = { fs: 100, font: "", cx: 0, cy: 0, fx: 0, fy: 0, zmax: 40, tiles: [], g: 10 };
  let introT = 0, introStart = 0;
  const SHAPES = 6;
  function layoutLogo() {
    lcv.width = W * DPR; lcv.height = H * DPR;
    const m = document.createElement("canvas").getContext("2d");
    m.font = `900 100px Unbounded`;
    const w100 = m.measureText(WORD).width;
    L.fs = Math.min((W * (W < 820 ? .84 : .82)) / w100 * 100, H * .4);
    L.font = `900 ${L.fs}px Unbounded`;
    L.cx = W / 2; L.cy = H / 2;
    // rasterise once at 1x to find the tiles and the zoom point
    const oc = document.createElement("canvas"); oc.width = W; oc.height = H;
    const o = oc.getContext("2d", { willReadFrequently: true });
    o.font = L.font; o.textAlign = "center"; o.textBaseline = "middle"; o.fillStyle = "#fff"; o.fillText(WORD, L.cx, L.cy);
    const data = o.getImageData(0, 0, W, H).data;
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : data[((y | 0) * W + (x | 0)) * 4 + 3]);
    // zoom point: the middle of the left stroke of the "0" (6th character)
    o.font = L.font;
    const full = o.measureText(WORD).width, left = L.cx - full / 2;
    const x0 = left + o.measureText(WORD.slice(0, 5)).width, x1 = left + o.measureText(WORD.slice(0, 6)).width;
    let a = -1, b = -1;
    for (let x = Math.floor(x0); x < x1; x++) { if (at(x, L.cy) > 128) { if (a < 0) a = x; b = x; } else if (a >= 0) break; }
    if (a < 0) { a = x0; b = x0 + L.fs * .15; }
    L.fx = (a + b) / 2; L.fy = L.cy;
    L.zmax = (Math.hypot(W, H) * 2.4) / Math.max(4, b - a);
    // tiles for the assemble-in animation
    L.g = Math.max(8, Math.round(L.fs / 9));
    L.tiles = [];
    for (let y = L.g / 2; y < H; y += L.g) for (let x = L.g / 2; x < W; x += L.g) {
      if (at(x, y) > 100) L.tiles.push({ x, y, s: (Math.random() * SHAPES) | 0, th: Math.random() * .7 + (x / W) * .3 });
    }
  }

  // glyph shapes shared by the logo tiles and the wipe
  function rr(c, x, y, w, h, r) { if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function glyph(c, cx, cy, s, shape) {
    const t = s * .28, l = s * .9;
    switch (shape) {
      case 0: rr(c, cx - t / 2, cy - l / 2, t, l, t / 2); break;                                    // bar
      case 1: rr(c, cx - t / 2, cy - l / 2, t, l, t / 2); rr(c, cx - l / 2, cy - t / 2, l, t, t / 2); break; // plus
      case 2: rr(c, cx - l / 2, cy - t / 2, l, t, t / 2); break;                                    // dash
      case 3: rr(c, cx - s * .4, cy - l / 2, t * .85, l, t / 2); rr(c, cx + s * .4 - t * .85, cy - l / 2, t * .85, l, t / 2); break; // twin
      case 4: c.moveTo(cx + s * .3, cy); c.arc(cx, cy, s * .3, 0, Math.PI * 2); break;              // dot
      default: rr(c, cx - l / 2, cy - l / 2, l, t, t / 2); rr(c, cx - t / 2, cy - l / 2, t, l, t / 2); // tee
    }
  }

  let logoClear = false;
  function drawLogo(p) {
    const c = lctx;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    const z = ease(clamp((p - .4) / .5));
    if (z >= .995) { if (!logoClear) { c.clearRect(0, 0, W, H); logoClear = true; } return; }
    logoClear = false;
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    if (introT < 1) {                                   // tiles assemble into the word
      c.fillStyle = INK; c.beginPath();
      const k = introT * 1.35;
      for (const t of L.tiles) {
        const q = clamp((k - t.th) / .35); if (q <= 0) continue;
        const e = easeOut(q);
        glyph(c, t.x, t.y, L.g * (.4 + .6 * e), t.s);
        if (q > .5) { const sz = L.g * (q - .5) * 2.1; rr(c, t.x - sz / 2, t.y - sz / 2, sz, sz, sz * .2); }
      }
      c.fill();
      if (introT > .78) { c.globalAlpha = (introT - .78) / .22; c.font = L.font; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(WORD, L.cx, L.cy); }
      return;
    }
    const s = Math.exp(Math.log(L.zmax) * z), m = clamp((p - .1) / .26);
    c.save();
    c.translate(L.fx, L.fy); c.scale(s, s); c.translate(-L.fx, -L.fy);
    c.font = L.font; c.textAlign = "center"; c.textBaseline = "middle";
    c.globalCompositeOperation = "destination-out"; c.fillText(WORD, L.cx, L.cy);   // letters become windows onto the nebula
    if (m < 1) { c.globalCompositeOperation = "source-over"; c.globalAlpha = 1 - m; c.fillStyle = INK; c.fillText(WORD, L.cx, L.cy); }
    c.restore();
  }

  /* ============================================================
     Wipe: glyph tiles cover the screen at each scene seam, then clear
     ============================================================ */
  const wcv = $("#wipe"), wctx = wcv.getContext("2d");
  let cells = [], wg = 40, wipeShown = false;
  function layoutWipe() {
    wcv.width = W * DPR; wcv.height = H * DPR;
    wg = W < 820 ? 30 : 40;
    cells = [];
    const cols = Math.ceil(W / wg), rws = Math.ceil(H / wg);
    for (let r = 0; r < rws; r++) for (let c = 0; c < cols; c++)
      cells.push({ x: c * wg, y: r * wg, r: clamp((c / cols + r / rws) / 2 * .6 + Math.random() * .4) });
  }
  function drawWipe(cov) {
    const c = wctx; c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H);
    if (cov <= 0) { wipeShown = false; return; }
    wipeShown = true;
    c.fillStyle = WIPE;
    if (cov >= 1) { c.fillRect(0, 0, W, H); return; }
    c.beginPath();
    const glints = [];
    for (const e of cells) {
      const k = clamp(cov * 1.6 - e.r * .6); if (k <= 0) continue;
      const sz = wg * easeOut(k) + .5, o = (wg - sz) / 2;
      c.rect(e.x + o, e.y + o, sz, sz);
      if (k < .7 && e.r > .55) glints.push(e);
    }
    c.fill();
    c.fillStyle = "rgba(56,227,198,.22)";                // a few dim teal pixels on the leading edge
    for (const e of glints) c.fillRect(e.x + wg / 2 - 1.5, e.y + wg / 2 - 1.5, 3, 3);
  }
  function wipeCoverage(y) {
    if (REDUCE) return 0;
    let cov = 0;
    for (const id of WIPED) {
      const b = S[id].top, t = (y - (b - H * .28)) / (H * .56);
      if (t > 0 && t < 1) cov = Math.max(cov, clamp((1 - Math.abs(2 * t - 1)) * 1.9));
    }
    return cov;
  }

  /* ============================================================
     Layout: sizes that depend on the viewport
     ============================================================ */
  let trackW = 0;
  function layout() {
    W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
    if (W < 2 || H < 2) return new Promise((res) => setTimeout(() => res(layout()), 120));   // hidden tab: wait for a size
    document.documentElement.style.setProperty("--H", `${H}px`);   // scenes overlap by exactly one screen
    S.work.el.style.setProperty("--len", `${(2 + .6 * (projects.length - 1)) * H}px`);
    S.skills.el.style.setProperty("--len", `${(1.3 + .32 * groups.length) * H}px`);
    const track = $("#track");
    trackW = track.scrollWidth;
    S.writing.el.style.setProperty("--len", `${Math.max(trackW - W, 0) / .8 + H}px`);
    for (const s of scenes) { s.top = s.el.getBoundingClientRect().top + scrollY; s.len = s.el.offsetHeight; }
    const docH = document.documentElement.scrollHeight - H;
    railLinks.forEach((a, i) => (a.style.top = `${(scenes[i].top / docH) * 100}%`));
    layoutLogo(); layoutWipe(); layoutDust(); paintNebula();
  }

  /* ============================================================
     Per-frame update
     ============================================================ */
  const prog = (s, y) => clamp((y - s.top) / Math.max(1, s.len - H));
  let curCh = -1, lastCov = -1, lastCur = -1, wipeStart = 0;
  const cometEl = $("#comet"), sigLow = $("#sig-low"), sigTags = [...document.querySelectorAll(".sig-tags span")];
  const arrHud = $(".arr-hud"), reticle = $("#reticle");
  let factsDone = false;

  function update(now) {
    const y = scrollY;
    sy += (y - sy) * (REDUCE ? 1 : .16);
    if (Math.abs(y - sy) < .1) sy = y;
    vel += ((y - lastY) - vel) * .2; lastY = y;

    // 01 arrival
    const pA = prog(S.arrival, sy);
    if (introStart && introT < 1) introT = clamp((now - introStart) / 1500);
    if (sy < S.signal.top + H) drawLogo(pA);
    arrHud.style.opacity = introT < 1 ? 0 : 1 - clamp((pA - .08) / .18);

    // which scene is pinned now; only its stage is shown (scenes overlap by one screen)
    let cur = 0; scenes.forEach((s, i) => { if (y + H * .5 >= s.top) cur = i; });
    // nebula is visible behind the transparent scenes (arrival, signal, contact); it swaps under a wipe
    const nebOn = y < S.about.top || y + H > S.contact.top;
    neb.style.opacity = nebOn ? 1 : 0;
    if (nebOn) drawDust(now); else if (dust._on) dctx.clearRect(0, 0, dust.width, dust.height);
    dust._on = nebOn;

    // 02 signal
    const pS = prog(S.signal, sy);
    const lit = Math.round(clamp((pS - .04) / .38) * wordEls.length);
    wordEls.forEach((w, i) => w.classList.toggle("on", i < lit));
    sigLow.classList.toggle("on", pS > .44);
    sigTags.forEach((t, i) => (t.style.opacity = clamp((pS - .1 - i * .12) / .15)));
    const cp = clamp((pS - .02) / .9), cx = -.15 * W + cp * 1.35 * W, cy = H * (.42 - cp * .3);
    cometEl.style.transform = `translate(${cx - 220}px, ${cy}px) rotate(${-Math.atan2(.3 * H, 1.35 * W)}rad)`;
    cometEl.style.opacity = cp > 0 && cp < 1 ? 1 : 0;

    // 03 about
    const pB = prog(S.about, sy);
    aboutPs.forEach((p, i) => p.classList.toggle("on", pB > .06 + i * .16));
    if (!factsDone && pB > .2) { factsDone = true; document.querySelectorAll("#facts dd").forEach((d, i) => setTimeout(() => scramble(d, d.dataset.v, 700), i * 120)); }

    // 04 work: the fan turns
    const pW = prog(S.work, sy), n = cards.length;
    const f = clamp((pW - .06) / .82) * (n - 1);
    const cw = cards[0].offsetWidth, narrow = W < 820;
    cards.forEach((card, i) => {
      const d = i - f, ad = Math.abs(d);
      const tx = d * cw * (narrow ? .78 : .6), tz = -ad * cw * .32, ty = ad * ad * cw * .025, ry = clamp(-d * 24, -70, 70), sc = 1 - Math.min(ad, 3) * .05;
      card.style.transform = `translate3d(${tx}px,${ty}px,${tz}px) rotateY(${ry}deg) scale(${sc})`;
      card.style.zIndex = 100 - Math.round(ad * 10);
      card.style.setProperty("--shade", Math.min(ad * .35, .55).toFixed(2));
      card.style.opacity = ad > 2.6 ? 0 : 1;
      const img = card.querySelector("img[data-src]");
      if (img && y > S.work.top - H * 2 && ad < 2.2) { img.src = img.dataset.src; img.removeAttribute("data-src"); }
    });
    const ac = Math.round(f);
    if (ac !== activeCard) { stopPlaying(); activeCard = ac; renderInfo(ac); }


    // 05 toolkit: scrolling steps through the groups
    const pK = prog(S.skills, sy);
    const gi = Math.min(groups.length - 1, Math.floor(clamp((pK - .03) / .8) * groups.length));
    if (gi !== tkCur) { tkCur = gi; renderGroup(gi); }

    // 06 writing: horizontal track
    const pR = prog(S.writing, sy);
    const pT = clamp((pR - .1) / .8);
    $("#track").style.transform = `translate3d(${-pT * Math.max(0, trackW - W)}px,0,0)`;
    $("#track-fill").style.width = `${pT * 100}%`;

    // wipe
    if (cur !== lastCur) {
      if (lastCur >= 0 && !REDUCE && (WIPED.includes(scenes[cur].id) || WIPED.includes(scenes[lastCur].id))) wipeStart = now;
      lastCur = cur;
    }
    const cov = 0;
    if (cov !== lastCov && (cov > 0 || wipeShown)) drawWipe(cov);
    lastCov = cov;

    // HUD readouts
    const docH = document.documentElement.scrollHeight - H;
    reticle.style.top = `${clamp(y / docH) * 100}%`;
    $("#read-y").textContent = `Y ${pad(Math.round(y), 5)}`;
    const ch = cur;
    if (ch !== curCh) {
      curCh = ch;
      $("#read-ch").textContent = `CH ${pad(ch + 1)} / ${pad(scenes.length)}`;
      scramble($("#read-name"), scenes[ch].name, 500);
      railLinks.forEach((a, i) => a.classList.toggle("on", i === ch));
    }
  }

  function loop(now) { requestAnimationFrame(loop); if (ready) update(now); }

  // cards: clicking a side card turns the fan to it
  cards.forEach((card, i) => {
    const go = () => {
      if (i === activeCard) { const L2 = projects[i].links || {}; const u = L2.live || L2.code; if (u) open(u, "_blank", "noopener"); return; }
      const p = .06 + (i / (cards.length - 1)) * .82;
      scrollTo({ top: S.work.top + p * (S.work.len - H) + 2, behavior: "smooth" });
    };
    card.addEventListener("click", go);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });

  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(innerWidth - W) > 2 || Math.abs(innerHeight - H) > 120) { layout(); lastCov = -1; } }, 150); });

  /* ============================================================
     Loader
     ============================================================ */
  const paths = ["5H3NRON.SYS/BOOT/", "5H3NRON.SYS/SCAN/NEBULA/DENSITY", "5H3NRON.SYS/SECTOR-07/SIGNAL/", "5H3NRON.SYS/MODELS/YOLO/WEIGHTS", "5H3NRON.SYS/ARCHIVE/WRITEUPS/APK", "5H3NRON.SYS/CORE/READY"];
  const t0 = performance.now();
  let shown = 0, target = 8;
  const pctEl = $("#ld-pct"), fillEl = $("#ld-fill"), pathEl = $("#ld-path");
  const tick = setInterval(() => {
    const minT = clamp((performance.now() - t0) / 1700) * 100;
    shown = Math.min(target, minT, shown + 3 + Math.random() * 6);
    pctEl.textContent = Math.floor(shown);
    fillEl.style.width = `${shown}%`;
    pathEl.textContent = paths[Math.min(paths.length - 1, Math.floor(shown / (100 / paths.length)))];
    if (shown >= 100) { clearInterval(tick); finish(); }
  }, 60);

  const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = src; });
  Promise.all([
    document.fonts.load("900 100px Unbounded").then(() => (target = Math.max(target, 45))),
    document.fonts.ready,
    loadImg("assets/logo.png"),
    loadImg(projects[0].image || projects[0].links?.demo || "assets/logo.png").then(() => (target = Math.max(target, 70)))
  ]).then(() => layout()).then(() => { target = 100; });

  function finish() {
    ready = true;
    lastCov = 0;
    document.body.classList.remove("is-loading");
    $("#loader").classList.add("done");
    // the loader dissolves into glyph tiles of the same colour
    const s0 = performance.now();

    introStart = performance.now() + (REDUCE ? -5000 : 350);
    requestAnimationFrame(loop);
  }
})();
