/* The opening. His eye, closed, fills the dark. It opens. The camera draws back, he flies round into his place, and the name fades in.
   k: the kit scene.js hands over. Times are in seconds. */
import { V } from './dragon.js';
const { sin, cos, PI, min, max } = Math, sat = (x) => min(1, max(0, x)), ss = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); }, io = (x) => { x = sat(x); return x * x * x * (x * (6 * x - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t;
const OPEN = 0.45, AWAY = 1.9, FLY = 3.1, LAND = 7, NAME = 6.3, END = 7.9;
export function makeIntro(k) {
  const { cam, path, home, letters, head, tall } = k, to = path.at[0], done = new Set(), once = (t, at, f) => { if (t >= at && !done.has(at)) { done.add(at); f(); } };
  const eye = V(), out = V(), P = V(), L = V(), near = V(), aim = V(), o2 = V(); let side = 0; const far = tall ? 2.5 : 1.55, from = to - (tall ? 40 : 38);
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
  return { end: END, reveal: END - 0.8, step, close() {} };
}
