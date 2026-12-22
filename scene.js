/* One band of liquid chrome. Every section is the same strip bent into a new curve:
   knot, close-up, path past the projects, coil, tall wave, ring. */
import * as THREE from 'three';
import { P, poster, pose, smooth, clamp, lerp, damp } from './shared/site.js?v=6';

const TAU = Math.PI * 2, GAP = 12, END = GAP * (P.projects.length - 1);

const RING = { x: 7.6, y: 4.3, w: 0.62 }; // contact ring, sized to the window in resize()
/* f(u,t,out): point on the curve. tw: twist. w: half width. closed: ends meet */
const knot = (u, t, o) => { const a = u * TAU, r = 1.15 * Math.cos(3 * a + 0.4 + Math.sin(t * 0.35) * 0.35), y = Math.sin(t * 0.16) * 0.3 - 0.32, x0 = (2.7 + r) * Math.cos(2 * a) * 1.12, y0 = (2.6 + r) * Math.sin(2 * a) * 0.98, z0 = 1.5 * Math.sin(3 * a + 0.4) + 0.5 * Math.sin(a);
  const c = Math.cos(y), s = Math.sin(y), x1 = x0 * c + z0 * s, z1 = z0 * c - x0 * s, cx = 0.984, sx = 0.178, y1 = y0 * cx - z1 * sx, z2 = y0 * sx + z1 * cx, cz = 0.955, sz = 0.296; o[0] = x1 * cz - y1 * sz; o[1] = x1 * sz + y1 * cz; o[2] = z2; };
const SHAPES = [
  { f: knot, tw: (u) => u * TAU * 2 + Math.sin(u * 2 * TAU) * 0.6, w: (u) => 0.98 + 0.3 * Math.sin(u * 2 * TAU + 1), closed: 1 },
  { f: knot, tw: (u) => u * TAU * 2 + Math.sin(u * 2 * TAU) * 0.6, w: (u) => 1.12 + 0.3 * Math.sin(u * 2 * TAU + 1), closed: 1 },
  { f: (u, t, o) => { const x = lerp(-17, END + 17, u), k = TAU / GAP; o[0] = x; o[1] = Math.sin(x * k + 2.3) * 2.0 - 0.5 + Math.sin(x * 0.21 + t * 0.5) * 0.25; o[2] = Math.cos(x * k + 0.4) * 2.4 - 2.4; }, tw: (u, t) => u * 24 + Math.sin(t * 0.3) * 0.15, w: () => 1.22, closed: 0 },
  { f: (u, t, o, tall) => { if (tall) { const a = u * TAU * 3.5 + t * 0.35; o[0] = END + (u - 0.5) * 13; o[1] = Math.sin(a) * 2.1; o[2] = Math.cos(a) * 2.1; return; } const a = u * TAU * 5 + t * 0.35, r = 2.5 + 0.35 * Math.sin(u * TAU); o[0] = END + Math.cos(a) * r; o[1] = (u - 0.5) * 17; o[2] = Math.sin(a) * r; }, tw: (u) => 1.57 + u * 1.2, w: () => 0.95, closed: 0 },
  { f: (u, t, o, tall) => { if (tall) { const x = (u - 0.5) * 15, a = x * 0.8 + t * 0.3; o[0] = END + x; o[1] = Math.sin(a) * 1.9; o[2] = Math.cos(a) * 1.7; return; } const y = (u - 0.5) * 24, a = y * 0.62 + t * 0.25; o[0] = END + Math.sin(a) * 2.1 + Math.sin(y * 0.23) * 0.5; o[1] = y; o[2] = Math.cos(a) * 1.9; }, tw: (u) => u * 7, w: () => 1.2, closed: 0 },
  { f: (u, t, o, tall) => { const a = u * TAU + 0.6, b = 1 + 0.03 * Math.sin(3 * a + t * 0.6); o[0] = END + Math.cos(a) * RING.x * b; o[1] = Math.sin(a) * RING.y * b; o[2] = Math.sin(2 * a + t * 0.4) * 0.9; }, tw: (u) => u * TAU + 0.6, w: (u) => RING.w * (1 + 0.2 * Math.sin(u * TAU * 2)), closed: 1 }
];
const FLAT = [0, 0, 0];
const at = (x) => (w) => ({ p: [w * GAP + x, 0.6, 20], t: [w * GAP + x, 0.2, 0] });
const POSES = [
  { p: [0, 0, 19], t: FLAT, s: [0.215, 0.055], m: { z: 2.4, s: [0, -0.238] } },
  { p: [-4.2, 2.8, 11.6], t: [0.3, 0.1, 0], s: [0.385, 0.04], m: { z: 3.3, s: [0.03, -0.25] } },
  { fn: at(0.2), s: [0.05, 0.045], m: { z: 1.28, s: [0.026, -0.165] } },
  { p: [END - 2.5, 1.5, 15], t: [END, 0, 0], s: [0.24, 0], m: { z: 2.15, s: [0, -0.265] } },
  { p: [END + 1, 0, 15], t: [END, 0, 0], s: [0.34, 0], m: { z: 2.15, s: [0, -0.265] } },
  { p: [END, 0, 20], t: [END, 0, 0], s: [0, 0], m: { s: [0, 0] } }
];
/* Three reflected lights per mood; projects bring their own colour */
const c3 = (h) => new THREE.Color(h);
const MOOD = [['#ff6a1a', '#2450ff', '#ff6ab0'], ['#ff6a1a', '#2450ff', '#ff6ab0'], null, ['#13b9a4', '#2450ff', '#ff8a4a'], ['#ff5a2a', '#4a5cff', '#ff4f9a'], ['#ff6a1a', '#2450ff', '#ff6ab0']].map((m) => m && m.map(c3));
const PC = P.projects.map((p) => c3(p.color));

const REFLECT = /* glsl */`
  uniform vec3 uA,uB,uC;uniform float uT,uDark;
  float g(vec3 n,vec3 a,float w){return exp(-(1.-dot(n,normalize(a)))/w);}
  vec3 studio(vec3 n){
    float y=n.y+.18*n.x;vec3 c=mix(vec3(.02,.022,.03),vec3(.5,.52,.58),smoothstep(-.75,-.12,y));
    c=mix(c,vec3(.015,.017,.024),smoothstep(-.1,-.02,y)*(1.-smoothstep(.04,.34,y)));
    c=mix(c,vec3(1.05,1.07,1.12),smoothstep(.2,.62,y));c=mix(c,vec3(.1,.11,.14),smoothstep(.72,1.05,y)*.85);
    c=mix(c,c*c*.42,uDark);
    c+=vec3(2.4)*g(n,vec3(-.7,.6,.5),.035)+vec3(1.6)*g(n,vec3(.85,.25,.55),.012);
    c+=uA*1.5*g(n,vec3(.8,-.35,.2),.1)+uB*1.5*g(n,vec3(-.85,-.3,.1),.11)+uC*.95*g(n,vec3(.1,-.55,.85),.035);
    return c;}`;

export default function makeScene(canvas, tick) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.toneMapping = THREE.NeutralToneMapping; gl.setClearColor(0, 0); gl.autoClear = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const small = Math.min(screen.width, screen.height) < 700, N = small ? 420 : 720, M = small ? 16 : 24;

  /* --- ribbon geometry, rebuilt every frame from the current curve --- */
  const V = (N + 1) * M, pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), idx = new Uint32Array(N * M * 6);
  for (let i = 0, k = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + ((j + 1) % M); idx[k++] = a; idx[k++] = a + M; idx[k++] = b; idx[k++] = b; idx[k++] = a + M; idx[k++] = b + M; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  const cs = [...Array(M)].map((_, j) => { const a = (j / M) * TAU, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.8, Math.sign(s) * Math.abs(s) ** 0.9]; });
  const uni = { uA: { value: c3('#ff6a1a') }, uB: { value: c3('#2450ff') }, uC: { value: c3('#ff6ab0') }, uT: { value: 0 }, uDark: { value: 0 }, uR: { value: new THREE.Matrix3() } };
  const chrome = new THREE.ShaderMaterial({ uniforms: uni, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vN,vP;void main(){vN=normal;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vN,vP;uniform mat3 uR;${REFLECT}
      void main(){vec3 v=normalize(vP-cameraPosition),n=normalize(vN);float d=dot(v,n);if(d>0.){n=-n;d=-d;}
        vec3 r=normalize(uR*reflect(v,n));vec3 c=studio(r);float f=pow(1.+d,4.);
        vec3 film=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+f*1.2+vP.y*.05));c=mix(c,c*.6+film*.55,f*.45);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const ribbon = new THREE.Mesh(geo, chrome); ribbon.frustumCulled = false; scene.add(ribbon);

  /* --- project cards riding the ribbon --- */
  const plane = new THREE.PlaneGeometry(1, 1, 40, 12), cards = [], loader = new THREE.TextureLoader();
  const ready = Promise.all(P.projects.map((p, i) => new Promise((res) => {
    const u = { map: { value: null }, vid: { value: null }, uV: { value: 0 }, uBend: { value: 0 }, uTw: { value: 0 }, uO: { value: 0 }, uIA: { value: 1.6 }, uVA: { value: 1.7778 }, uS: { value: new THREE.Vector2(6.4, 3.9) }, uG: { value: 0 } };
    const m = new THREE.Mesh(plane, new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vU;uniform float uBend,uTw;void main(){vU=uv;vec3 p=position;float x=p.x*2.;p.z+=uBend*(1.-x*x)*1.6;float a=uTw*p.x;p.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.yz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: `varying vec2 vU;uniform sampler2D map,vid;uniform float uV,uO,uIA,uVA,uG;uniform vec2 uS;
        vec2 fit(vec2 u,float ia){float a=uS.x/uS.y;vec2 s=a>ia?vec2(1.,ia/a):vec2(a/ia,1.);return (u-.5)*s+.5;}
        vec3 lin(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
        void main(){vec2 q=abs(vU-.5)*uS-uS*.5+.2;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.2;float aa=fwidth(d);float a=1.-smoothstep(-aa,0.,d);if(a<.01)discard;
          vec3 c=mix(texture2D(map,fit(vU,uIA)).rgb,lin(texture2D(vid,fit(vU,uVA)).rgb),uV);
          float s=vU.x*.8+vU.y*.5-uG;c+=.022*(1.-uV)*exp(-s*s*60.);c+=.22*smoothstep(-.05,-.0,d);
          gl_FragColor=vec4(c,a*uO);
          #include <colorspace_fragment>
        }` }));
    m.visible = false; scene.add(m); cards[i] = { m, u, a: 0, h: 0, v: 0 };
    loader.load(poster(p), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; u.map.value = t; u.vid.value = t; u.uIA.value = t.image.width / t.image.height; gl.initTexture(t); tick(); res(); }, undefined, () => { tick(); res(); });
  })));

  /* --- soft shadow on the wall behind: silhouette, blurred, drawn first --- */
  const rtO = { depthBuffer: false }, ra = new THREE.WebGLRenderTarget(256, 144, rtO), rb = new THREE.WebGLRenderTarget(256, 144, rtO);
  const sil = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide, toneMapped: false }), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const blur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: vs, fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){float s=0.,w=0.;for(int i=-9;i<=9;i++){float f=float(i)/9.,k=exp(-f*f*2.6);s+=texture2D(t,v+d*f).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}', depthTest: false, depthWrite: false, toneMapped: false });
  const wall = new THREE.ShaderMaterial({ uniforms: { t: { value: ra.texture }, k: { value: 0.2 }, o: { value: new THREE.Vector2(0.035, -0.06) } }, vertexShader: vs, fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform float k;uniform vec2 o;void main(){float a=texture2D(t,v-o).r*k;float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);a+=(n-.5)*.006;gl_FragColor=vec4(vec3(.09,.1,.15)*a,a);}', transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, toneMapped: false });

  /* --- per frame --- */
  let W = 1, H = 1, wait = 0.9, thin = 1, grow = 1, growing = false, ripT = 9, group = -1, tall = false, push = 0;
  const C = new Float32Array((N + 1) * 3), T = new Float32Array((N + 1) * 3), A = [0, 0, 0], B = [0, 0, 0], X = new Float32Array(N + 1), WD = new Float32Array(N + 1), TW = new Float32Array(N + 1), F = new Float32Array((N + 1) * 3);
  const vA = new THREE.Vector3(), vR = new THREE.Vector3(), vU = new THREE.Vector3(), m4 = new THREE.Matrix4(), e = new THREE.Euler(), ray = new THREE.Raycaster(), col = [c3('#000'), c3('#000'), c3('#000')];

  const FX = [], HP = new Float32Array(3 * 241);
  function turn(f, t) { // how far a frame carried once around a closed curve comes back rotated
    const n = 240, T = (i) => { const p = ((i - 1 + n) % n) * 3, q = ((i + 1) % n) * 3, x = HP[q] - HP[p], y = HP[q + 1] - HP[p + 1], z = HP[q + 2] - HP[p + 2], l = 1 / Math.hypot(x, y, z); return [x * l, y * l, z * l]; };
    for (let i = 0; i < n; i++) { f(i / n, t, A, tall); HP[i * 3] = A[0]; HP[i * 3 + 1] = A[1]; HP[i * 3 + 2] = A[2]; }
    let x = 0, y = 0.98, z = 0.2, s; for (let i = 0; i <= n; i++) { const a = T(i % n), d = x * a[0] + y * a[1] + z * a[2]; x -= a[0] * d; y -= a[1] * d; z -= a[2] * d; const l = 1 / Math.hypot(x, y, z); x *= l; y *= l; z *= l; if (!i) s = [x, y, z]; }
    const a = T(0); return Math.atan2((y * s[2] - z * s[1]) * a[0] + (z * s[0] - x * s[2]) * a[1] + (x * s[1] - y * s[0]) * a[2], x * s[0] + y * s[1] + z * s[2]);
  }
  function build(s, { t, mouse, still, dt }) {
    const i0 = Math.min(SHAPES.length - 2, Math.floor(s)), k = clamp(s - i0), a = SHAPES[i0], b = SHAPES[i0 + 1], same = a.f === b.f;
    vR.setFromMatrixColumn(cam.matrixWorld, 0); vU.setFromMatrixColumn(cam.matrixWorld, 1); const mw = m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements, asp = W / H;
    push = damp(push, mouse.on && !still ? 1 - 0.8 * smooth(4.2, 4.9, s) : 0, 3, dt);
    for (let i = 0; i <= N; i++) {
      const u = i / N, q = same ? k : smooth(0, 1, clamp(k * 1.28 - u * 0.28)); // unrolls from one end to the other
      a.f(u, t, A, tall); if (q > 0) { b.f(u, t, B, tall); const arc = same ? 0 : Math.sin(q * Math.PI) * 1.8; for (let d = 0; d < 3; d++) A[d] = lerp(A[d], B[d], q); A[2] += arc; A[1] += arc * 0.45 * Math.sin(u * TAU * 2 + 1); }
      let du = u - ripT / 2.6; du -= Math.round(du); const rip = ripT < 2.6 ? Math.sin(du * 44) * Math.exp(-du * du * 130) * Math.sin((ripT / 2.6) * Math.PI) * 0.6 : 0; A[1] += rip; A[2] += rip * 0.6;
      if (push > 0.01) { // the strip leans away from the pointer
        const w = mw[3] * A[0] + mw[7] * A[1] + mw[11] * A[2] + mw[15]; if (w > 0) { const x = ((mw[0] * A[0] + mw[4] * A[1] + mw[8] * A[2] + mw[12]) / w - mouse.x) * asp, y = (mw[1] * A[0] + mw[5] * A[1] + mw[9] * A[2] + mw[13]) / w - mouse.y, g = Math.exp(-(x * x + y * y) * 7) * push * 1.5; A[0] += (vR.x * x + vU.x * y) * g; A[1] += (vR.y * x + vU.y * y) * g; A[2] += (vR.z * x + vU.z * y) * g; }
      }
      C[i * 3] = A[0]; C[i * 3 + 1] = A[1]; C[i * 3 + 2] = A[2]; X[i] = q; WD[i] = lerp(a.w(u), b.w(u), q) * thin * (same ? 1 : 1 - 0.62 * Math.sin(k * Math.PI) ** 0.8); TW[i] = lerp(a.tw(u, t), b.tw(u, t), smooth(0, 1, k));
    }
    const closed = k === 0 ? a.closed : lerp(a.closed, b.closed, k), shut = closed > 0.999;
    for (let i = 0; i <= N; i++) { let p = i - 1, n = i + 1; if (shut) { p = (i - 1 + N) % N; n = (i + 1) % N; } else { p = Math.max(0, p); n = Math.min(N, n); }
      const x = C[n * 3] - C[p * 3], y = C[n * 3 + 1] - C[p * 3 + 1], z = C[n * 3 + 2] - C[p * 3 + 2], l = 1 / (Math.hypot(x, y, z) || 1); T[i * 3] = x * l; T[i * 3 + 1] = y * l; T[i * 3 + 2] = z * l; }
    // carry a frame along the curve without spinning it
    let x = 0, y = 0.98, z = 0.2;
    for (let i = 0; i <= N; i++) { const a0 = T[i * 3], a1 = T[i * 3 + 1], a2 = T[i * 3 + 2], d = x * a0 + y * a1 + z * a2; x -= a0 * d; y -= a1 * d; z -= a2 * d; const l = 1 / (Math.hypot(x, y, z) || 1); x *= l; y *= l; z *= l; F[i * 3] = x; F[i * 3 + 1] = y; F[i * 3 + 2] = z; }
    const cx = y * F[2] - z * F[1], cy = z * F[0] - x * F[2], cz = x * F[1] - y * F[0]; let fix = Math.atan2(cx * T[0] + cy * T[1] + cz * T[2], x * F[0] + y * F[1] + z * F[2]); const near = (v, q) => v + Math.round((q - v) / TAU) * TAU;
    [i0, i0 + 1].forEach((q) => { if (SHAPES[q].closed) { const v = turn(SHAPES[q].f, t); FX[q] = FX[q] === undefined ? v : near(v, FX[q]); } });
    // the twist belongs to the shape, never to how the visitor scrolled here
    let fx = lerp(a.closed ? FX[i0] : 0, b.closed ? FX[i0 + 1] : 0, k); if (shut) fx = near(fix, fx);
    for (let i = 0; i <= N; i++) {
      const u = i / N, an = TW[i] + fx * u, c = Math.cos(an), s1 = Math.sin(an), f = i * 3, nx = F[f], ny = F[f + 1], nz = F[f + 2], tx = T[f], ty = T[f + 1], tz = T[f + 2], bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;
      const ax = nx * c + bx * s1, ay = ny * c + by * s1, az = nz * c + bz * s1, ox = bx * c - nx * s1, oy = by * c - ny * s1, oz = bz * c - nz * s1, w = WD[i] * smooth(0, 0.05, grow * 1.05 - u) ;
      for (let j = 0; j < M; j++) { const p = (i * M + j) * 3, r = cs[j][0] * w, h = cs[j][1] * 0.085; pos[p] = C[f] + ax * r + ox * h; pos[p + 1] = C[f + 1] + ay * r + oy * h; pos[p + 2] = C[f + 2] + az * r + oz * h; }
    }
    for (let i = 0; i <= N; i++) { let p = i - 1, n = i + 1; if (shut) { if (i === 0) p = N - 1; if (i === N) n = 1; } else { p = Math.max(0, p); n = Math.min(N, n); }
      for (let j = 0; j < M; j++) { const a = (n * M + j) * 3, b = (p * M + j) * 3, c = (i * M + ((j + 1) % M)) * 3, d = (i * M + ((j - 1 + M) % M)) * 3, ux = pos[a] - pos[b], uy = pos[a + 1] - pos[b + 1], uz = pos[a + 2] - pos[b + 2], wx = pos[c] - pos[d], wy = pos[c + 1] - pos[d + 1], wz = pos[c + 2] - pos[d + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx, l = 1 / (Math.hypot(x, y, z) || 1), q = (i * M + j) * 3; nor[q] = x * l; nor[q + 1] = y * l; nor[q + 2] = z * l; } }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
  }

  return {
    ready,
    begin(intro) { if (intro) { grow = 0; growing = true; } gl.compile(scene, cam); },
    resize(w, h, d) { W = w; H = h; tall = w / h < 0.8; const half = 5.36 * (w / h); RING.x = tall ? Math.min(half, 3.3) : Math.min(7.1, half * 0.8); RING.y = tall ? 3.95 : 4.0; RING.w = tall ? 0.4 : 0.78; gl.setPixelRatio(d); gl.setSize(w, h, false); },
    poke() { ripT = 0; },
    play(i, v) { const c = cards[i]; if (v) { c.u.vid.value?.isVideoTexture && c.u.vid.value.dispose(); const t = new THREE.VideoTexture(v); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; c.u.vid.value = t; c.u.uVA.value = v.videoWidth / v.videoHeight || 1.7778; c.v = 1; } else c.v = 0; },
    rect(i) { const c = cards[i]; if (!c?.m.visible || c.a < 0.5) return null; const r = { l: 1e9, t: 1e9, r: 0, b: 0 }; for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { vA.set(x, y, 0).applyMatrix4(c.m.matrixWorld).project(cam); const X = (vA.x + 1) / 2 * W, Y = (1 - vA.y) / 2 * H; r.l = Math.min(r.l, X); r.r = Math.max(r.r, X); r.t = Math.min(r.t, Y); r.b = Math.max(r.b, Y); } return r; },
    group(g) { group = g; if (g >= 0) ripT = 0.2; },
    hover(m) { ray.setFromCamera(vA.set(m.tx, m.ty, 0), cam); const h = m.on ? ray.intersectObjects(cards.filter((c) => c.a > 0.6).map((c) => c.m))[0] : null; const i = h ? cards.findIndex((c) => c.m === h.object) : -1; cards.forEach((c, k) => (c.hot = k === i)); return i; },
    click(m) { ray.setFromCamera(vA.set(m.tx, m.ty, 0), cam); const h = ray.intersectObjects(cards.filter((c) => c.a > 0.6).map((c) => c.m))[0]; if (h) return cards.findIndex((c) => c.m === h.object); ripT = 0; return -1; },
    update(o) {
      const { t, dt, w, vel, mouse, still, tone, playing } = o; let S = o.S; ripT += dt; if (growing) { wait -= dt; if (wait < 0) grow = Math.min(1, grow + dt / 3.8); if (grow === 1) growing = false; }
      const g = growing ? smooth(0, 1, grow) * 0.5 + (1 - (1 - grow) ** 2) * 0.5 : 1, keep = grow; grow = g;
      // On tall screens the band lives in the space each section keeps for it and scrolls with that
      // section. Between two sections it thins to nothing, then comes back as the next shape.
      thin = 1; if (tall) { const f = S - Math.floor(S); thin = f ? smooth(0.03, 0.3, Math.abs(f - 0.5)) : 1; S = Math.round(S); }
      const i0 = Math.min(POSES.length - 2, Math.floor(S)), k = smooth(0, 1, S - i0), carry = (q, i) => (tall ? { ...q, m: { ...q.m, s: [q.m.s[0], q.m.s[1] + o.off[i]] } } : q), P0 = (q) => (q.fn ? { ...q, ...q.fn(w) } : q === POSES[5] ? { ...q, s: [0, o.contact], m: { s: [0, 0] } } : q);
      pose(cam, carry(P0(POSES[i0]), i0), carry(P0(POSES[i0 + 1]), i0 + 1), k, W, H);
      if (!still) { cam.position.addScaledVector(vR.setFromMatrixColumn(cam.matrixWorld, 0), mouse.x * 0.7); cam.position.addScaledVector(vU.setFromMatrixColumn(cam.matrixWorld, 1), mouse.y * 0.4); cam.updateMatrixWorld(); }
      build(S, o); grow = keep;
      // reflected colours
      const mix = (q) => { if (MOOD[q]) return MOOD[q]; const f = Math.floor(w), a = PC[f], b = PC[Math.min(PC.length - 1, f + 1)]; col[0].copy(a).lerp(b, w - f); col[1].copy(MOOD[0][1]); col[2].copy(col[0]).lerp(MOOD[0][2], 0.5); return col; };
      const a = mix(i0), b = mix(i0 + 1); [uni.uA, uni.uB, uni.uC].forEach((x, j) => { vA.set(lerp(a[j].r, b[j].r, k), lerp(a[j].g, b[j].g, k), lerp(a[j].b, b[j].b, k)); if (group >= 0 && Math.round(S) === 3) { const q = PC[(group + j) % PC.length]; vA.set(q.r, q.g, q.b); } x.value.r = damp(x.value.r, vA.x, 4, dt); x.value.g = damp(x.value.g, vA.y, 4, dt); x.value.b = damp(x.value.b, vA.z, 4, dt); });
      uni.uDark.value = damp(uni.uDark.value, tone === 'dark' ? 1 : 0, 3.5, dt);
      uni.uR.value.setFromMatrix4(m4.makeRotationFromEuler(e.set(mouse.y * 0.25 + vel * 0.5, Math.sin(t * 0.22) * 0.28 + mouse.x * 0.35 + S * 0.25, Math.sin(t * 0.17) * 0.12)));
      // cards
      const near = tall ? (S === 2 ? thin : 0) : 1 - smooth(0.08, 0.5, Math.abs(S - 2)), cw = tall ? 5.3 : 7.9, big = tall ? 1 : 1.06;
      cards.forEach((c, i) => { const d = w - i, ad = Math.abs(d); c.a = near * (1 - smooth(0.0, 0.9, ad) * 0.35); c.m.visible = near > 0.01 && ad < 1.8; if (!c.m.visible) return;
        c.h = damp(c.h, c.hot || c.v ? 1 : 0, 8, dt); c.u.uV.value = damp(c.u.uV.value, c.v, 6, dt); const s = (0.62 + 0.38 * smooth(1, 0, ad)) * (0.7 + 0.3 * near) * (1 + c.h * 0.04) * (c.v ? big : 1);
        c.sc = damp(c.sc || s, s, 8, dt); c.m.scale.set(cw * c.sc, cw * 0.5625 * c.sc, 1); c.u.uS.value.set(c.m.scale.x, c.m.scale.y);
        c.m.position.set(i * GAP + (tall ? 0 : 1.75), (tall ? 0.2 : -0.1) + Math.sin(t * 0.7 + i) * 0.1 - d * 0.9 - (tall ? 0 : (1 - near) * 5), 3.2 - ad * 2.4 + c.h * 0.4); const free = 1 - c.u.uV.value; c.m.rotation.set(-mouse.y * 0.1 * (1 - ad) * free, d * 0.75 + (mouse.x * 0.14 - 0.1) * free, -0.03 * free + d * 0.16);
        c.u.uBend.value = vel * 0.55 + d * 0.35; c.u.uTw.value = vel * 0.5 + d * 0.5; c.u.uO.value = near * (1 - smooth(1.1, 1.7, ad)); c.u.uG.value = 0.65 + mouse.x * 0.7 + Math.sin(t * 0.4 + i) * 0.35; });
      // draw
      const hid = cards.filter((c) => c.m.visible && c.u.uO.value < 0.55); hid.forEach((c) => (c.m.visible = false)); scene.overrideMaterial = sil; gl.setRenderTarget(ra); gl.setClearColor(0, 1); gl.clear(); gl.render(scene, cam); scene.overrideMaterial = null; hid.forEach((c) => (c.m.visible = true)); quad.material = blur;
      for (const r of [0.022, 0.05]) { blur.uniforms.t.value = ra.texture; blur.uniforms.d.value.set(r, 0); gl.setRenderTarget(rb); gl.render(qs, qc); blur.uniforms.t.value = rb.texture; blur.uniforms.d.value.set(0, r * 1.7); gl.setRenderTarget(ra); gl.render(qs, qc); }
      gl.setRenderTarget(null); gl.setClearColor(0, 0); gl.clear(); wall.uniforms.k.value = 0.26 * (1 - uni.uDark.value); quad.material = wall; gl.render(qs, qc); gl.render(scene, cam);
    }
  };
}
