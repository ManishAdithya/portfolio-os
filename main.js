/* Fills every section from content.js, then wires up the star field, nav, filters and reveals. */
(function () {
  const P = window.PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hero ---------- */
  $("#hero-title").innerHTML = `I am Manish Adithya<br><span class="grad">Applied machine learning and software development</span>`;
  $("#hero-lede").textContent = "Final year Computer Science student at Amrita Vishwa Vidyapeetham. I build machine learning systems for real problems and am also into security.";
  const live = P.projects.filter((p) => p.links && p.links.live).length;
  $("#hero-meta").innerHTML = [
    P.status ? `<span class="live">${esc(P.status)}</span>` : "",
    `<span><i class="ti ti-map-pin"></i>${esc(P.location)}</span>`,
    `<span><i class="ti ti-rocket"></i>${P.projects.length} projects, ${live} live</span>`,
    P.blog && P.blog.posts.length ? `<span><i class="ti ti-shield-lock"></i>${P.blog.posts.length} security write-ups</span>` : ""
  ].join("");

  /* ---------- About ---------- */
  $("#about-text").innerHTML = P.about.map((t) => `<p>${esc(t)}</p>`).join("");
  const edu = P.education[0];
  $("#facts").innerHTML = P.facts.map(([k, v]) => `<div class="fact"><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join("") +
    (edu ? `<div class="fact wide"><small>Education</small><b>${esc(edu.degree)}<br><span style="color:var(--muted);font-weight:400">${esc(edu.school)}</span></b></div>` : "");

  /* ---------- Projects: ones with a live demo first ---------- */
  const order = [...P.projects].sort((a, b) => (b.links.demo ? 1 : 0) - (a.links.demo ? 1 : 0));
  $("#work-sub").textContent = `${P.projects.length} projects across LLMs, computer vision and full-stack web. ${live} of them are live.`;
  const firstSentences = (t, n) => ((t.match(/[^.!?]+[.!?]+(\s|$)/g) || [t]).slice(0, n).join("")).trim();
  $("#projects").innerHTML = order.map((p, i) => {
    const media = p.links.demo
      ? `<img src="${esc(p.links.demo)}" alt="${esc(p.title)} demo" loading="lazy" decoding="async">`
      : p.image
        ? `<img class="still" src="${esc(p.image)}" alt="${esc(p.title)} screenshot" loading="lazy" decoding="async">`
        : `<div class="ph"><i class="ti ti-${esc(p.icon)}"></i><span>${esc(p.title)}</span></div>`;
    const links = [
      p.links.live ? `<a class="main" href="${esc(p.links.live)}" target="_blank" rel="noopener"><i class="ti ti-external-link"></i> Visit the website</a>` : "",
      p.links.code ? `<a href="${esc(p.links.code)}" target="_blank" rel="noopener"><i class="ti ti-brand-github"></i> Source code</a>` : ""
    ].join("");
    return `<article class="feat ${i % 2 ? "flip" : ""}">
      <div class="shot reveal"><div class="in">${media}</div></div>
      <div class="reveal">
        <div class="num">${String(i + 1).padStart(2, "0")} / ${String(order.length).padStart(2, "0")}</div>
        <h3>${esc(p.title)}</h3>
        <p class="tag">${esc(p.tagline)}</p>
        <p class="desc">${esc(firstSentences(p.description, 2))}</p>
        <div class="chips">${p.tech.slice(0, 7).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        ${p.highlights && p.highlights.length ? `<details class="more-info"><summary>Highlights <i class="ti ti-chevron-down"></i></summary><ul>${p.highlights.map((h) => `<li><i class="ti ti-point-filled"></i><span>${esc(h)}</span></li>`).join("")}</ul></details>` : ""}
        <div class="plinks">${links}</div>
      </div>
    </article>`;
  }).join("");

  /* ---------- Skills ---------- */
  const groupIcon = { "Languages": "code", "AI / ML": "brain", "Frameworks": "stack-2", "Databases and tools": "database", "Security": "shield-lock" };
  const groups = [...new Set(P.skills.map((s) => s.group))];
  $("#skill-grid").innerHTML = groups.map((g) => `<div class="sk reveal"><h3><i class="ti ti-${groupIcon[g] || "sparkles"}"></i>${esc(g)}</h3>
    <div class="chips">${P.skills.filter((s) => s.group === g).map((s) => `<span>${esc(s.name)}</span>`).join("")}</div></div>`).join("");

  /* ---------- Writing ---------- */
  const B = P.blog;
  if (!B || !B.posts.length) $("#writing").remove();
  else {
    const kinds = [...new Set(B.posts.map((b) => b.kind).filter(Boolean))];
    $("#filters").innerHTML = [`<button class="on" data-k="">All</button>`, ...kinds.map((k) => `<button data-k="${esc(k)}">${esc(k)}</button>`)].join("");
    $("#posts").innerHTML = B.posts.map((b) => `<a class="post reveal" data-k="${esc(b.kind)}" href="${esc(b.url)}" target="_blank" rel="noopener">
      ${b.image ? `<div class="img"><img src="${esc(b.image)}" alt="" loading="lazy" referrerpolicy="no-referrer"></div>` : ""}
      <div class="t"><span class="k">${esc(b.kind)}${b.minutes ? ` · ${b.minutes} min read` : ""}</span><b>${esc(b.title)}</b><p>${esc(b.summary)}</p></div></a>`).join("");
    $("#posts").querySelectorAll(".img img").forEach((img) => img.addEventListener("error", () => img.parentElement.remove()));
    $("#filters").addEventListener("click", (e) => {
      const btn = e.target.closest("button"); if (!btn) return;
      $("#filters").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === btn));
      $("#posts").querySelectorAll(".post").forEach((p) => { p.hidden = !!btn.dataset.k && p.dataset.k !== btn.dataset.k; });
    });
    $("#more").href = B.url;
  }

  /* ---------- Contact ---------- */
  $("#mail-btn").href = "mailto:" + P.email;
  $("#mail-txt").textContent = P.email;
  $("#socials").innerHTML = P.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}" title="${esc(s.label)}"><i class="ti ti-${esc(s.icon)}"></i></a>`).join("");
  $("#copy-btn").addEventListener("click", async () => {
    const label = $("#copy-btn span");
    try { await navigator.clipboard.writeText(P.email); label.textContent = "Copied!"; }
    catch { label.textContent = P.email; }
    setTimeout(() => (label.textContent = "Copy email"), 2000);
  });
  $("#foot-name").textContent = `© ${P.name}`;

  /* ---------- Nav: solid on scroll, active section, phone menu ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const navLinks = [...document.querySelectorAll(".links a")];
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));
  const menu = $("#menu"), menuBtn = $("#menu-btn");
  const setMenu = (open) => { menu.hidden = !open; menuBtn.setAttribute("aria-expanded", open); menuBtn.innerHTML = `<i class="ti ti-${open ? "x" : "menu-2"}"></i>`; };
  menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Reveal on scroll ---------- */
  const rev = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); rev.unobserve(en.target); }
  }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el, i) => { el.style.transitionDelay = (el.closest(".hero") ? i * 90 : 0) + "ms"; rev.observe(el); });

  /* ---------- Page background: small stars that drift at three depths as you scroll ---------- */
  (function space() {
    const cv = $("#space"); if (!cv) return;
    const g = cv.getContext("2d");
    const LAYERS = [ // parallax speed (share of scroll), density, size, brightness
      { speed: .06, per: 9000, r: [.35, .7], a: [.25, .55] },
      { speed: .16, per: 16000, r: [.5, .95], a: [.35, .75] },
      { speed: .32, per: 30000, r: [.8, 1.4], a: [.5, .95] }
    ];
    let W = 0, H = 0, K = 1, stars = [], drawn = -1;
    const rnd = (a, b) => a + Math.random() * (b - a);
    function build() {
      K = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      cv.width = W * K; cv.height = H * K;
      stars = LAYERS.flatMap((L) => Array.from({ length: Math.round(W * H / L.per) }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: rnd(...L.r), a: rnd(...L.a), s: L.speed,
        tw: Math.random() * 6.28, sp: rnd(.5, 1.8), tint: Math.random() < .18 ? (Math.random() < .5 ? "190,205,255" : "255,226,205") : "255,255,255"
      })));
      drawn = -1;
    }
    function draw(t) {
      g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, W, H);
      const sy = scrollY;
      for (const s of stars) {
        const y = ((s.y - sy * s.s) % H + H) % H;                // wrap: the field never runs out
        const a = s.a * (reduced ? 1 : .7 + .3 * Math.sin(t / 1000 * s.sp + s.tw));
        g.fillStyle = `rgba(${s.tint},${a.toFixed(3)})`;
        g.beginPath(); g.arc(s.x, y, s.r, 0, 6.2832); g.fill();
      }
    }
    let last = 0;
    function loop(t) {
      requestAnimationFrame(loop);
      if (document.hidden) return;
      // twinkle at ~20 fps; redraw at once when the page scrolls
      if (drawn === scrollY && t - last < 50) return;
      last = t; drawn = scrollY; draw(t);
    }
    build(); draw(0);
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { build(); draw(performance.now()); }, 200); });
    requestAnimationFrame(loop);
  })();

  /* ---------- Star field: twinkling stars, slow drift, the odd shooting star ---------- */
  const cv = $("#stars"), g = cv.getContext("2d");
  let W = 0, H = 0, K = 1, stars = [], shoot = null, last = 0;
  function build() {
    K = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * K; cv.height = H * K;
    const n = Math.round(W * H / 2600);
    stars = Array.from({ length: n }, () => {
      const z = Math.random();
      return { x: Math.random() * W, y: Math.random() * H, r: z < .9 ? .4 + z * .7 : 1.1 + Math.random() * .9, a: .3 + Math.random() * .7,
        tw: Math.random() * Math.PI * 2, sp: .4 + Math.random() * 1.6, drift: .02 + z * .08, hue: Math.random() < .15 ? (Math.random() < .5 ? "200,215,255" : "255,225,200") : "255,255,255" };
    });
  }
  function frame(t) {
    g.setTransform(K, 0, 0, K, 0, 0);
    g.clearRect(0, 0, W, H);
    for (const s of stars) {
      if (!reduced) { s.x -= s.drift; if (s.x < -2) s.x = W + 2; }
      const a = s.a * (reduced ? 1 : .65 + .35 * Math.sin(t / 1000 * s.sp + s.tw));
      g.fillStyle = `rgba(${s.hue},${a.toFixed(3)})`;
      g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill();
      if (s.r > 1.4) { g.fillStyle = `rgba(${s.hue},${(a * .15).toFixed(3)})`; g.beginPath(); g.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2); g.fill(); }
    }
    if (!reduced) {
      if (!shoot && Math.random() < .004) shoot = { x: W * (.3 + Math.random() * .7), y: H * Math.random() * .4, vx: -(7 + Math.random() * 5), vy: 2.5 + Math.random() * 2, life: 1 };
      if (shoot) {
        const { x, y, vx, vy } = shoot, grad = g.createLinearGradient(x, y, x - vx * 12, y - vy * 12);
        grad.addColorStop(0, `rgba(255,255,255,${shoot.life})`); grad.addColorStop(1, "rgba(255,255,255,0)");
        g.strokeStyle = grad; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - vx * 12, y - vy * 12); g.stroke();
        shoot.x += vx; shoot.y += vy; shoot.life -= .018;
        if (shoot.life <= 0 || shoot.x < -100) shoot = null;
      }
    }
  }
  let heroVisible = true;
  new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe($(".hero"));
  function loop(t) {
    requestAnimationFrame(loop);
    if (!heroVisible || document.hidden || t - last < 33) return; // ~30 fps, only while the hero is on screen
    last = t; frame(t);
  }
  build(); frame(0);
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { build(); frame(performance.now()); }, 200); });
  if (!reduced) requestAnimationFrame(loop);
})();
