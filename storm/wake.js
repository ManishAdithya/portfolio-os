/* "Wake the dragon". The storm goes black and his eyes shut. They snap open, he draws back, lunges at the screen,
   roars, and breathes storm fire over the page. Then the fire clears, he settles, and the name burns back in.
   Every value here is worked out from the time alone; scene.js applies it. Times are in seconds. */
const { sin, cos, min, max, exp, PI } = Math, sat = (x) => min(1, max(0, x)), ss = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); }, out = (a, b, x) => 1 - (1 - sat((x - a) / (b - a))) ** 3;
const SHUT = 0.45, OPEN = 1.25, LUNGE = 2.05, FIRE = 2.6, CALM = 3.75, NAME = 4.5, END = 5.9;
export function makeWake({ hit, flash, sound, shake, reveal }) {
  const done = new Set(), once = (t, at, f) => { if (t >= at && !done.has(at)) { done.add(at); f(); } };
  const s = { lid: 0, light: 1, rain: 1, eye: 1, ahead: 0, face: 0, close: 0, jaw: 0, fire: 0, burn: 0, name: 1, scale: 0, rx: 0, ry: 0 };
  return { end: END, state: s, step(t) {
    const back = ss(OPEN + 0.1, LUNGE - 0.08, t), go = out(LUNGE, LUNGE + 0.42, t), rest = ss(CALM, END - 0.4, t), howl = ss(LUNGE, LUNGE + 0.3, t) * (1 - ss(CALM - 0.2, CALM + 0.5, t));
    s.lid = ss(0, SHUT, t) * (1 - ss(OPEN, OPEN + 0.09, t));
    s.light = 1 - 0.86 * ss(0, SHUT, t) + 0.2 * ss(OPEN, OPEN + 0.2, t) + 0.66 * ss(LUNGE, LUNGE + 0.25, t);
    s.rain = 1 - 0.9 * ss(0, SHUT, t) + 0.9 * ss(LUNGE, LUNGE + 0.2, t);
    s.eye = 1 + 1.3 * ss(OPEN, OPEN + 0.12, t) * (1 - rest);
    s.ahead = (-2.4 * back * (1 - go) + 3.1 * go) * (1 - rest); s.face = max(0.55 * back, go) * (1 - rest); s.close = (0.12 * back * (1 - go) + go) * (1 - rest);
    s.jaw = (0.1 * back + 0.24 * go + 0.05 * howl * sin(t * 38)) * (1 - ss(CALM - 0.1, CALM + 0.7, t)) - 0.16 * ss(0, SHUT, t) * (1 - ss(OPEN, LUNGE, t));
    s.rx = howl * 0.05 * sin(t * 31); s.ry = howl * 0.06 * cos(t * 23); s.scale = 0.1 * howl;
    s.fire = ss(FIRE, FIRE + 0.75, t); s.burn = ss(CALM - 0.25, CALM + 0.85, t); if (s.burn >= 1) s.fire = 0;
    s.name = (1 - ss(0, 0.3, t)) + ss(NAME, END - 0.2, t);
    once(t, 0.25, () => sound('growl')); once(t, OPEN, () => flash(0.35));
    once(t, LUNGE, () => { sound('roar'); flash(1); shake(2.6); hit(-7, -9, 1.6); }); once(t, LUNGE + 0.17, () => hit(7.5, -9, 1.3)); once(t, LUNGE + 0.4, () => { hit(1.5, -10, 1); shake(1.8); });
    once(t, FIRE, () => { sound('fire'); shake(1.6); }); once(t, FIRE + 0.5, () => shake(1.4)); once(t, NAME, () => hit(-4, -9, 1)); once(t, NAME + 0.35, reveal);
  } };
}
