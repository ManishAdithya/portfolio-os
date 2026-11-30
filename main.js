/* ============================================================
   5H3NR0N verse
   Three modes:
     fx    desktop motion. Every chapter stage is a fixed panel. The page's native scroll
           is the only timeline: each chapter owns a "hold" range (its own content moves)
           followed by an "exit" range (the handoff to the next chapter). Every transform,
           clip and text phase is derived from scrollY, so reverse scroll, skipped frames
           and direct jumps always resolve to the right state.
     lite  phones. Normal-flow sections with a light panel entrance.
     flow  reduced motion (and the CSS default if JS fails). Plain sections.
   All text comes from content.js.
   ============================================================ */
(() => {
  "use strict";
  const P = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sm = (t) => t * t * (3 - 2 * t);                       // smoothstep
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  let W = innerWidth, H = innerHeight, DPR = Math.min(devicePixelRatio || 1, 2);
  let MODE = "flow";
  let ready = false;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* ---------- short system-label scramble ---------- */
  const GL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_#*";
  function scramble(el, text, dur = 380) {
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
  $("#about-text").innerHTML = P.about.map((t) => `<p>${esc(t)}</p>`).join("");
  $("#facts").innerHTML = P.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");

  // Work: fan + one detail panel (motion), card list (flow)
  const projects = [...P.projects.filter((p) => p.id !== "bvi-navigation"), ...P.projects.filter((p) => p.id === "bvi-navigation")];
  const posterOf = (p) => (p.links?.demo ? p.links.demo.replace(/-demo\.gif$/, "-poster.jpg") : p.image || "");
  const linksHTML = (p, i, ctx) => {
    const L = p.links || {};
    return [
      L.demo && `<button type="button" class="demo-btn" data-i="${i}" data-ctx="${ctx}" aria-pressed="false">&#9654; PLAY DEMO</button>`,
      L.live && `<a href="${esc(L.live)}" target="_blank" rel="noopener">VISIT &#8599;</a>`,
      L.code && `<a href="${esc(L.code)}" target="_blank" rel="noopener">SOURCE &#8599;</a>`
    ].filter(Boolean).join("");
  };
  $("#work-count").textContent = `04 // SELECTED WORK · ${pad(projects.length)} PROJECTS`;
  $("#fan").innerHTML = projects.map((p, i) =>
    `<div class="card" data-i="${i}" role="button" tabindex="0" aria-label="Show ${esc(p.title)}">
      <img src="${esc(posterOf(p))}" alt="${esc(p.title)} preview" />
      <span class="num">${pad(i + 1)} / ${pad(projects.length)}</span></div>`).join("");
  $("#work-list").innerHTML = projects.map((p, i) =>
    `<article class="wl-card"><div class="wl-media"><img src="${esc(posterOf(p))}" alt="${esc(p.title)} preview" loading="lazy" /></div>
      <div class="wl-body"><p class="mono tag">${pad(i + 1)} / ${pad(projects.length)}</p><h3>${esc(p.title)}</h3><p class="tl">${esc(p.tagline)}</p>
      <div class="chips">${(p.tech || []).slice(0, 8).map((t) => `<span>${esc(t)}</span>`).join("")}</div><div class="links">${linksHTML(p, i, "list")}</div></div></article>`).join("");
  const cards = $$(".card");
  let activeCard = -1;
  function infoHTML(i) {
    const p = projects[i];
    return `<div class="swap"><p class="mono tag">${pad(i + 1)} / ${pad(projects.length)}</p><h3>${esc(p.title)}</h3><p class="tl">${esc(p.tagline)}</p></div>
      <div class="swap"><div class="chips">${(p.tech || []).slice(0, 8).map((t) => `<span>${esc(t)}</span>`).join("")}</div><div class="links">${linksHTML(p, i, "fan")}</div></div>`;
  }
  function renderInfo(i) { $("#work-info").innerHTML = infoHTML(i); }

  // Demo player: one demo at a time. A fresh object URL restarts the GIF from its first frame.
  const blobs = {};
  const getBlob = (i) => (blobs[i] ||= fetch(projects[i].links.demo).then((r) => (r.ok ? r.blob() : null)).catch(() => null));
  const player = { i: -1, img: null, btn: null, url: "", token: 0 };
  function setBtn(b, state) {
    if (!b) return;
    b.innerHTML = state === "playing" ? "&#9632; STOP DEMO" : state === "loading" ? "LOADING&hellip;" : "&#9654; PLAY DEMO";
    b.setAttribute("aria-pressed", state === "playing");
  }
  function stopDemo() {
    player.token++;
    if (player.img && player.i >= 0) player.img.src = posterOf(projects[player.i]);
    if (player.url) URL.revokeObjectURL(player.url);
    setBtn(player.btn, "idle");
    Object.assign(player, { i: -1, img: null, btn: null, url: "" });
  }
  async function playDemo(i, img, btn) {
    stopDemo();
    const tok = player.token;
    player.btn = btn; setBtn(btn, "loading");
    const b = await getBlob(i);
    if (tok !== player.token) return;
    player.url = b ? URL.createObjectURL(b) : "";
    img.src = player.url || projects[i].links.demo;
    Object.assign(player, { i, img });
    setBtn(btn, "playing");
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".demo-btn"); if (!b) return;
    const i = +b.dataset.i;
    if (player.btn === b) { stopDemo(); b.focus(); return; }
    const img = b.dataset.ctx === "fan" ? cards[i].querySelector("img") : b.closest(".wl-card").querySelector("img");
    playDemo(i, img, b);
  });

  // Toolkit
  const groups = [];
  P.skills.forEach((x) => { let g = groups.find((y) => y.name === x.group); if (!g) groups.push(g = { name: x.group, items: [] }); g.items.push(x); });
  $("#tk-groups").innerHTML = groups.map((g, i) => `<li><button type="button" data-g="${i}" aria-pressed="false"><span class="n">${pad(i + 1)}</span><span class="t">${esc(g.name)}</span><span class="c">${pad(g.items.length)}</span></button></li>`).join("");
  $("#tk-all").innerHTML = groups.map((g, i) => `<div class="tk-grp"><p class="mono tag">${pad(i + 1)} // ${esc(g.name)}</p><div class="pills">${g.items.map((x) => `<span>${esc(x.name)}<b>${x.level}</b></span>`).join("")}</div></div>`).join("");
  const tkLis = $$("#tk-groups li");
  let tkCur = -1, tkLock = null;
  function renderGroup(i) {
    if (i === tkCur) return;
    tkCur = i;
    const g = groups[i];
    tkLis.forEach((li, k) => { li.classList.toggle("on", k === i); li.firstElementChild.setAttribute("aria-pressed", k === i); });
    $("#tk-big").textContent = pad(i + 1);
    $("#tk-cap").textContent = `${pad(i + 1)} / ${pad(groups.length)} // ${g.name}`;
    $("#tk-items").innerHTML = g.items.map((x, k) => `<li style="animation-delay:${k * 35}ms"><div class="row1"><span class="nm">${esc(x.name)}</span><span class="lv">${x.level}</span></div><div class="bar"><i data-w="${x.level}"${REDUCE ? ` style="width:${x.level}%"` : ""}></i></div></li>`).join("");
    if (!REDUCE) requestAnimationFrame(() => requestAnimationFrame(() => $$("#tk-items .bar i").forEach((b) => (b.style.width = b.dataset.w + "%"))));
  }
  renderGroup(0);

  // Writing
  const posts = P.blog?.posts || [];
  $("#track").insertAdjacentHTML("beforeend", posts.map((b, i) => `
    <a class="panel post" href="${esc(b.url)}" target="_blank" rel="noopener">
      <div class="img" style="background-image:url('${esc(b.image)}')" role="presentation"></div>
      <div class="body">
        <div class="meta mono"><span>${pad(i + 1)} · ${esc(b.kind)}</span><span>${b.minutes ? `${b.minutes} MIN` : ""}</span></div>
        <h3>${esc(b.title)}</h3><p>${esc(b.summary)}</p><p class="go mono">READ ON MEDIUM &#8599;</p>
      </div></a>`).join("") + `
    <a class="panel post more" href="${esc(P.blog?.url || "#")}" target="_blank" rel="noopener">
      <span class="mono">MORE FROM ${esc(P.blog?.handle || "")}</span><b>Read everything on Medium</b><span class="mono">VISIT &#8599;</span></a>`);

  // Contact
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
     Masked headlines: each word sits in its own clipping box
     ============================================================ */
  function maskify(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        const w = document.createElement("span"); w.className = "mw";
        const i = document.createElement("span"); i.className = "mi"; i.textContent = part;
        w.appendChild(i); frag.appendChild(w);
      });
      n.replaceWith(frag);
    });
  }
  $$("[data-mask]").forEach(maskify);

  /* ============================================================
     Scenes
     ============================================================ */
  const scenes = $$(".scene").map((el, idx) => ({
    el, idx, id: el.id, name: el.dataset.name, stage: el.querySelector(".stage"),
    top: 0, hold: 0, exit: 0, lines: [], r2: $$('[data-read="2"]', el), r3: $$('[data-read="3"]', el),
    mask: el.querySelector("[data-mask]"), bgimg: el.querySelector(".stage > .bgimg"), sky: el.querySelector(".stage > .sky"), stars: el.querySelector(".stage > .stars"), hor: el.querySelector(".stage > .horizon"), cache: {}
  }));
  const S = Object.fromEntries(scenes.map((s) => [s.id, s]));
  const LAST = scenes.length - 1;
  // decorative panel outline, label and dimmer for every stage
  scenes.forEach((s) => {
    s.stage.insertAdjacentHTML("beforeend", `<svg class="edge" aria-hidden="true" focusable="false"><path /></svg><span class="plabel mono" aria-hidden="true">${pad(s.idx + 1)} // ${s.name}</span><div class="dimmer" aria-hidden="true" style="position:absolute;inset:0;background:#02020a;opacity:0;pointer-events:none;z-index:4"></div>`);
    s.edge = s.stage.querySelector(".edge"); s.edgePath = s.edge.querySelector("path");
    s.plabel = s.stage.querySelector(".plabel"); s.dimmer = s.stage.querySelector(".dimmer");
  });
  // how each chapter arrives: "panel" (tilted panel from below), "line" (opens from a centre line), "relay" (opens from the Writing progress line)
  const ENTER = { signal: "aperture", about: "carry", work: "open", skills: "line", writing: "relay", contact: "panel" };

  // chapter rail + index
  const rail = $("#rail");
  rail.innerHTML = scenes.map((s, i) => `<a href="#${s.id}" data-i="${i}" aria-label="Chapter ${i + 1}: ${s.name}"><span>${pad(i + 1)} ${s.name}</span></a>`).join("") +
    `<div class="reticle" id="reticle" aria-hidden="true"><svg viewBox="0 0 30 30" fill="none" stroke="#fff" stroke-width="1"><circle cx="15" cy="15" r="9" stroke-dasharray="4 3"/><path d="M15 0v9M15 21v9M0 15h9M21 15h9"/></svg></div>`;
  const railLinks = $$("a", rail);
  $("#index-list").innerHTML = scenes.map((s) => `<li><a href="#${s.id}">${s.name}</a></li>`).join("");
  $("#index-foot").innerHTML = P.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("") + `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`;

  /* ============================================================
     Layout
     ============================================================ */
  let liteCards = [], trackMax = 0, flowTops = [], docMax = 1, relayY = 0, fanCW = 400, fanY = 200, slot = { x1: 0, y1: 0, x2: 1, y2: 1 }, mediaKey = "";
  const relay = $("#relay"), relayBar = relay.firstElementChild, track = $("#track");

  function chooseMode() { return REDUCE ? "flow" : (innerWidth >= 821 && innerHeight >= 500 ? "fx" : "lite"); }
  function clearMotionStyles() {
    scenes.forEach((s) => {
      s.el.style.height = ""; s.cache = {};
      Object.assign(s.stage.style, { transform: "", clipPath: "", opacity: "" });
      s.stage.classList.remove("on");
      s.edge.style.opacity = 0; s.plabel.style.opacity = 0; s.dimmer.style.opacity = 0;
      if (s.bgimg) s.bgimg.style.transform = "";
      if (s.sky) s.sky.style.transform = ""; if (s.hor) s.hor.style.transform = ""; if (s.stars) s.stars.style.transform = "";
      [...s.r2, ...s.r3].forEach((el) => Object.assign(el.style, { opacity: "", transform: "", visibility: "" }));
      $$(".mi", s.el).forEach((m) => (m.style.transform = ""));
    });
    $$(".card").forEach((c) => (c.style.cssText = ""));
    $$(".wl-card").forEach((c) => { c.style.transform = ""; c.style.opacity = ""; });
    track.style.transform = ""; $("#track-fill").style.width = "";
    relay.style.cssText = ""; relayBar.style.width = "";
    $("#wordmark").style.clipPath = "";
    if ($(".about-media")) $(".about-media").style.clipPath = ""; if ($(".media-in")) $(".media-in").style.transform = ""; mediaKey = "";
  }
  function applyMode(m) {
    if (m === MODE) return;
    clearMotionStyles();
    root.classList.remove("fx", "lite", "flow"); root.classList.add(m);
    MODE = m;
  }

  function measureLines(s) {
    if (!s.mask) { s.lines = []; return; }
    const byTop = new Map();
    $$(".mw", s.mask).forEach((w) => { const k = Math.round(w.offsetTop / 4); if (!byTop.has(k)) byTop.set(k, []); byTop.get(k).push(w.firstElementChild); });
    s.lines = [...byTop.keys()].sort((a, b) => a - b).map((k) => byTop.get(k));
  }

  function sizeWordmark() {
    const m = document.createElement("canvas").getContext("2d");
    m.font = `900 100px Unbounded`;
    // Unbounded 900 sets "5H3NR0N" at 6.45em. If the font has not arrived yet the canvas would measure the
    // narrower fallback and the wordmark would come out too wide and off-centre, so use the known ratio.
    const ok = document.fonts && document.fonts.check("900 100px Unbounded");
    const w100 = ok ? (m.measureText("5H3NR0N").width || 645) : 645;
    root.style.setProperty("--wm", `${Math.min((W * (W < 821 ? .84 : .82)) / w100 * 100, H * .4).toFixed(1)}px`);
  }

  function layout() {
    W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
    if (W < 2 || H < 2) return new Promise((res) => setTimeout(() => res(layout()), 120));   // hidden tab: wait for a size
    applyMode(chooseMode());
    root.style.setProperty("--H", `${H}px`);
    sizeWordmark();
    paintSpace();
    scenes.forEach(measureLines);
    const hint = $("#writing .hint"); if (hint) hint.innerHTML = MODE === "fx" ? "SCROLL &rarr;" : "SWIPE &rarr;";
    if (MODE === "fx") {
      // Work: keep the fan in the band between the headline and the detail panel
      const head = $(".work-head"), info = $("#work-info");
      let infoH = 0;
      projects.forEach((_, i) => { info.innerHTML = infoHTML(i); infoH = Math.max(infoH, info.offsetHeight); });
      if (activeCard >= 0) renderInfo(activeCard); else info.innerHTML = "";
      const bandTop = head.offsetTop + head.offsetHeight + 26;
      const bandBot = H - (parseFloat(getComputedStyle(info).bottom) || 80) - infoH - 26;
      const cw = Math.max(240, Math.min(W * .46, (bandBot - bandTop) / .64, 820));
      S.work.stage.style.setProperty("--cw", `${cw.toFixed(0)}px`);
      fanCW = cw; fanY = bandTop + Math.max(0, (bandBot - bandTop - cw * .625) / 2);
      S.work.stage.style.setProperty("--fan-y", `${fanY.toFixed(0)}px`);
      // About: where the carried nebula comes to rest
      const slotEl = $("#about-slot");
      if (slotEl) {
        let el = slotEl, sx = 0, syy = 0;
        while (el && el !== S.about.stage) { sx += el.offsetLeft; syy += el.offsetTop; el = el.offsetParent; }
        slot = { x1: sx, y1: syy, x2: sx + slotEl.offsetWidth, y2: syy + slotEl.offsetHeight };
      }
      // the media copy starts exactly as Signal ends (sky, stars, horizon at their final offsets)
      const mi = $(".media-in")?.children || [];
      if (mi.length === 3) mi[0].style.transform = `translate3d(0,${(-(SKY_H - 1) * H).toFixed(1)}px,0)`;
      if (mi.length === 3) mi[1].style.transform = `translate3d(0,${(-(STARS_H - 1) * H).toFixed(1)}px,0)`;
      if (mi.length === 3) mi[2].style.transform = "translate3d(0,0,0)";
      mediaKey = "";
      // Writing: horizontal travel
      trackMax = Math.max(0, track.scrollWidth - W);
      // hold (own content) and exit (handoff) lengths, in px
      const n = projects.length;
      const HOLD = { arrival: .35, signal: 1.55, about: .7, work: (n - 1) * .8 + .6, skills: groups.length * .3 + .45, writing: trackMax / H / .78 + .15, contact: .45 };
      const EXIT = { arrival: 1.1, signal: 1.35, about: 1.15, work: .85, skills: .95, writing: 1.35, contact: 0 };
      let y = 0;
      scenes.forEach((s) => {
        s.top = y; s.hold = HOLD[s.id] * H; s.exit = EXIT[s.id] * H;
        const h = s.idx === LAST ? s.hold + H : s.hold + s.exit;
        s.el.style.setProperty("--len", `${h}px`);
        y += h;
      });
      docMax = y - H;
    } else {
      flowTops = scenes.map((s) => s.el.offsetTop);
      scenes.forEach((s) => (s.flowH = s.el.offsetHeight));
      // project cards on phones rise in one by one
      const docTop = (el) => { let t = 0; while (el) { t += el.offsetTop; el = el.offsetParent; } return t; };
      liteCards = $$(".wl-card").map((el) => ({ el, top: docTop(el), cache: {} }));
      docMax = Math.max(1, document.documentElement.scrollHeight - H);
    }
    railLinks.forEach((a, i) => (a.style.top = `${clamp((MODE === "fx" ? scenes[i].top : flowTops[i]) / docMax) * 100}%`));
    relayY = H - (parseFloat(getComputedStyle($(".track-bar")).bottom) || 80);
    dirty = true;
  }

  /* ---------- space scenes: sky and horizon painted once per size ---------- */
  function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
  let spaceURLs = [], spaceKey = "";
  const SKY_H = 2.4, STARS_H = 2.7;                              // scene heights, in viewports
  function paintSpace() {
    const key = `${W}x${H}x${DPR}`; if (key === spaceKey) return; spaceKey = key;
    const px = W * DPR, size = px > 2600 ? 3840 : px > 1300 ? 2560 : 1280;
    root.style.setProperty("--sky", `url(assets/bg/glass-${size}.jpg)`);
    ["fins", "teal", "ribbons", "waves"].forEach((n) => root.style.setProperty(`--img-${n}`, `url(assets/bg/${n}-${size}.jpg)`));
    root.style.setProperty("--stars", "none");
    root.style.setProperty("--horizon", "none");
  }

  /* ============================================================
     Per-frame drawing (fx)
     ============================================================ */
  const setStyle = (el, cache, key, prop, val) => { if (cache[key] !== val) { cache[key] = val; el.style[prop] = val; } };
  const lerp = (a, b, t) => a + (b - a) * t;
  const FULL = () => ({ x1: 0, y1: 0, x2: W, y2: H });
  const lerpRect = (r0, r1, t) => ({ x1: lerp(r0.x1, r1.x1, t), y1: lerp(r0.y1, r1.y1, t), x2: lerp(r0.x2, r1.x2, t), y2: lerp(r0.y2, r1.y2, t) });
  // the panel silhouette: a rectangle with two opposite clipped corners
  const shapePts = (r, c) => [[r.x1, r.y1], [r.x2 - c, r.y1], [r.x2, r.y1 + c], [r.x2, r.y2], [r.x1 + c, r.y2], [r.x1, r.y2 - c]];
  const polyCSS = (r, c) => `polygon(${shapePts(r, c).map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
  const polyPath = (r, c) => "M" + shapePts(r, c).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L") + " Z";
  const isFull = (r) => r.x1 <= .5 && r.y1 <= .5 && r.x2 >= W - .5 && r.y2 >= H - .5;
  // place a stage: transform (ty, scale, tilt) and/or a clip rectangle with clipped corners
  function setPanel(s, { tx = 0, ty = 0, sc = 1, rx = 0, rz = 0, c = 0, edge = 0, dim = 0, clip = "", rect = null, op = 1 }) {
    const identity = !tx && !ty && sc === 1 && !rx && !rz;
    const tf = identity ? "none" : `perspective(1600px) translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    setStyle(s.stage, s.cache, "tf", "transform", tf);
    setStyle(s.stage, s.cache, "op", "opacity", op >= 1 ? "" : op.toFixed(3));
    const r = rect || FULL();
    const cp = clip || (c > .5 || !isFull(r) ? polyCSS(r, c) : "none");
    setStyle(s.stage, s.cache, "cp", "clipPath", cp);
    const eo = edge.toFixed(3), d = edge > 0 ? polyPath(r, c) : "";
    if (s.cache.eo !== eo || s.cache.ed !== d) {
      s.cache.eo = eo; s.cache.ed = d; s.edge.style.opacity = eo; s.plabel.style.opacity = rect ? 0 : eo;
      if (d) s.edgePath.setAttribute("d", d);
    }
    setStyle(s.dimmer, s.cache, "dim", "opacity", dim.toFixed(3));
  }
  function show(set) {
    scenes.forEach((s) => {
      const on = set.has(s.idx);
      if (s.cache.on !== on) { s.cache.on = on; s.stage.classList.toggle("on", on); }
    });
  }

  // reading layer: headline lines rise through their masks, then supporting text, then controls.
  // headOut lifts the headline out through the same masks.
  function reveal(s, hIn, hOut = 0, headOut = 0, restIn = hIn) {
    s.lines.forEach((line, k) => {
      const t = clamp((hIn - .72) / .16 - k * .18), u = clamp(headOut * 1.5 - k * .12);
      const y = headOut > 0 ? -Math.pow(u, 2) * 110 : (1 - easeOut(t)) * 110;
      const v = `translate3d(0,${y.toFixed(1)}%,0)`;
      if (line._v !== v) { line._v = v; line.forEach((m) => (m.style.transform = v)); }
    });
    const o2 = clamp((restIn - .84) / .12) * (1 - clamp((hOut - .02) / .12));
    const o3 = clamp((restIn - .9) / .1) * (1 - clamp(hOut / .1));
    const put = (els, o, key) => {
      const v = o.toFixed(3); if (s.cache[key] === v) return; s.cache[key] = v;
      els.forEach((el) => { el.style.opacity = v; el.style.transform = o >= 1 ? "" : `translate3d(0,${((1 - o) * 14).toFixed(1)}px,0)`; el.style.visibility = o <= .001 ? "hidden" : ""; });
    };
    put(s.r2, o2, "o2"); put(s.r3, o3, "o3");
  }

  // ---------- Signal nebula carried into About: position, scale and crop change together ----------
  const media = $(".about-media"), mediaIn = $(".media-in"), medge = $(".medge"), medgePath = $(".medge path");
  function mediaAt(t) {
    if (!media || !mediaIn) return;
    const key = t.toFixed(4) + "|" + W + "|" + H; if (key === mediaKey) return; mediaKey = key;
    const e = easeIO(clamp(t));
    const r = lerpRect(FULL(), slot, e), c = 18 * e;
    const kf = (slot.x2 - slot.x1) / (W * .62);                 // final crop shows 62% of the nebula's width
    const k = lerp(1, kf, e);
    const fx = W / 2, fy = lerp(H / 2, H * .68, e);              // image point kept at the box centre (nebula + horizon)
    const cx = (r.x1 + r.x2) / 2, cy = (r.y1 + r.y2) / 2;
    mediaIn.style.transform = `translate3d(${(cx - fx * k).toFixed(1)}px,${(cy - fy * k).toFixed(1)}px,0) scale(${k.toFixed(4)})`;
    media.style.clipPath = e <= 0 ? "none" : polyCSS(r, c);
    medge.style.opacity = (e * .9).toFixed(3);
    if (e > 0) medgePath.setAttribute("d", polyPath(r, c));
  }

  // ---------- Signal: a camera descent through the tall scene (t = 0 top, 1 bottom) ----------
  // nebula travels (SKY_H - 1) viewports, stars a little further, the horizon rises from below the frame
  function panAt(s, t, { enter = 1, zoom = 0 } = {}) {
    if (!s.sky) return;
    const e = clamp(t), lift = (1 - enter) * .04 * H;           // directly proportional to scroll
    setStyle(s.sky, s.cache, "sky", "transform", `translate3d(0,${(-e * (SKY_H - 1) * H + lift).toFixed(1)}px,0) scale(${(1 + zoom * .22).toFixed(4)})`);
    setStyle(s.stars, s.cache, "st", "transform", `translate3d(0,${(-e * (STARS_H - 1) * H + lift * 2).toFixed(1)}px,0)`);
    setStyle(s.hor, s.cache, "hor", "transform", `translate3d(0,${((1 - sm(clamp((t - .35) / .65))) * .95 * H).toFixed(1)}px,0)`);
  }
  const PAN_END = .66;                                              // the pan uses the first two thirds of Signal's hold
  const panT = (p) => clamp(p / PAN_END);

  // ---------- space layers: nebula, stars and horizon at three different rates ----------
  function spaceAt(s, { p = 0, enter = 1, leave = 0, zoom = 0 } = {}) {
    if (!s.sky) return;
    setStyle(s.sky, s.cache, "sky", "transform", `translate3d(0,${((-p * .02 + (1 - enter) * .05 + leave * .02) * H).toFixed(1)}px,0) scale(${(1 + zoom * .22).toFixed(4)})`);
    setStyle(s.stars, s.cache, "st", "transform", `translate3d(0,${((-p * .06 + (1 - enter) * .16 + leave * .05) * H).toFixed(1)}px,0)`);
    setStyle(s.hor, s.cache, "hor", "transform", `translate3d(0,${((-p * .12 + (1 - enter) * .42 + leave * .1) * H).toFixed(1)}px,0)`);
  }

  // handoff between scene a (leaving) and b (arriving), h = 0..1
  let workSpread = 1, aboutT = 1;
  function handoff(a, b, h) {
    const kind = ENTER[b.id];
    const vis = new Set();
    if (kind !== "line" && kind !== "relay") relayOff();

    if (kind === "aperture") {
      // Arrival -> Signal: a narrow horizontal slit opens in the black scene and widens to full bleed
      const v = sm(clamp((h - .1) / .34)), e = sm(clamp((h - .46) / .42));
      vis.add(a.idx);
      setPanel(a, { sc: 1 + .06 * sm(clamp((h - .1) / .7)), dim: .55 * e });
      if (v > 0) {
        vis.add(b.idx);
        const bw = lerp(W * .36, W * .84, v), bh = lerp(3, H * .26, v);
        const slit = { x1: (W - bw) / 2, y1: (H - bh) / 2, x2: (W + bw) / 2, y2: (H + bh) / 2 };
        setPanel(b, { rect: lerpRect(slit, FULL(), e), c: 14 * v * (1 - e), edge: v * (1 - e) });
      } else setPanel(b, {});
      panAt(b, 0, { enter: e, zoom: 1 - e });
      reveal(a, .6 + .4 * introP, h);
      reveal(b, 0);
    } else if (kind === "carry") {
      // Signal -> About: Signal's text clears, then its nebula shrinks into the About inset
      const sw = .16;
      if (h < sw) {
        vis.add(a.idx); setPanel(a, {}); panAt(a, 1);
        reveal(a, 1, (h / sw) * .16, h / sw);
        aboutT = 0;
      } else {
        vis.add(b.idx); setPanel(b, {});
        aboutT = clamp((h - sw) / .6);
        reveal(a, 1, 1, 1);
      }
      reveal(b, h);
    } else if (kind === "open") {
      // About -> Work: the About inset becomes the Bhashify tile. It fades in over the inset at the
      // inset's own size and shape, travels to the centre while taking the cover's proportions,
      // then the violet stage opens to full bleed and the covers fan out.
      const q = sm(clamp((h - .12) / .45)), sA = 1 - .05 * q;
      vis.add(a.idx); setPanel(a, { sc: sA, dim: .6 * q });
      const o = sm(clamp((h - .06) / .14));                        // fade in on top of the inset
      const m = easeIO(clamp((h - .16) / .34));                    // travel: inset -> centre
      const x = sm(clamp((h - .48) / .26));                        // open to full bleed
      if (o > 0) {
        vis.add(b.idx);
        const ch = fanCW * .625, cx = W / 2, cy = fanY + ch / 2, mg = 22;
        const tile = { x1: cx - fanCW / 2 - mg, x2: cx + fanCW / 2 + mg + fanCW * .11, y1: cy - ch / 2 - mg, y2: cy + ch / 2 + mg };
        const tw = tile.x2 - tile.x1, tcx = (tile.x1 + tile.x2) / 2, tcy = (tile.y1 + tile.y2) / 2;
        // the inset's on-screen rectangle (About is scaling slightly around the screen centre)
        const sc = (v, c0) => c0 + (v - c0) * sA;
        const slotS = { x1: sc(slot.x1, W / 2), x2: sc(slot.x2, W / 2), y1: sc(slot.y1, H / 2), y2: sc(slot.y2, H / 2) };
        const target = lerpRect(slotS, tile, m);
        const S = (target.x2 - target.x1) / tw;
        const T = { x: (target.x1 + target.x2) / 2 - W / 2 - S * (tcx - W / 2), y: (target.y1 + target.y2) / 2 - H / 2 - S * (tcy - H / 2) };
        // clip in stage coordinates: starts with the inset's wide proportions, ends as the full tile
        const hs = tw * (slot.y2 - slot.y1) / Math.max(1, slot.x2 - slot.x1);
        const crop = lerpRect({ x1: tile.x1, x2: tile.x2, y1: tcy - hs / 2, y2: tcy + hs / 2 }, tile, m);
        const c = ((18 / Math.max(.05, S)) * (1 - m) + 26 * m) * (1 - x);
        setPanel(b, { tx: T.x * (1 - x), ty: T.y * (1 - x), sc: lerp(S, 1, x), rect: lerpRect(crop, FULL(), x), c, edge: o * (1 - x), op: o });
      } else setPanel(b, {});
      workSpread = sm(clamp((h - .62) / .28));
      reveal(a, 1, h);
      reveal(b, h);
    } else if (kind === "panel") {
      // Writing -> Contact: the full two-panel handoff
      const a1 = sm(clamp((h - .12) / .28)), a2 = sm(clamp((h - .38) / .52));
      vis.add(a.idx);
      setPanel(a, { ty: -a2 * H * 1.15 - a1 * H * .05, sc: 1 - .28 * a1, rx: 6 * a1, rz: -2.4 * a1, c: 64 * a1, edge: a1 * (1 - a2 * .6), dim: .3 * a2 });
      const b1 = sm(clamp((h - .25) / .37)), b2 = sm(clamp((h - .6) / .32));
      if (b1 > 0) {
        vis.add(b.idx);
        setPanel(b, { ty: (1 - b1) * H * 1.1 + (1 - b2) * H * .3, sc: .72 + .28 * b2, rx: -6 * (1 - b2), rz: 2.4 * (1 - b2), c: 64 * (1 - b2), edge: 1 - b2 });
      } else setPanel(b, {});
      spaceAt(b, { enter: b2 });
      reveal(a, 1, h);
      reveal(b, h);
    } else {
      // quiet boundaries: the outgoing panel lifts away, the next chapter opens from a line
      const a1 = sm(clamp((h - .12) / .28)), q2 = sm(clamp((h - .28) / .46));
      vis.add(a.idx);
      setPanel(a, { ty: -q2 * H * 1.2 - a1 * H * .04, sc: 1 - .16 * a1, rx: 3 * a1, rz: -1.2 * a1, c: 40 * a1, edge: a1 * (1 - q2 * .6), dim: .3 * q2 });
      const o = sm(clamp((h - .56) / .36));
      const lineY = kind === "relay" ? relayY : H / 2;
      if (o > 0) { vis.add(b.idx); setPanel(b, { clip: o >= 1 ? "none" : `inset(${((1 - o) * lineY).toFixed(1)}px 0 ${((1 - o) * (H - lineY)).toFixed(1)}px 0)` }); }
      else setPanel(b, {});
      const w = kind === "relay" ? sm(clamp((h - .2) / .38)) : sm(clamp((h - .36) / .2));
      const ro = 1 - sm(clamp((h - .86) / .14));
      relay.style.display = w > 0 && ro > 0 ? "block" : "none";
      relay.style.top = `${lineY - 1}px`;
      relay.style.opacity = ro.toFixed(3);
      relayBar.style.width = `${(w * 100).toFixed(2)}%`;
      relayBar.style.background = kind === "relay" ? "" : "var(--teal)";
      reveal(a, 1, h);
      reveal(b, h);
    }
    inner(a, {}); inner(b, {});
    show(vis);
    return h < .55 ? a.idx : b.idx;
  }
  function relayOff() { if (relay.style.display !== "none") relay.style.display = "none"; }

  // per-chapter content inside a visible stage
  function inner(s, { p } = {}) {
    if (s.bgimg && p !== undefined) setStyle(s.bgimg, s.cache, "bg", "transform", `translate3d(0,${(-p * .1 * H).toFixed(1)}px,0)`);
    if (s.id === "signal" && p !== undefined) panAt(s, panT(p));
    if (s.id === "contact" && p !== undefined) spaceAt(s, { p });
    if (s.id === "about") mediaAt(aboutT);
    if (s.id === "work") drawFan(s.cache.wp ?? 0, workSpread);
    if (s.id === "skills") skillsAt(s.cache.kp ?? 0);
    if (s.id === "writing") trackAt(s.cache.rp ?? 0);
    if (s.id === "arrival") wordmarkAt();
  }

  // Work fan: each project holds still for a reading interval between turns
  let lastSpread = -1;
  function fanIndex(p) {
    const n = projects.length, raw = clamp((p - .03) / .94) * (n - 1), k = Math.floor(raw), fr = raw - k;
    return k + (fr < .32 ? 0 : fr > .68 ? 1 : sm((fr - .32) / .36));
  }
  function drawFan(p, spread) {
    const f = fanIndex(p), cw = cards[0].offsetWidth || 400;
    const key = `${f.toFixed(4)}|${spread.toFixed(3)}|${cw}`;
    if (key !== drawFan._k) {
      drawFan._k = key;
      cards.forEach((card, i) => {
        const d = i - f, ad = Math.abs(d), s = spread;
        const tx = d * cw * (.035 + .565 * s), tz = -ad * cw * (.06 + .26 * s), ty = ad * ad * cw * .025 * s;
        const ry = clamp(-d * 24 * s, -70, 70), sc = 1 - Math.min(ad, 3) * (.03 + .03 * s);
        card.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        card.style.zIndex = 100 - Math.round(ad * 10);
        card.style.setProperty("--shade", Math.min(ad * .42, .62).toFixed(2));
        card.style.opacity = ad > 2.6 ? 0 : 1;
        card.classList.toggle("active", ad < .5);
        card.tabIndex = ad < 2.6 ? 0 : -1;
      });
    }
    const ac = Math.round(f);
    if (ac !== activeCard) { if (player.btn?.dataset.ctx === "fan") stopDemo(); activeCard = ac; renderInfo(ac); }
    lastSpread = spread;
  }
  function skillsAt(p) {
    const n = groups.length, gi = Math.min(n - 1, Math.floor(clamp((p - .02) / .9) * n));
    if (tkLock) {
      if (gi === tkLock.i || performance.now() - tkLock.t > 1600) tkLock = null; else return;
    }
    renderGroup(gi);
  }
  function trackAt(p) {
    const t = clamp((p - .08) / .8), v = `translate3d(${(-t * trackMax).toFixed(1)}px,0,0)`;
    if (track._v !== v) { track._v = v; track.style.transform = v; $("#track-fill").style.width = `${(t * 100).toFixed(2)}%`; }
  }
  let introP = 0, introStart = 0;
  function wordmarkAt() {}                                   // the wordmark is revealed by the tile intro below

  function updateFx() {
    const y = scrollY;
    let i = 0; for (let k = 0; k <= LAST; k++) if (y >= scenes[k].top - .5) i = k;
    const s = scenes[i], local = y - s.top;
    let cur = i;
    if (i === LAST || local <= s.hold || s.exit <= 0) {
      const p = s.hold > 0 ? clamp(local / s.hold) : 1;
      if (s.id === "work") s.cache.wp = p; if (s.id === "skills") s.cache.kp = p; if (s.id === "writing") s.cache.rp = p;
      workSpread = 1; aboutT = 1;
      setPanel(s, {});
      inner(s, { p });
      if (s.id === "signal") {
        const t = panT(p);
        reveal(s, .72 + .28 * clamp((t - .1) / .4), 0, 0, .84 + .16 * clamp((t - .74) / .26));
      } else reveal(s, s.id === "arrival" ? .6 + .4 * introP : 1, 0);
      show(new Set([i]));
      relayOff();
    } else {
      const h = clamp((local - s.hold) / s.exit), b = scenes[i + 1];
      // the arriving chapter shows its starting state; the leaving one its end state
      if (s.id === "work") s.cache.wp = 1; if (s.id === "skills") s.cache.kp = 1; if (s.id === "writing") s.cache.rp = 1;
      if (b.id === "work") b.cache.wp = 0; if (b.id === "skills") b.cache.kp = 0; if (b.id === "writing") b.cache.rp = 0;
      workSpread = 1; aboutT = 1;
      cur = handoff(s, b, h);
      if (s.id === "arrival") reveal(s, .6 + .4 * introP, h);
    }
    return { y, cur };
  }

  /* ---------- lite (phones): sections in normal flow with a short panel entrance ---------- */
  function updateLite() {
    const y = scrollY; let cur = 0;
    scenes.forEach((s, i) => {
      const top = flowTops[i] - y;
      if (top <= H * .45) cur = i;
      if (i === 0) { reveal(s, .6 + .4 * introP); wordmarkAt(); return; }
      if (s.id === "signal" && s.sky) {
        const t = clamp((H - top) / (H + s.el.offsetHeight)), e = .5 + .5 * t;   // shorter travel: lower nebula to the horizon
        setStyle(s.sky, s.cache, "sky", "transform", `translate3d(0,${(-e * (SKY_H - 1) * H).toFixed(1)}px,0)`);
        setStyle(s.stars, s.cache, "st", "transform", `translate3d(0,${(-e * (STARS_H - 1) * H).toFixed(1)}px,0)`);
      }
      const h = s.flowH || s.el.offsetHeight;
      if (top > H * 1.05 || top + h < -H * .2) return;
      // the next section arrives as an inset, tilted panel with clipped corners and an outline,
      // then straightens and opens to the full width as it reaches the top of the screen
      const e = sm(clamp((H - top) / (H * .85)));
      const tf = e >= 1 ? "none" : `translate3d(0,${((1 - e) * 30).toFixed(1)}px,0) rotate(${(-2.4 * (1 - e)).toFixed(3)}deg) scale(${(.88 + .12 * e).toFixed(4)})`;
      setStyle(s.stage, s.cache, "tf", "transform", tf);
      const ins = 14 * (1 - e), c = 30 * (1 - e);
      const r = { x1: ins, y1: 0, x2: W - ins, y2: h };
      setStyle(s.stage, s.cache, "cp", "clipPath", e >= 1 ? "none" : polyCSS(r, c));
      const eo = (1 - e).toFixed(3);
      if (s.cache.eo !== eo) { s.cache.eo = eo; s.edge.style.opacity = eo; if (e < 1) s.edgePath.setAttribute("d", polyPath(r, c)); }
      // the section underneath darkens as the new one covers it
      const prev = scenes[i - 1];
      setStyle(prev.dimmer, prev.cache, "dim", "opacity", Math.min(.55, 2.2 * e * (1 - e)).toFixed(3));   // peaks mid-handoff, clear at both ends
      reveal(s, clamp(e * 1.05), 0);
    });
    // project cards rise in one after another
    liteCards.forEach((k) => {
      const ct = k.top - y; if (ct > H * 1.1 || ct < -H) return;
      const e = sm(clamp((H * .98 - ct) / (H * .4)));
      setStyle(k.el, k.cache, "tf", "transform", e >= 1 ? "" : `translate3d(0,${((1 - e) * 48).toFixed(1)}px,0) scale(${(.94 + .06 * e).toFixed(4)})`);
      setStyle(k.el, k.cache, "op", "opacity", e >= 1 ? "" : (.15 + .85 * e).toFixed(3));
    });
    return { y, cur };
  }
  function updateFlow() {
    const y = scrollY; let cur = 0;
    scenes.forEach((s, i) => { if (flowTops[i] - y <= H * .45) cur = i; });
    return { y, cur };
  }

  /* ---------- HUD ---------- */
  let curCh = -1;
  const reticle = $("#reticle");
  function hud(y, cur) {
    reticle.style.top = `${clamp(y / docMax) * 100}%`;
    $("#read-y").textContent = `Y ${pad(Math.round(y), 5)}`;
    if (cur !== curCh) {
      curCh = cur;
      $("#read-ch").textContent = `CH ${pad(cur + 1)} / ${pad(scenes.length)}`;
      scramble($("#read-name"), scenes[cur].name);
      railLinks.forEach((a, i) => { a.classList.toggle("on", i === cur); if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    }
  }

  let dirty = true, lastY = -1;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!ready) return;
    if (introStart && introP < 1) { introP = clamp((now - introStart) / 1300); dirty = true; }
    const y = scrollY;
    if (!dirty && y === lastY) return;            // nothing moved: skip all work
    dirty = false; lastY = y;
    try {
      const r = MODE === "fx" ? updateFx() : MODE === "lite" ? updateLite() : updateFlow();
      hud(r.y, r.cur);
    } catch (err) {
      console.error("Motion disabled after an error:", err);
      fallback();
    }
  }
  function fallback() {                            // anything goes wrong: plain, readable page
    applyMode("flow"); MODE = "flow";
    flowTops = scenes.map((s) => s.el.offsetTop);
    docMax = Math.max(1, document.documentElement.scrollHeight - H);
  }

  /* ============================================================
     Navigation: anchors, Index, history, focus
     ============================================================ */
  const settleY = (s) => (MODE === "fx" ? (s.idx === 0 ? 0 : s.top + 1 + (s.id === "signal" ? s.hold * (PAN_END + .08) : 0)) : flowTops[s.idx]);
  function goTo(id, instant) {
    const s = S[id]; if (!s) return;
    scrollTo({ top: settleY(s), behavior: instant || REDUCE ? "auto" : "smooth" });
    dirty = true;
  }
  function currentSceneAt(y) {
    if (MODE !== "fx") { let c = 0; scenes.forEach((s, i) => { if (flowTops[i] - y <= H * .45) c = i; }); return c; }
    let i = 0; for (let k = 0; k <= LAST; k++) if (y >= scenes[k].top - .5) i = k;
    const s = scenes[i]; return y - s.top > s.hold + s.exit * .5 && i < LAST ? i + 1 : i;
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (!S[id]) return;
    e.preventDefault();
    const fromIndex = !!a.closest("#index");
    closeIndex(false);
    if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
    goTo(id, fromIndex);
    if (fromIndex || e.detail === 0) setTimeout(() => focusChapter(id), fromIndex ? 30 : 600);
  });
  addEventListener("popstate", () => { const id = location.hash.slice(1); goTo(S[id] ? id : "arrival", true); });
  function focusChapter(id) {
    const h = S[id].el.querySelector("h1, h2"); if (!h) return;
    h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
  }

  // keyboard focus moving into another chapter brings that chapter on screen
  document.addEventListener("focusin", (e) => {
    if (MODE !== "fx") return;
    const sc = e.target.closest(".scene"); if (!sc) return;
    const s = S[sc.id];
    const post = e.target.closest("#track .post");
    if (post && s.id === "writing") {
      const want = clamp((post.offsetLeft + post.offsetWidth / 2 - W / 2) / Math.max(1, trackMax));
      scrollTo({ top: s.top + (.08 + .8 * want) * s.hold, behavior: "auto" });
      $(".track-wrap").scrollLeft = 0;
      return;
    }
    const card = e.target.closest(".card");
    if (card) { scrollTo({ top: S.work.top + (.03 + .94 * (+card.dataset.i / (projects.length - 1))) * S.work.hold, behavior: "auto" }); return; }
    if (currentSceneAt(scrollY) !== s.idx) scrollTo({ top: settleY(s), behavior: "auto" });
  });

  // fan cards: pick a project directly
  cards.forEach((card, i) => {
    const go = () => { if (MODE !== "fx") return; scrollTo({ top: S.work.top + (.03 + .94 * (i / (projects.length - 1))) * S.work.hold + 1, behavior: REDUCE ? "auto" : "smooth" }); };
    card.addEventListener("click", go);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });

  // toolkit: a click wins over the scroll position until the scroll arrives
  $$("#tk-groups button").forEach((b) => b.addEventListener("click", () => {
    const i = +b.dataset.g;
    renderGroup(i);
    if (MODE !== "fx") return;
    tkLock = { i, t: performance.now() };
    const s = S.skills, p = .02 + .9 * ((i + .5) / groups.length);
    scrollTo({ top: s.top + p * s.hold, behavior: REDUCE ? "auto" : "smooth" });
  }));

  // index overlay with a focus trap; Escape returns focus to the button
  const indexEl = $("#index"), indexBtn = $("#index-btn");
  function openIndex() { indexEl.hidden = false; indexBtn.setAttribute("aria-expanded", "true"); indexBtn.textContent = "CLOSE"; $("a", indexEl).focus(); }
  function closeIndex(returnFocus = true) {
    if (indexEl.hidden) return;
    indexEl.hidden = true; indexBtn.setAttribute("aria-expanded", "false"); indexBtn.textContent = "INDEX";
    if (returnFocus) indexBtn.focus();
  }
  indexBtn.addEventListener("click", () => (indexEl.hidden ? openIndex() : closeIndex()));
  addEventListener("keydown", (e) => {
    if (indexEl.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeIndex(); return; }
    if (e.key === "Tab") {
      const f = [indexBtn, ...$$("a", indexEl)], i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (Math.abs(innerWidth - W) < 2 && Math.abs(innerHeight - H) < 2) return;
      // keep the reader in the same chapter at the same relative position
      const y = scrollY, c = currentSceneAt(y), s = scenes[c];
      const frac = MODE === "fx" ? (y - s.top) / Math.max(1, s.hold + s.exit) : 0;
      const ret = layout();
      const restore = () => scrollTo(0, MODE === "fx" ? s.top + frac * (s.hold + s.exit) : flowTops[c]);
      ret instanceof Promise ? ret.then(restore) : restore();
    }, 150);
  });

  if (document.fonts) {
    const relayout = () => { if (ready) { layout(); dirty = true; } };
    document.fonts.ready.then(relayout);
    document.fonts.addEventListener?.("loadingdone", relayout);
  }

  // read-only geometry for tests and debugging
  window.__chapters = () => ({ mode: MODE, H, scenes: scenes.map((s) => ({ id: s.id, top: s.top, hold: s.hold, exit: s.exit, flowTop: flowTops[s.idx] })) });

  /* ============================================================
     Boot: terminal progress, then the line settles into the frame
     ============================================================ */
  const paths = ["5H3NRON.SYS/BOOT/", "5H3NRON.SYS/RENDER/LIGHT/GLASS", "5H3NRON.SYS/SECTOR-07/SIGNAL/", "5H3NRON.SYS/MODELS/YOLO/WEIGHTS", "5H3NRON.SYS/ARCHIVE/WRITEUPS/APK", "5H3NRON.SYS/CORE/READY"];
  const deep = S[location.hash.slice(1)] ? location.hash.slice(1) : "";
  const MIN_T = REDUCE || deep ? 250 : 900;
  const t0 = performance.now();
  let shown = 0, target = 8, booted = false;
  const pctEl = $("#ld-pct"), fillEl = $("#ld-fill"), pathEl = $("#ld-path");
  const tick = setInterval(() => {
    shown = Math.min(target, clamp((performance.now() - t0) / MIN_T) * 100, shown + 6 + Math.random() * 8);
    pctEl.textContent = Math.floor(shown);
    fillEl.style.width = `${shown}%`;
    pathEl.textContent = paths[Math.min(paths.length - 1, Math.floor(shown / (100 / paths.length)))];
    if (shown >= 100 && booted) { clearInterval(tick); finish(); }
  }, 50);

  const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = src; });
  const timeout = (ms) => new Promise((res) => setTimeout(res, ms));
  Promise.race([
    Promise.all([document.fonts.load("900 100px Unbounded").catch(() => {}), document.fonts.ready, loadImg("assets/logo.png"), loadImg(`assets/bg/glass-${innerWidth * Math.min(devicePixelRatio || 1, 2) > 1300 ? 2560 : 1280}.jpg`)]),
    timeout(3500)                                            // slow or failed media never blocks the page
  ]).then(() => { target = 70; return layout(); })
    .catch((err) => { console.error("Layout failed, showing the plain page:", err); fallback(); })
    .finally(() => { target = 100; booted = true; });
  setTimeout(() => {                                         // watchdog: the loader can never hang
    if (ready) return;
    if (!booted) { console.warn("Boot took too long, showing the page anyway"); try { layout(); } catch { fallback(); } }
    target = 100; booted = true; shown = 100;
  }, 6000);

  // glyph shapes the tiles take while they travel (bar, plus, dash, twin bars, dot, tee)
  function rr(c, x, y, w, h, r) { if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function glyph(c, cx, cy, sz, shape) {
    const t = sz * .28, l = sz * .9;
    switch (shape) {
      case 0: rr(c, cx - t / 2, cy - l / 2, t, l, t / 2); break;
      case 1: rr(c, cx - t / 2, cy - l / 2, t, l, t / 2); rr(c, cx - l / 2, cy - t / 2, l, t, t / 2); break;
      case 2: rr(c, cx - l / 2, cy - t / 2, l, t, t / 2); break;
      case 3: rr(c, cx - sz * .4, cy - l / 2, t * .85, l, t / 2); rr(c, cx + sz * .4 - t * .85, cy - l / 2, t * .85, l, t / 2); break;
      case 4: c.moveTo(cx + sz * .3, cy); c.arc(cx, cy, sz * .3, 0, Math.PI * 2); break;
      default: rr(c, cx - l / 2, cy - l / 2, l, t, t / 2); rr(c, cx - t / 2, cy - l / 2, t, l, t / 2);
    }
  }
  function tileIntro(done) {
    const wm = $("#wordmark"), span = wm.firstElementChild;
    const r = span.getBoundingClientRect(), fs = parseFloat(getComputedStyle(wm).fontSize);
    if (!r.width || !fs) { done(); return; }
    const font = `900 ${fs}px Unbounded`, ls = `${(-.01 * fs).toFixed(2)}px`, tx0 = r.left + r.width / 2;
    const setText = (ctx) => { ctx.font = font; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; if ("letterSpacing" in ctx) ctx.letterSpacing = ls; };
    // put the canvas text on the same baseline the browser uses: with line-height 1 the font's
    // ascent + descent are centred in the line box, and the baseline sits one ascent below that
    const probe = document.createElement("canvas").getContext("2d"); setText(probe);
    const fm = probe.measureText("5H3NR0N"), fA = fm.fontBoundingBoxAscent || fs * .9, fD = fm.fontBoundingBoxDescent || fs * .25;
    const ty0 = r.top + (r.height - (fA + fD)) / 2 + fA;
    // where the letters are: rasterise the word at its real size and position
    const off = document.createElement("canvas"); off.width = W; off.height = H;
    const o = off.getContext("2d", { willReadFrequently: true });
    setText(o); o.fillStyle = "#fff"; o.fillText("5H3NR0N", tx0, ty0);
    const data = o.getImageData(0, 0, W, H).data;
    const g = Math.max(8, Math.round(fs / 10));
    const tiles = [];
    for (let y = Math.floor(r.top - g); y < r.bottom + g; y += g) for (let x = Math.floor(r.left - g); x < r.right + g; x += g) {
      const cx = x + g / 2, cy = y + g / 2;
      if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
      if (data[((cy | 0) * W + (cx | 0)) * 4 + 3] > 90) tiles.push({ tx: cx, ty: cy });
    }
    if (!tiles.length) { done(); return; }
    const lx1 = W * .22, lx2 = W * .78, ly = H * .5;
    const minX = Math.min(...tiles.map((t) => t.tx)), spanX = Math.max(1, Math.max(...tiles.map((t) => t.tx)) - minX);
    tiles.forEach((t) => {
      const u = (t.tx - minX) / spanX;
      t.sx = lx1 + (lx2 - lx1) * Math.random(); t.sy = ly;                     // where it leaves the progress line
      t.px = W * (.04 + .92 * Math.random()); t.py = H * (.08 + .84 * Math.random());   // where it roams on the page
      t.ph = Math.random() * Math.PI * 2; t.amp = 12 + Math.random() * 40;     // gentle drift while roaming
      t.b = Math.random() * .07;                                                 // burst stagger
      t.d = .42 + .2 * u + Math.random() * .04;                                  // return: left letters first; every tile lands by 92%
      t.spin = (Math.random() - .5) * 9; t.shape = (Math.random() * 6) | 0;
    });
    const mk = () => { const cv = document.createElement("canvas"); cv.width = W * DPR; cv.height = H * DPR; const x = cv.getContext("2d"); x.setTransform(DPR, 0, 0, DPR, 0, 0); return [cv, x]; };
    const [cv, c] = mk(), [layer, lc] = mk();
    cv.className = "intro-cv"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
    setText(lc);
    const DUR = 2800, t0 = performance.now();
    wm.style.opacity = 0;
    const tileAt = (t, T) => {
      // burst from the line to the roaming spot, drift there, then return to the letter
      const bq = easeOut(clamp((T - .02 - t.b) / .22));
      const drift = clamp((T - .1) / .5);
      let x = t.sx + (t.px - t.sx) * bq + Math.sin(T * 9 + t.ph) * t.amp * drift;
      let y = t.sy + (t.py - t.sy) * bq + Math.cos(T * 7 + t.ph) * t.amp * .6 * drift;
      const q = clamp((T - t.d) / .26), e = easeIO(q);
      x += (t.tx - x) * e; y += (t.ty - y) * e;
      return { x, y, q, rot: t.spin * (1 - e) * bq };
    };
    const step = (now) => {
      const T = clamp((now - t0) / DUR);
      c.clearRect(0, 0, W, H);
      const lineA = 1 - clamp(T / .06);
      if (lineA > 0) { c.globalAlpha = lineA; c.fillStyle = "#eceaf6"; c.fillRect(lx1, ly, lx2 - lx1, 1); c.globalAlpha = 1; }
      // in flight: small rotating glyphs
      c.fillStyle = "#eceaf6";
      lc.setTransform(DPR, 0, 0, DPR, 0, 0); lc.globalCompositeOperation = "source-over"; lc.clearRect(0, 0, W, H); lc.fillStyle = "#eceaf6";
      const M = sm(clamp((T - .86) / .1));                       // melt: once all blocks have landed, they grow and merge
      lc.beginPath();
      for (const t of tiles) {
        const p = tileAt(t, T);
        if (p.q >= 1) { const z = g * (1 + .8 * M); lc.rect(p.x - z / 2, p.y - z / 2, z, z); continue; }
        const sz = g * (.45 + .45 * Math.min(1, T * 4)) * (1 + .2 * p.q);
        c.setTransform(DPR, 0, 0, DPR, p.x * DPR, p.y * DPR); c.rotate(p.rot);
        c.beginPath(); if (p.q > .8) rr(c, -sz / 2, -sz / 2, sz, sz, sz * .2); else glyph(c, 0, 0, sz, t.shape); c.fill();
      }
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      lc.fill();
      if (M > 0) { lc.globalAlpha = M; lc.fillText("5H3NR0N", tx0, ty0); lc.globalAlpha = 1; }
      // landed blocks are shaped by the real letterforms, so they become the letters rather than sit next to them
      lc.globalCompositeOperation = "destination-in"; lc.fillText("5H3NR0N", tx0, ty0); lc.globalCompositeOperation = "source-over";
      c.drawImage(layer, 0, 0, W, H);
      const swap = clamp((T - .96) / .04);                          // identical shapes: the HTML letters take over
      wm.style.opacity = swap.toFixed(3);
      cv.style.opacity = (1 - swap).toFixed(3);
      if (T < 1) requestAnimationFrame(step);
      else { cv.remove(); wm.style.opacity = ""; done(); }
    };
    requestAnimationFrame(step);
  }

  function finish() {
    const loader = $("#loader");
    ready = true; dirty = true;
    if (deep) { goTo(deep, true); introP = 1; }
    else scrollTo(0, 0);
    document.body.classList.remove("is-loading");
    if (REDUCE || MODE === "flow" || deep) { loader.classList.add("done"); introP = 1; }
    else {
      // the loader clears and its progress line dissolves into tiles that build the wordmark;
      // name, focus areas, coordinates and "Scroll to enter" settle in as the letters land
      loader.classList.add("done");
      introStart = performance.now() + 2500;
      const fontReady = !document.fonts || document.fonts.check("900 100px Unbounded");
      if (fontReady) { try { tileIntro(() => {}); } catch (err) { console.error(err); $("#wordmark").style.opacity = ""; } }
    }
    if (deep) setTimeout(() => focusChapter(deep), 50);
    requestAnimationFrame(frame);
  }
})();
