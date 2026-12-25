/* The opening. His eye, closed, fills the dark. It opens. The camera draws back, he flies round into his place, and the name fades in.
   k: the kit scene.js hands over. Times are in seconds. */
import { V } from './dragon.js';
const { sin, cos, PI, min, max } = Math, sat = (x) => min(1, max(0, x)), ss = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); }, io = (x) => { x = sat(x); return x * x * x * (x * (6 * x - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t;
const OPEN = 0.45, AWAY = 1.9, FLY = 3.1, LAND = 7, NAME = 6.3, END = 7.9;
// before the click he waits in the storm: the camera drifts round him on slow waves that never line up again, and he breathes, looks about and blinks
const wave = (w, a, b, c) => sin(w * a * 1.9 + c) * 0.6 + sin(w * b * 1.9 + c * 2.3) * 0.4;
export function makeIntro(k) {
  const { cam, path, home, letters, head, tall } = k, to = path.at[0], done = new Set(), once = (t, at, f) => { if (t >= at && !done.has(at)) { done.add(at); f(); } };
  const eye = V(), out = V(), P = V(), L = V(), near = V(), aim = V(), o2 = V(); let side = 0; const far = tall ? 2.5 : 1.55, from = to - (tall ? 40 : 38);
  // w: seconds spent waiting. g: 0 waiting, 1 at his closed eye, exactly where step(0) starts
  function wait(w, g, mouse) {
    const e = io(g), free = 1 - e, shut = ss(0.5, 0.86, g), b = w % 5.3, wink = ss(3.1, 3.18, b) * (1 - ss(3.24, 3.4, b)), start = ss(0, 2, w), breath = 0.5 + 0.5 * sin(w * 1.15);
    k.fly(from, 7 * free); k.dragon(true); k.lid(max(shut, wink * free)); k.rain(mix(1, 0.12, e)); k.light(mix(1.3, 0.16, ss(0.35, 1, g))); k.eye(mix(0.8, 0.24, e)); k.jaw((0.05 + 0.07 * breath + 0.1 * max(0, wave(w, 0.41, 0.67, 1))) * free * start);
    k.turn(wave(w, 0.31, 0.53, 0.4) * 0.22 * free * start + mouse.x * 0.1 * free, wave(w, 0.27, 0.47, 2) * 0.13 * free * start + mouse.y * 0.08 * free);
    if (!side) side = o2.set(0, 0, 1).transformDirection(head.matrix).z >= 0 ? 1 : -1;
    eye.set(0.66, 0.155, 0.47 * side).applyMatrix4(head.matrix); k.sway(eye); out.set(0.62, 0.04, 0.8 * side).transformDirection(head.matrix); near.copy(eye).addScaledVector(out, far); P.set(0, home.cy + 0.1, home.cz); L.set(0, home.cy, 0);
    // where he is watched from. On a phone that is straight out from the eye, so the way in never crosses his nose
    const back = 0.7 * wave(w, 0.17, 0.29, 0) * start; cam.position.copy(near).lerp(tall ? o2.copy(eye).addScaledVector(out, 7.2 + 1.5 * back) : o2.copy(near).lerp(P, 0.29 + 0.16 * back), free);
    cam.position.x += (wave(w, 0.13, 0.23, 1.2) * (tall ? 0.9 : 1.9) * start + mouse.x * 0.35) * free; cam.position.y += (wave(w, 0.19, 0.31, 0.7) * (tall ? 0.7 : 1) * start + mouse.y * 0.25) * free;
    aim.copy(L).lerp(eye, tall ? 1 : mix(0.93, 1, e)); if (tall) aim.y -= 0.5 * free; aim.x += (wave(w, 0.21, 0.11, 2.6) * (tall ? 0.3 : 0.45) * start - (tall ? 0 : 0.38)) * free; /* his eye shows through the third mark */ cam.lookAt(aim);
  }
  function step(t) {
    k.fly(mix(from, to, ss(FLY, LAND, t)), 14 * sin(PI * sat((t - FLY) / (LAND - FLY)))); k.dragon(true);
    k.lid(1 - ss(OPEN, OPEN + 0.75, t) + ss(1.42, 1.49, t) * (1 - ss(1.55, 1.68, t))); k.rain(mix(0.12, 1, ss(AWAY, 3.4, t))); k.light(mix(0.16, 0.34, ss(0.4, 1.3, t)) + ss(AWAY, 3, t) * 0.66); k.eye(mix(0.24, 1, ss(2.4, 4.2, t)));
    // whichever eye faces us
    if (!side) side = o2.set(0, 0, 1).transformDirection(head.matrix).z >= 0 ? 1 : -1;
    eye.set(0.66, 0.155, 0.47 * side).applyMatrix4(head.matrix); k.sway(eye); if (t < FLY) out.set(0.62, 0.04, 0.8 * side).transformDirection(head.matrix);
    P.set(0, home.cy + 0.1, home.cz); L.set(0, home.cy, 0); if (t < FLY) near.copy(eye).addScaledVector(out, far - 0.12 * min(t, AWAY)); const q = io((t - AWAY) / 2.6), hold = 1 - ss(AWAY + 0.5, LAND - 1.2, t);
    cam.position.copy(near).lerp(P, q); cam.lookAt(aim.copy(L).lerp(eye, hold));
    once(t, 2.5, () => { k.hit(-6, -9, 1.2); }); once(t, 4.6, () => k.hit(7, -9, 1));
    letters.fill(ss(NAME, END - 0.2, t));
  }
  return { end: END, reveal: END - 0.8, step, wait, close() {} };
}
