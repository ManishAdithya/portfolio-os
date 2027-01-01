/* How Porunga behaves. Travelling: scene.js moves him along his path; he flies head first, body streaming behind, the orb in his hands.
   At rest: he drifts, blinks, looks about, stretches, plays with the orb. In conversation: he listens, thinks and talks with his hands. */
import * as THREE from 'three';
import { V } from './kit.js';
import { makeSpine, makeArms } from './spine.js';
const { sin, cos, PI, min, max, abs, random } = Math, clamp = (x, a, b) => min(b, max(a, x)), io = (x) => x * x * x * (x * (6 * x - 15) + 10), bell = (x) => sin(PI * clamp(x, 0, 1));
export function makeHover(bot, scene, m) {
  const u = bot.userData, orb0 = u.orb.position.clone(), spine = makeSpine(m, bot), arms = makeArms(m, bot, spine); bot.rotation.order = 'YXZ';
  const N = 70, P = new Float32Array(N * 3).fill(-99), A = new Float32Array(N), D = [...Array(N)].map(() => V()), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('a', new THREE.BufferAttribute(A, 1));
  const sparks = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { px: { value: 800 } }, vertexShader: 'attribute float a;uniform float px;varying float k;void main(){k=a;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=a*px*.075/-m.z;}', fragmentShader: 'varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.48,.18)*smoothstep(.5,0.,d)*k*1.6,1.);}' })); sparks.frustumCulled = false; scene.add(sparks); let si = 0, shed = 0;
  const p = V(), was = V(), v = V(), v0 = V(), a = V(), b = V(), tmp = V(), dir = V(), o = V(), sh = V(), cr = V(), face = V(), want = [0, 1].map(() => ({ at: V(), aim: V(0, 1, 0), curl: 0.4 })), look = { x: 0, y: 0, z: 0 }; let k0 = 0.29, k1 = 0.29, k = 0.29, r0 = 0.5, r1 = 0.5, e = 1, T = 1, size = 0, spin = 0, key = '', trick = null, wait = 6, fresh = true, over = false, blink = 2, lid = 0, mood = null, moodT = 0, nod = 0, act = null, actIn = 2, lively = 0, greeted = 9, swirl = 0, faceDown = false, lx = 0, eyesW = 1;
  const start = (kind) => { if (!trick && e >= 1) trick = { kind, t: 0, d: kind === 'loop' ? 1.9 : 1.5, s: random() < 0.5 ? -1 : 1 }; }, ease = (x, y, l, dt) => x + (y - x) * (1 - Math.exp(-l * dt));
  const R = (x, y, z, ax = -0.4, ay = 0.7, az = 0.4, c = 0.35) => { want[0].at.set(x, y, z); want[0].aim.set(ax, ay, az); want[0].curl = c; }, L = (x, y, z, ax = 0.4, ay = 0.7, az = 0.4, c = 0.35) => { want[1].at.set(x, y, z); want[1].aim.set(ax, ay, az); want[1].curl = c; };
  let yaw = 0, flew = 0, landed = false, sp = 0;
  function update({ pos, size, face: r1, moving, t, dt, mouse, talk, still, hover, big, tall }) {
    if (fresh || still) { fresh = false; was.copy(pos); v.set(0, 0, 0); spine.clear(); yaw = r0 = r1; flew = 0; landed = !moving; }
    p.copy(pos); k = size; e = moving ? 0.5 : 1; if (moving) { landed = false; trick = null; act = null; } else if (!landed) { landed = true; greeted = -0.3; }
    if (hover && !over && !still) nod = 1; over = hover; moodT += dt; greeted += e >= 1 ? dt : 0; const chat = big && e >= 1;
    flew = ease(flew, moving ? 1 : 0, moving ? 5 : 2.2, dt); sp = v.length(); r0 = ease(r0, r1, 3, dt);
    { const aim = moving && sp > 0.9 ? Math.atan2(v.x, v.z) : r0, gap = Math.atan2(sin(aim - yaw), cos(aim - yaw)); yaw = still ? r1 : yaw + gap * (1 - Math.exp(-(moving ? 6 : 3) * dt)); }
    let turn = 0, roll = 0, hop = 0, side = 0; const away = flew;
    if (trick) { trick.t += dt; const x = min(1, trick.t / trick.d), s = io(x), z = 2 * PI * s; if (trick.kind === 'loop') { roll = -trick.s * z; side = sin(z) * trick.s * 0.5; hop = (1 - cos(z)) * 0.42; } else { turn += trick.s * z; hop = bell(s) * 0.3; } if (x >= 1) trick = null; }
    // small things he does when nobody asks him anything
    if (!still && e >= 1 && !mood && !trick && greeted > 2.6) { if (!act && (actIn -= dt) < 0) act = { n: ['look', 'toss', 'stretch', 'chin', 'roll'][Math.floor(random() * 5)], t: 0 }; if (act) { act.t += dt / { look: 3.2, toss: 1.9, stretch: 2.8, chin: 3, roll: 3 }[act.n]; if (act.t >= 1) { act = null; actIn = big ? 1.5 + random() * 2.5 : 4 + random() * 5; } } } else act = null; const at = act ? act.t : 0, on = act ? min(1, min(at, 1 - at) * 5) : 0, is = (n) => (act?.n === n ? on : 0);
    lively = ease(lively, mood === 'talk' ? 1 : mood === 'think' ? 0.7 : mood === 'type' ? 0.35 : 0.15, 4, dt); nod = max(0, nod - dt * 3.2);
    const q = max(0.3, min(k, 0.6)), idle = still ? 0 : 1, lean = mood === 'type' ? 1 : 0; lx = ease(lx, lean, 4, dt);
    bot.position.set(p.x + idle * (sin(t * 0.8) * 0.34 * q + side) + (tall ? 0 : lx * 0.22), p.y + idle * (sin(t * 1.6) * 0.3 * q + hop + is('stretch') * 0.25 * k) - (tall ? lx * 0.1 : 0), p.z + idle * cos(t * 0.6) * 0.3 * q + lx * 0.35); bot.scale.setScalar(k);
    if (dt > 0) { tmp.copy(bot.position).sub(was).divideScalar(max(dt, 0.004)); v.lerp(tmp, 1 - Math.exp(-9 * dt)); } was.copy(bot.position); const go = still ? 0 : clamp((v.length() / max(0.5, k * 9) - 0.25) * 1.2, 0, 1) * (e < 1 || trick?.kind === 'loop' ? 1 : 0);
    bot.rotation.set(0.03 + idle * sin(t * 0.9) * 0.05 + clamp(-v.y * 0.09, -0.7, 0.7) * away + lx * 0.07, yaw + turn + idle * sin(t * 0.55) * 0.12 + (tall ? 0 : lx * 0.16), roll + sin(t * 2.1) * 0.16 * away + idle * sin(t * 0.8 + 0.6) * 0.05 - (mood === 'talk' ? 0.04 * sin(t * 1.3) : 0)); bot.updateMatrixWorld();
    spine.update(bot, { go, dt, lively, still }); const W = spine.fly();
    // the orb: in the coil at rest, in his hands in flight
    spine.cradle(cr).multiplyScalar(1 - W); o.copy(orb0).add(cr).lerp(tmp.set(0.05, -1.35, 1.25), W); o.y += idle * (0.05 * sin(t * 1.9) + is('toss') * bell(at) * 1.05 + (mood === 'think' ? 0.22 + 0.06 * sin(t * 6) : 0) + is('roll') * 0.15); if (act?.n === 'roll') o.x += on * 0.5 * sin(at * 4 * PI); u.orb.position.copy(o); swirl += dt * (1 + (mood === 'think' ? 5 : 0) + talk * 1.5 + nod * 2 + go * 2); u.orb.scale.setScalar(1 + talk * 0.06 * sin(t * 9) + nod * 0.12 + (mood === 'think' ? 0.1 : 0)); u.orb.material.uniforms.time.value = still ? 3 : swirl; u.orb.rotation.y = swirl * 0.3;
    // hands
    const f1 = idle * sin(t * 1.1) * 0.07, f2 = idle * cos(t * 0.95) * 0.07; R(o.x + 0.66, o.y + 0.02 + f1, o.z + 0.2, -0.45, 0.75, 0.35, 0.45); L(o.x - 0.66, o.y + 0.08 + f2, o.z + 0.24, 0.45, 0.75, 0.35, 0.45); let quick = 6;
    if (W < 0.4 && idle) {
      if (chat && greeted > 0 && greeted < 2.1) { R(1.5 + 0.34 * sin(t * 9), 0.15, 1.15, 0.5 * sin(t * 9), 1, 0.15, 0.05); quick = 12; }
      else if (mood === 'type') { R(0.42 + f1, -0.86, 1.3, -0.35, 0.9, 0.05, 0.75); }
      else if (mood === 'think') { const z = t * 3.2; R(o.x + 0.55 * cos(z), o.y + 0.62, o.z + 0.35 + 0.3 * sin(z), -0.3, -0.75, 0.3, 0.3); L(o.x - 0.55 * cos(z), o.y + 0.62, o.z + 0.35 - 0.3 * sin(z), 0.3, -0.75, 0.3, 0.3); quick = 9; }
      else if (mood === 'talk') { const z = moodT, turnR = 0.5 + 0.5 * sin(z * 0.9 + 0.6); R(1.05 + 0.5 * turnR + 0.16 * sin(z * 3.1), -1.55 + 0.75 * turnR + 0.24 * sin(z * 4.3), 1.35, 0.55, 0.75, 0.55, 0.12); if (turnR < 0.45) L(-1.9 - 0.2 * sin(z * 2.7), -1.35 + 0.3 * sin(z * 3.7), 1.1, -0.5, 0.75, 0.55, 0.12); quick = 8; }
      else if (act?.n === 'stretch') { R(1.95, 0.35, 0.2, 0.7, 0.8, 0, 0.02); L(-1.75, 0.2, 1.3, -0.7, 0.8, 0.1, 0.02); quick = 4; }
      else if (act?.n === 'chin') { R(0.38, -0.84 + 0.05 * sin(t * 7), 1.35, -0.3, 0.95, 0, 0.8); }
      else if (act?.n === 'toss') { R(orb0.x + 0.5, orb0.y - 0.15, orb0.z + 0.35, -0.2, 0.9, 0.5, 0.2); L(orb0.x - 0.5, orb0.y - 0.15, orb0.z + 0.35, 0.2, 0.9, 0.5, 0.2); quick = 9; }
      else if (hover) { R(1.4 + 0.25 * sin(t * 10), 0.1, 1.1, 0.4 * sin(t * 10), 1, 0.1, 0.05); quick = 12; } }
    spine.shoulder(sh); arms.update(want, sh, face.set(o.x, o.y, o.z), dt, quick);
    // head and eyes
    let hx = 0.08 + idle * (0.05 * sin(t * 1.1) + 0.03 * sin(t * 2.3)) - mouse.y * 0.18, hy = 0.3 + idle * 0.16 * sin(t * 0.7) + mouse.x * 0.4, hz = -0.03 + idle * 0.07 * sin(t * 0.9 + 1), jaw = 0.13 + idle * 0.05 * (0.5 + 0.5 * sin(t * 1.3)), l = 6, open = 1;
    if (idle) { if (away > 0.05) { hx = 0.05; hy = 0; jaw += go * 0.16; } else if (mood === 'type') { hx = tall ? 0.42 : 0.24; hy = tall ? 0.05 : 0.78; hz = 0.16 * sin(t * 0.8) - 0.1; open = 1.15; } else if (mood === 'think') { hx = -0.16; hy = 0.35 + 0.18 * sin(t * 1.6); hz = 0.14; open = 0.45; } else if (mood === 'talk') { hx = 0.06 + 0.09 * sin(t * 3.6) * sin(t * 1.3); hy = 0.22 + 0.24 * sin(t * 1.15); hz = 0.1 * sin(t * 1.9); jaw += 0.1 + 0.13 * sin(t * 17) * sin(t * 7.3); l = 9; }
      else if (act?.n === 'look') { hy = 0.2 + 0.85 * sin(at * 2 * PI) * on; hx = 0.1 - 0.15 * sin(at * 4 * PI) * on; } else if (act?.n === 'stretch') { hx = -0.42 * on; jaw += 0.42 * bell(at); open = 1 - on; } else if (act?.n === 'toss') { hx = 0.3 - 0.5 * bell(at); } else if (act?.n === 'chin') { hx = 0.12; hz = -0.2; } else if (act?.n === 'roll') { hx = 0.35; hy = 0.2 + 0.25 * sin(at * 4 * PI); } hx += nod * nod * 0.16; }
    look.x = still ? hx : ease(look.x, hx, l, dt); look.y = still ? hy : ease(look.y, hy, l, dt); look.z = still ? hz : ease(look.z, hz, l, dt); u.head.rotation.set(look.x, look.y, look.z); u.jaw.rotation.x = ease(u.jaw.rotation.x, jaw, 22, dt || 0.02);
    if (idle) { blink -= dt; const x = -blink; lid = x < 0 ? 0 : x < 0.07 ? x / 0.07 : x < 0.11 ? 1 : max(0, 1 - (x - 0.11) / 0.14); if (x > 0.26) blink = random() < 0.22 ? 0.1 : 1.8 + random() * 3.2; } eyesW = ease(eyesW, open, 9, dt); for (const y of u.eyes) y.scale.y = 0.05 * max(0.06, eyesW * (1 - lid));
    shed += dt * (go > 0.25 ? 34 : trick ? 20 : mood === 'think' ? 26 : 0); while (shed > 1) { shed -= 1; tmp.setFromMatrixPosition(u.orb.matrixWorld); const i = si++ % N; P.set([tmp.x + (random() - 0.5) * 0.8 * k, tmp.y + (random() - 0.5) * 0.8 * k, tmp.z + 0.3 * k], i * 3); A[i] = 0.6 + random() * 0.6; D[i].copy(v).multiplyScalar(0.12).add(dir.set(random() - 0.5, mood === 'think' ? random() : random() * 0.4 - 0.5, 0).multiplyScalar(0.7)); }
    for (let i = 0; i < N; i++) if (A[i] > 0.01) { A[i] *= Math.exp(-1.9 * dt); P[i * 3] += D[i].x * dt; P[i * 3 + 1] += D[i].y * dt; } else A[i] = 0; g.attributes.position.needsUpdate = g.attributes.a.needsUpdate = true;
  }
  return { arms: arms.arms, spine, update, mood: (x) => { if (x !== mood) { mood = x; moodT = 0; act = null; actIn = 1.5; } }, key: () => { nod = 1; }, state: () => ({ mood, act: act?.n, trick: trick?.kind, fly: +spine.fly().toFixed(2), lid }), play: (n) => { mood = null; greeted = 9; act = { n, t: 0 }; }, trick: (n) => { mood = null; start(n); }, reset: () => { fresh = true; }, size: (h) => (sparks.material.uniforms.px.value = h * 1.6) };
}
