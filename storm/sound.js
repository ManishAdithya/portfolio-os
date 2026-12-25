/* The sound of the storm: rain, wind and thunder, all made here from noise. No recordings.
   Browsers only allow sound after a click, tap or key press, so site.js calls start() on the first one. */
const rnd = (a, b) => a + Math.random() * (b - a);
const buffer = (ctx, sec, ch, fill) => { const n = Math.floor(sec * ctx.sampleRate), b = ctx.createBuffer(ch, n, ctx.sampleRate); for (let c = 0; c < ch; c++) fill(b.getChannelData(c), n, ctx.sampleRate); return b; };
// noise that loops without a click: the end is faded into the start
const seamless = (make) => (d, n, sr) => { const f = Math.floor(sr * 0.6), t = new Float32Array(n + f); make(t, n + f, sr); for (let i = 0; i < n; i++) d[i] = t[i]; for (let i = 0; i < f; i++) { const k = i / f; d[i] = t[i] * Math.sqrt(k) + t[n + i] * Math.sqrt(1 - k); } };
const pink = (d, n) => { let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = 0.99765 * a + w * 0.099046; b = 0.963 * b + w * 0.2965164; c = 0.57 * c + w * 1.0526913; d[i] = (a + b + c + w * 0.1848) * 0.16; } };
const brown = (d, n) => { let a = 0; for (let i = 0; i < n; i++) { a = (a + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = a * 3.2; } };
const drops = (d, n, sr) => { for (let k = 0; k < (n / sr) * 46; k++) { const s = Math.floor(Math.random() * n), f = rnd(1300, 4600), a = rnd(0.02, 0.13) * Math.random(), l = Math.floor(sr * rnd(0.008, 0.03)); for (let i = 0; i < l && s + i < n; i++) d[s + i] += Math.sin((i / sr) * 6.283 * f * (1 + (i / l) * 0.35)) * a * Math.exp((-5 * i) / l); } };
// one roll of thunder: a rumble made of many overlapping claps
const roll = (d, n, sr) => { brown(d, n); const claps = [[0, 1, 0.9]]; for (let t = 0.12; t < 3.4; t += rnd(0.12, 0.55)) claps.push([t, rnd(0.25, 0.95) * Math.exp(-t * 0.42), rnd(0.35, 1.3)]); for (let i = 0; i < n; i++) { const t = i / sr; let e = 0; for (const [s, a, l] of claps) if (t > s) e += a * Math.min(1, (t - s) / 0.018) * Math.exp(-(t - s) / l); d[i] *= e * 0.8 * Math.min(1, (n - i) / (sr * 0.8)); } };
// the crack of a near strike: a ragged burst of short snaps
const crack = (d, n, sr) => { const snaps = [[0, 1]]; for (let t = 0.008; t < 0.34; t += rnd(0.01, 0.05)) snaps.push([t, rnd(0.15, 0.8) * Math.exp(-t * 7)]); for (let i = 0; i < n; i++) { const t = i / sr; let e = 0; for (const [s, a] of snaps) if (t > s) e += a * Math.exp(-(t - s) / 0.014); d[i] = (Math.random() * 2 - 1) * Math.min(1, e); } };

const breath = () => new Promise((r) => setTimeout(r, 20)); // each piece is made on its own, so the picture never stalls
export async function makeStorm(ctx) {
  const out = ctx.createGain(), limit = ctx.createDynamicsCompressor(); out.gain.value = 0; limit.threshold.value = -9; limit.ratio.value = 12; limit.attack.value = 0.002; limit.release.value = 0.3; out.connect(limit).connect(ctx.destination);
  const node = (type, f, q = 0.7) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; }, gain = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const loop = (buf, ...chain) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; let a = s; for (const n of chain) a = a.connect(n); a.connect(out); s.start(); };
  const slow = (param, hz, depth) => { const o = ctx.createOscillator(), g = gain(depth); o.frequency.value = hz; o.connect(g).connect(param); o.start(); };
  const rain = gain(0.42), wind = gain(0.3), howl = node('bandpass', 330, 1.4);
  loop(buffer(ctx, 7, 2, seamless(pink)), node('highpass', 420), node('lowpass', 6800), rain); await breath(); loop(buffer(ctx, 5, 2, drops), node('highpass', 900), gain(0.5)); await breath(); loop(buffer(ctx, 9, 2, seamless(brown)), howl, wind);
  slow(rain.gain, 0.07, 0.09); slow(wind.gain, 0.053, 0.16); slow(howl.frequency, 0.031, 150);
  await breath(); const hall = ctx.createConvolver(); hall.buffer = buffer(ctx, 3.6, 2, (d, n, sr) => { let a = 0; for (let i = 0; i < n; i++) { const t = i / sr; a += (Math.random() * 2 - 1 - a) * (0.5 * Math.exp(-t * 1.4) + 0.04); d[i] = a * Math.exp(-t * 1.5) * Math.min(1, t / 0.02); } }); hall.connect(gain(0.7)).connect(out); const send = gain(0.55); send.connect(hall);
  const rolls = []; for (let i = 0; i < 3; i++) { await breath(); rolls.push(buffer(ctx, 5.5, 1, roll)); } await breath(); const cracks = [0, 1].map(() => buffer(ctx, 0.6, 1, crack)), curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 2.2)); let busy = -9;
  /* side: -1 left to 1 right. near: 0 far away to 1 overhead */
  function thunder(side = 0, near = 0.3, force) {
    const now = ctx.currentTime; if (!force && now - busy < 2.6) return; busy = now; const at = now + 0.05 + (1 - near) * rnd(0.5, 1.5), pan = ctx.createStereoPanner(); pan.pan.value = Math.max(-0.8, Math.min(0.8, side)); pan.connect(out); pan.connect(send);
    const s = ctx.createBufferSource(), lp = node('lowpass', 200, 0.5), fat = ctx.createWaveShaper(), g = gain(0.35 + near * 0.75); s.buffer = rolls[Math.floor(Math.random() * 3)]; s.playbackRate.value = rnd(0.82, 1.15); fat.curve = curve; lp.frequency.setValueAtTime(260 + near * 1700, at); lp.frequency.exponentialRampToValueAtTime(130 + near * 60, at + 2.2); s.connect(fat).connect(lp).connect(g).connect(pan); s.start(at); s.onended = () => setTimeout(() => pan.disconnect(), 4000);
    if (near > 0.55) { const c = ctx.createBufferSource(); c.buffer = cracks[Math.floor(Math.random() * 2)]; c.playbackRate.value = rnd(0.7, 1.1); c.connect(node('highpass', 500)).connect(node('lowpass', 7500)).connect(gain((near - 0.4) * 2)).connect(pan); c.start(at); }
  }
  await breath(); const hiss = buffer(ctx, 3, 1, pink);
  /* the dragon's voice: two rough low notes and a lot of breath, shaped by a throat that opens and closes */
  function voice(kind) {
    const t = ctx.currentTime + 0.02, L = { growl: 1.9, roar: 2.6, fire: 2.3 }[kind], g = gain(0.0001), end = t + L; g.connect(out); g.connect(send); setTimeout(() => g.disconnect(), (L + 4) * 1000);
    const env = (...p) => p.forEach(([at, v], i) => (i ? g.gain.exponentialRampToValueAtTime(v, t + at) : g.gain.setValueAtTime(v, t + at)));
    const air = ctx.createBufferSource(); air.buffer = hiss; air.start(t); air.stop(end);
    if (kind === 'fire') { const f = node('lowpass', 300, 0.6); f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(3200, t + 0.5); f.frequency.exponentialRampToValueAtTime(240, end); env([0, 0.0001], [0.35, 1.5], [1.1, 1.1], [L, 0.0001]); const flick = gain(0.8); slowUntil(flick.gain, 13, 0.25, t, end); air.connect(f).connect(flick).connect(g); return; }
    const big = kind === 'roar', fat = ctx.createWaveShaper(), mix = gain(1), grit = gain(0.6); fat.curve = curve; slowUntil(grit.gain, big ? 31 : 19, 0.4, t, end); env([0, 0.0001], [big ? 0.12 : 0.7, big ? 1.35 : 0.8], [L * 0.55, big ? 1.05 : 0.7], [L, 0.0001]);
    for (const [hz, v] of big ? [[74, 0.5], [111, 0.35], [49, 0.5]] : [[41, 0.5], [55, 0.3]]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz * 0.8, t); o.frequency.exponentialRampToValueAtTime(hz * (big ? 1.5 : 1.08), t + L * 0.22); o.frequency.exponentialRampToValueAtTime(hz * 0.62, end); o.connect(gain(v)).connect(mix); o.start(t); o.stop(end); }
    air.connect(gain(big ? 1.5 : 0.5)).connect(mix); mix.connect(grit).connect(fat);
    for (const [a, b, q, v] of big ? [[320, 760, 2.2, 1], [900, 1750, 3, 0.55], [140, 170, 1, 0.9]] : [[170, 260, 2, 1], [90, 110, 1, 0.8]]) { const f = node('bandpass', a, q); f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + L * 0.25); f.frequency.exponentialRampToValueAtTime(a * 0.8, end); fat.connect(f).connect(gain(v)).connect(g); }
  }
  const slowUntil = (param, hz, depth, t, end) => { const o = ctx.createOscillator(); o.frequency.value = hz; o.connect(gain(depth)).connect(param); o.start(t); o.stop(end); };
  return { thunder, voice, last: () => ctx.currentTime - busy, level: (v, sec = 0.6) => { const g = out.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + sec); } };
}

const KEY = 'storm-sound', VOLUME = 0.55;
export function soundSwitch(button) {
  let ctx, storm, making, on = false, quiet = false, timer; const wanted = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } }, keep = (v) => { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch {} };
  let waiting = wanted(); // on by default: shown as on, and it starts at the first moment the browser allows sound
  const show = () => { const lit = on || waiting; button.setAttribute('aria-pressed', lit); button.title = lit ? 'Turn the storm sound off' : 'Turn the storm sound on'; }, apply = () => storm?.level(on && !quiet && !document.hidden ? VOLUME : 0, on ? 0.8 : 0.25);
  const far = () => { timer = setTimeout(() => { if (on && !quiet && !document.hidden && storm.last() > 11) storm.thunder(rnd(-0.7, 0.7), rnd(0, 0.25)); far(); }, rnd(4000, 9000)); };
  async function start() { if (on) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) { button.hidden = true; return; } try { ctx ||= new A(); await ctx.resume(); if (ctx.state !== 'running') return; storm = await (making ||= makeStorm(ctx)); if (on || !wanted()) return; on = true; clearTimeout(timer); far(); show(); apply(); } catch (e) { if (e.name !== 'NotAllowedError') console.warn('The storm sound could not start:', e); } }
  function stop() { on = false; clearTimeout(timer); show(); apply(); setTimeout(() => { if (!on) ctx?.suspend(); }, 400); }
  button.addEventListener('click', () => { if (on || waiting) { keep(false); waiting = false; stop(); } else { keep(true); waiting = true; show(); start(); } }); show();
  const first = (e) => { if (!wanted()) return off(); if (e.target.closest?.('#sound') || ['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(e.key)) return; waiting = true; start().then(() => on && off()); }, off = () => ['pointerdown', 'pointerup', 'click', 'keydown', 'touchend'].forEach((t) => removeEventListener(t, first)); ['pointerdown', 'pointerup', 'click', 'keydown', 'touchend'].forEach((t) => addEventListener(t, first));
  document.addEventListener('visibilitychange', () => { if (!on) return; apply(); if (document.hidden) setTimeout(() => document.hidden && ctx.suspend(), 900); else ctx.resume().then(apply); });
  // made ready behind the loading screen, silent until the browser allows it
  const prepare = async () => { const A = window.AudioContext || window.webkitAudioContext; if (ctx || !A || !wanted()) return; try { ctx = new A(); await (making ||= makeStorm(ctx)); } catch (e) { ctx = making = undefined; } };
  return { prepare, begin: async () => { if (wanted()) await start(); }, blocked: () => waiting && !on && !button.hidden, strike: (side, near, force) => { if (on && !quiet && !document.hidden) storm.thunder(side, near, force); }, voice: (kind) => { if (on && !quiet && !document.hidden) storm.voice(kind); }, hush: (q) => { quiet = q; apply(); }, state: () => ({ on, ctx: ctx?.state, quiet }) };
}
