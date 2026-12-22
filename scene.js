/* One band of liquid metal carries the whole page, and it never stays in one place: every
   section is composed around where the band runs.
   It threads through the name, spirals past every project, coils into a list of
   skills and closes into a ring. The metal reflects what is really there: the letters, the
   project screens, the running videos. */
import * as THREE from 'three';
import { P, poster, pose, smooth, clamp, lerp, damp, groups } from './shared/site.js?v=20';

const TAU = Math.PI * 2, n = P.projects.length, GAP = 13, END = GAP * (n - 1), CX = 0;
const c3 = (h) => new THREE.Color(h), SILVER = c3('#e4e5e8'), NIGHT = c3('#0b0c11');
const LZ = 1.45; // the letters stand a little in front of the band's middle: most folds pass behind, the peaks pass before
const RING = { x: 7, y: 4, w: 0.78 };

/* ---------- shapes: f(u,t,out) point on the curve, tw twist, w half width, closed ends meet ---------- */
const sg = (x, p) => Math.sign(x) * Math.abs(x) ** p;

const knot = (u, t, o) => { const a = u * TAU, r = 1.15 * Math.cos(3 * a + 0.4 + Math.sin(t * 0.35) * 0.35), y = Math.sin(t * 0.16) * 0.3 - 0.32, x0 = (2.7 + r) * Math.cos(2 * a) * 1.12, y0 = (2.6 + r) * Math.sin(2 * a) * 0.98, z0 = 1.5 * Math.sin(3 * a + 0.4) + 0.5 * Math.sin(a);
  const c = Math.cos(y), s = Math.sin(y), x1 = x0 * c + z0 * s, z1 = z0 * c - x0 * s, y1 = y0 * 0.984 - z1 * 0.178, z2 = y0 * 0.178 + z1 * 0.984; o[0] = x1 * 0.955 - y1 * 0.296; o[1] = x1 * 0.296 + y1 * 0.955; o[2] = z2; };
const knotTw = (u) => u * TAU * 2 + Math.sin(u * 2 * TAU) * 0.6;

/* the projects hang on one long spiral strip. At rest it rises from below, clear of the text,
   passes behind the screen and sweeps away on the right. spin turns it one full turn from
   project to project, so it winds past like a screw thread. */
const REACH = 21;
const spiral = (w) => { const k = w - Math.floor(w), spin = smooth(0.06, 0.94, k) * TAU, ry = 2.95, rz = 2.9, turn = TAU / 11.4, mid = w * GAP + CX;
  return { f: (u, t, o) => { const x = (u - 0.5) * 2 * REACH, a = x * turn - spin + Math.sin(t * 0.35) * 0.06; o[0] = mid + x; o[1] = -Math.sin(a) * ry; o[2] = -0.1 - Math.cos(a) * rz; }, w: () => 0.92, closed: 0, along: [1, 0, 0] }; };

const coil = { f: (u, t, o) => { const a = u * TAU * 3.1 + 1.9 + Math.sin(t * 0.22) * 0.3, r = 0.55 + 4.3 * u ** 0.85; o[0] = END + Math.cos(a) * r; o[1] = Math.sin(a) * r; o[2] = (0.5 - u) * 3.4 + Math.sin(a * 0.5 + t * 0.3) * 0.25; }, tw: () => 0, w: (u) => 0.5 + 0.55 * u, closed: 0, along: [0.35, 0.25, 1] }; // a wound spring, opening up from the middle
const ring = { f: (u, t, o) => { const a = u * TAU + 0.6, b = 1 + 0.03 * Math.sin(3 * a + t * 0.6); o[0] = END + Math.cos(a) * RING.x * b; o[1] = Math.sin(a) * RING.y * b; o[2] = Math.sin(2 * a + t * 0.4) * 0.9; }, tw: (u) => u * TAU + 0.6, w: (u) => RING.w * (1 + 0.2 * Math.sin(u * TAU * 2)), closed: 1 };
const banner = { f: (u, t, o) => { const x = (u - 0.5) * 34; o[0] = END + x; o[1] = Math.sin(x * 0.36 + t * 0.35) * 0.42; o[2] = Math.sin(x * 0.52 - t * 0.3) * 1.5; }, tw: () => 0, w: () => 1.02, closed: 0, along: [0, 1, 0.12] };
const tied = { f: knot, tw: knotTw, w: (u) => 1.12 + 0.3 * Math.sin(u * 2 * TAU + 1), closed: 1 };
// phones: the band sits in a frame of its own inside the page; one big loop, the knot, the banner, the spring, the ring
const NODES = [
  { f: (u, t, o) => { const s = (u - 0.5) * 2, a = TAU * smooth(-0.4, 0.4, s), r = 2.2; o[0] = 11 * s + r * Math.sin(a); o[1] = s * 1.5 + Math.sin(s * 5 + t * 0.35) * 0.3 + r * (1 - Math.cos(a)); o[2] = s * 3.6 + Math.sin(s * 4 - t * 0.28) * 0.5; }, tw: () => 0, w: (u) => 1.5 + 0.2 * Math.sin(u * TAU * 1.5), closed: 0, along: [0.62, 0.62, 0.8] },
  tied, null, banner, coil, coil, ring];
// what each frame must show: centre, direction to the camera, half width and half height
const FRAMES = [{ t: [-1.15, 2.05, 0], d: [0, 0, 1], hw: 3.7, hh: 4.5 }, { t: [0, 0, 0], d: [0.33, 0.16, 0.93], hw: 5.3, hh: 5.0 }, null, { t: [END, 0, 0], d: [0, -0.04, 1], hw: 3.4, hh: 1.9 }, { t: [END, 0, 0], d: [-0.33, 0.18, 0.93], hw: 5.2, hh: 5.3 }, null, { t: [END, 0, 0], d: [0, 0, 1], hw: 1, hh: 5.36 }];
const framed = (q, asp) => { const z = Math.max(q.hh, q.hw / asp) / Math.tan(Math.PI / 12) / Math.hypot(...q.d); return { p: q.t.map((v, i) => v + q.d[i] * z), t: q.t, s: [0, 0] }; };
// wide screens: edge to edge under the name, a close knot on the left, the spiral behind the
// project, a banner of skills across the top, the spring in the middle, a spine, and the ring
const WIDE = [
  { f: (u, t, o) => { const s = (u - 0.5) * 2, a = TAU * 2 * smooth(-0.2, 0.62, s), r = lerp(2.45, 1.75, smooth(0, 0.55, s)); o[0] = 17 * s + r * Math.sin(a); o[1] = -1.75 + s * 1.1 + Math.sin(s * 5.2 + t * 0.32) * 0.42 + r * (1 - Math.cos(a)); o[2] = s * 3.4 + Math.sin(s * 4 - t * 0.25) * 0.5; }, tw: () => 0, w: (u) => 1.02 + 0.16 * Math.sin(u * TAU * 1.5), closed: 0, along: [0.42, 0.34, 1] },
  tied, null, banner, coil,
  { f: (u, t, o) => { const y = (0.5 - u) * 24; o[0] = END + Math.sin(y * 0.42 + t * 0.3) * 0.5; o[1] = y; o[2] = Math.cos(y * 0.42 + t * 0.3) * 0.5; }, tw: (u, t) => u * 13 + t * 0.12, w: () => 0.86, closed: 0 },
  ring];
const WPOSES = [
  { hero: 1, p: [0, 0, 19], t: [0, 0, 0], s: [0, 0] },
  { fit: 2.12, p: [6.6, 3.2, 19], t: [0, 0, 0], s: [-0.264, 0.03] },
  { fn: (w) => ({ p: [w * GAP, 0.5, 20], t: [w * GAP, 0.1, 0] }), s: [0, -0.125] },
  { p: [END, -0.6, 15.5], t: [END, 0, 0], s: [0, -0.275] },
  { fit: 1.78, p: [END - 8, 4, 25], t: [END, 0, 0], s: [0, 0.03] },
  { p: [END, 0, 15], t: [END, 0, 0], s: [-0.1, 0] },
  { ring: 1, p: [END, 0, 20], t: [END, 0, 0], s: [0, 0] }];

const BASE = ['#ff6a1a', '#2450ff', '#ff6ab0'].map(c3), MOOD = [BASE, BASE, null, ['#13b9a4', '#2450ff', '#ff8a4a'].map(c3), ['#19c8a8', '#3a5cff', '#ff6a2a'].map(c3), ['#ff5a2a', '#4a5cff', '#ff4f9a'].map(c3), BASE], PC = P.projects.map((p) => c3(p.color));

/* ---------- the metal ---------- */
const METAL = /* glsl */`
uniform vec3 uA,uB,uC;uniform float uDark,uCO,uCV,uNO,uEng,uFlow,uTile,uBack;uniform mat3 uR;uniform mat4 uCI,uNI[2];
uniform sampler2D tCard,tVid,tName[2],tEng,tBack;uniform vec2 uRes;
float g(vec3 n,vec3 a,float w){return exp(-(1.-dot(n,normalize(a)))/w);}
vec3 studio(vec3 n){
  float y=n.y+.18*n.x;vec3 c=mix(vec3(.02,.022,.03),vec3(.5,.52,.58),smoothstep(-.75,-.12,y));
  c=mix(c,vec3(.012,.014,.02),smoothstep(-.1,-.02,y)*(1.-smoothstep(.04,.34,y)));
  c=mix(c,vec3(1.05,1.07,1.12),smoothstep(.2,.62,y));c=mix(c,vec3(.09,.1,.13),smoothstep(.72,1.05,y)*.88);
  float st=smoothstep(.022,.0,abs(n.y-.34-.05*n.x))*smoothstep(-.2,.5,n.z);c+=st*1.1;              // a thin strip light: it draws every bend
  c=mix(c,c*c*.42,uDark);
  c+=vec3(2.4)*g(n,vec3(-.7,.6,.5),.035)+vec3(1.8)*g(n,vec3(.85,.25,.55),.010);
  c+=uA*1.55*g(n,vec3(.8,-.35,.2),.1)+uB*1.55*g(n,vec3(-.85,-.3,.1),.11)+uC*.95*g(n,vec3(.1,-.55,.85),.035);
  return c;}
vec3 lin(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
vec3 tone(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24,q=1.-d*d/(p+d-.76);c*=q/p;float k=1.-1./(.15*(p-q)+1.);return mix(c,vec3(q),k);}
vec3 metal(vec3 P,vec3 N,vec3 E){
  vec3 v=normalize(P-cameraPosition),n=normalize(N);float d=dot(v,n);if(d>0.){n=-n;d=-d;}
  vec3 r0=reflect(v,n),r=normalize(uR*r0+P*.012),k=uR*n*.022;float f=pow(1.+d,4.);
  vec3 c=vec3(studio(normalize(r+k)).r,studio(r).g,studio(normalize(r-k)).b);                       // colours split a little, as in thick glass
  vec2 suv=gl_FragCoord.xy/uRes+r0.xy*vec2(.10,.16);vec3 bk=texture2D(tBack,suv).rgb;
  c=mix(c,bk*bk*1.15,uBack*.42*smoothstep(.15,-.6,r0.z)*(1.-f));                                    // neighbouring folds
  for(int i=0;i<2;i++){vec3 o=(uNI[i]*vec4(P,1.)).xyz,q=(uNI[i]*vec4(r0,0.)).xyz;float t=-o.z/q.z;vec2 h=o.xy+q.xy*t+.5;
    if(t>0.&&h.x>0.&&h.x<1.&&h.y>0.&&h.y<1.){float a=(i==0?texture2D(tName[0],h):texture2D(tName[1],h)).a;c=mix(c,vec3(.006,.007,.01),a*uNO*.92);}}
  if(uCO>.01){vec3 o=(uCI*vec4(P,1.)).xyz,q=(uCI*vec4(r0,0.)).xyz;float t=-o.z/q.z;vec2 h=o.xy+q.xy*t;vec2 e=smoothstep(.5,.485,abs(h));
    if(t>0.){vec3 s=o.z>0.?mix(texture2D(tCard,h+.5).rgb,lin(texture2D(tVid,h+.5).rgb),uCV):uA*.05+.02;c=mix(c,s*1.08,e.x*e.y*uCO*(o.z>0.?.94:.4));}}  // the screen itself
  if(uEng>.01){float s=E.x/uTile*E.z+uFlow;vec2 h=vec2(s,.5+E.y*1.05);float in_=step(abs(E.y),.47);float a=texture2D(tEng,h).a*in_,b=texture2D(tEng,h+vec2(.0009,-.022)).a*in_;
    c=mix(c,c*.07+.004,a*uEng*.95)+(b-a)*.55*uEng*(1.-a);}                                           // engraved, with a lit lower edge
  vec3 film=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+f*1.2+P.y*.05));c=mix(c,c*.6+film*.55,f*.45);
  return tone(max(c,0.));}`;

function textTexture(draw, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; t.userData = { x, c, draw }; return t; }

export default function makeScene(canvas, tick, phone) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  gl.autoClear = false; if (gl.capabilities.maxTextures < 8) throw new Error('too few texture units');
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 300);
  const small = Math.min(screen.width, screen.height) < 700, N = small ? 420 : 760, M = small ? 16 : 26, NB = small ? 8 : 18;
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;

  /* --- band --- */
  const V = (N + 1) * M, pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), eng = new Float32Array(V * 3), idx = new Uint32Array(N * M * 6);
  for (let i = 0, k = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + ((j + 1) % M); idx[k++] = a; idx[k++] = a + M; idx[k++] = b; idx[k++] = b; idx[k++] = a + M; idx[k++] = b + M; }
  const geo = new THREE.BufferGeometry(), attr = (a) => new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', attr(pos)); geo.setAttribute('normal', attr(nor)); geo.setAttribute('aE', attr(eng)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  const cs = [...Array(M)].map((_, j) => { const a = (j / M) * TAU, c = Math.cos(a), s = Math.sin(a); return [sg(c, 0.8), sg(s, 0.9), s >= 0 ? 1 : -1]; });
  const skills = (list) => (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `600 ${h * 0.74}px "Clash Display",Arial`; x.textBaseline = 'middle'; const gap = h * 0.62; let line = [], tot = 0, i = 0; while (tot < w * 0.8 || i < list.length) { const s = list[i++ % list.length], m = x.measureText(s).width + gap * 2; if (tot + m > w * 1.35 && tot > w * 0.7) break; line.push([s, tot]); tot += m; } x.save(); x.scale(w / tot, 1); for (const [s, p] of line) { x.fillText(s, p + gap, h * 0.54); x.beginPath(); x.arc(p, h * 0.5, h * 0.09, 0, TAU); x.fill(); } x.restore(); };
  const all = groups.flatMap((q) => q.items), engT = textTexture(skills(all.filter((_, i) => i % 2 === 0)), small ? 4096 : 8192, 160); engT.wrapS = THREE.RepeatWrapping;
  const uni = { uA: { value: c3('#ff6a1a') }, uB: { value: c3('#2450ff') }, uC: { value: c3('#ff6ab0') }, uDark: { value: 0 }, uR: { value: new THREE.Matrix3() }, uCI: { value: new THREE.Matrix4() }, uNI: { value: [new THREE.Matrix4(), new THREE.Matrix4()] }, tCard: { value: blank }, tVid: { value: blank }, tName: { value: [blank, blank] }, tEng: { value: engT }, tBack: { value: blank }, uRes: { value: new THREE.Vector2(1, 1) }, uCO: { value: 0 }, uCV: { value: 0 }, uNO: { value: 0 }, uEng: { value: 0 }, uFlow: { value: 0 }, uTile: { value: 47 }, uBack: { value: small ? 0 : 1 } };
  const metal = new THREE.ShaderMaterial({ uniforms: uni, side: THREE.DoubleSide, toneMapped: false, vertexShader: 'attribute vec3 aE;varying vec3 vN,vP,vE;void main(){vN=normal;vP=position;vE=aE;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 vN,vP,vE;${METAL}void main(){gl_FragColor=vec4(metal(vP,vN,vE),1.);}` });
  const band = new THREE.Mesh(geo, metal); band.frustumCulled = false; scene.add(band);
  const drop = new THREE.InstancedMesh(new THREE.SphereGeometry(1, small ? 20 : 36, small ? 14 : 24), new THREE.ShaderMaterial({ uniforms: uni, toneMapped: false, vertexShader: 'varying vec3 vN,vP;void main(){vec4 p=instanceMatrix*vec4(position,1.);vN=mat3(instanceMatrix)*normal;vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 vN,vP;${METAL}void main(){gl_FragColor=vec4(metal(vP,vN,vec3(0.,9.,1.)),1.);}` }), NB); drop.frustumCulled = false; scene.add(drop);
  const B = [...Array(NB)].map((_, i) => ({ u: (i * 0.618) % 1, a: i * 2.4, r: 0.6 + ((i * 7) % 5) * 0.2, s: 0.045 + ((i * 13) % 7) * 0.011, p: new THREE.Vector3(), v: new THREE.Vector3(), first: true }));

  /* --- the name, seen only as a reflection in the metal: the page draws the real letters --- */
  const names = [0, 1].map((i) => { const u = { map: { value: blank }, uR: { value: 1 }, uO: { value: 1 }, uDark: uni.uDark }; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D map;uniform float uR,uO;void main(){float y=v.y+(1.-uR)*(1.+.35*v.x);float a=y>1.?0.:texture2D(map,vec2(v.x,y)).a;gl_FragColor=vec4(vec3(.0033,.0037,.0052),a*uO);}' })); m.visible = false; m.renderOrder = 2; scene.add(m); return { m, u, x: 0, y: 0 }; });

  /* --- project screens --- */
  const plane = new THREE.PlaneGeometry(1, 1, 48, 14), cards = [], loads = [], loader = new THREE.TextureLoader();
  const ready = Promise.all([document.fonts.load('600 40px "Clash Display"').catch(() => {}), ...P.projects.map((p, i) => {
    const u = { map: { value: blank }, vid: { value: blank }, uV: { value: 0 }, uBend: { value: 0 }, uTw: { value: 0 }, uO: { value: 0 }, uIA: { value: 1.7778 }, uVA: { value: 1.7778 }, uS: { value: new THREE.Vector2(6, 4) }, uG: { value: 0 } };
    const m = new THREE.Mesh(plane, new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.DoubleSide, toneMapped: false,
      vertexShader: 'varying vec2 vU;uniform float uBend,uTw;void main(){vU=uv;vec3 p=position;float x=p.x*2.;p.z+=uBend*(1.-x*x)*1.6;float a=uTw*p.x;p.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.yz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: `varying vec2 vU;uniform sampler2D map,vid;uniform float uV,uO,uIA,uVA,uG;uniform vec2 uS;
        vec2 fit(vec2 u,float ia){float a=uS.x/uS.y;vec2 s=a>ia?vec2(1.,ia/a):vec2(a/ia,1.);return (u-.5)*s+.5;}
        vec3 lin(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
        void main(){vec2 q=abs(vU-.5)*uS-uS*.5+.22;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.22;float aa=fwidth(d);float a=1.-smoothstep(-aa,0.,d);if(a<.01)discard;
          vec3 c=mix(texture2D(map,fit(vU,uIA)).rgb,lin(texture2D(vid,fit(vU,uVA)).rgb),uV);
          float s=vU.x*.8+vU.y*.5-uG;c+=.02*(1.-uV)*exp(-s*s*60.);c+=.25*smoothstep(-.035,-.0,d);gl_FragColor=vec4(c,a*uO);}` }));
    m.visible = false; m.renderOrder = 3; scene.add(m); cards[i] = { m, u, a: 0, h: 0, v: 0 };
    const load = () => new Promise((res) => loader.load(poster(p), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; u.map.value = u.vid.value = t; u.uIA.value = t.image.width / t.image.height; gl.initTexture(t); tick(); res(); }, undefined, () => { tick(); res(); })); loads.push(load); if (phone) return tick();
    return load();
  })]).then(() => { engT.userData.draw(engT.userData.x, engT.userData.c.width, 160); engT.needsUpdate = true; });

  /* --- passes: shadow silhouette, picture, glow, final --- */
  const RT = (w, h, o) => new THREE.WebGLRenderTarget(w, h, o), low = { depthBuffer: false };
  const ra = RT(256, 144, low), rb = RT(256, 144, low), hf = { type: THREE.HalfFloatType }, main = RT(4, 4, { ...hf, samples: 4 }), prev = RT(4, 4, { ...hf, ...low }), g1 = RT(4, 4, { ...hf, ...low }), g2 = RT(4, 4, { ...hf, ...low });
  const sil = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide, toneMapped: false }), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', pass = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: `varying vec2 v;${f}`, depthTest: false, depthWrite: false, toneMapped: false });
  const blur = pass({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float f=float(i)/9.,k=exp(-f*f*2.6);s+=texture2D(t,v+d*f).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}');
  const back = pass({ t: { value: ra.texture }, bg: { value: SILVER.clone() }, gc: { value: c3('#fff') }, gp: { value: new THREE.Vector2(0.6, 0.5) }, ga: { value: 0 }, dk: uni.uDark, asp: { value: 1.7 }, lit: { value: 1 } }, `uniform sampler2D t;uniform vec3 bg,gc;uniform vec2 gp;uniform float ga,dk,asp,lit;
    void main(){vec2 q=(v-gp)*vec2(asp,1.);float d=dot(q,q);vec3 c=bg;c*=1.+.05*lit*(1.-dk)*exp(-dot((v-vec2(.25,.9))*vec2(asp,1.),(v-vec2(.25,.9))*vec2(asp,1.))*1.6);
      vec3 tint=mix(c*mix(vec3(1.),gc*1.25+.12,.9),c+gc*.045+vec3(.004,.006,.02),dk);c=mix(c,tint,ga*exp(-d*2.4));
      float a=texture2D(t,v-vec2(.03,-.055)).r;c=mix(c,c*mix(vec3(.34,.35,.42),gc*.3+.1,ga*.5),a*.44*(1.-dk));gl_FragColor=vec4(c,1.);}`);
  const copy = pass({ t: { value: null } }, 'uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}');
  const bright = pass({ t: { value: null }, k: { value: 0.93 } }, 'uniform sampler2D t;uniform float k;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(k,1.,l),1.);}');
  const final = pass({ t: { value: null }, b: { value: null }, ca: { value: 0 }, gb: { value: 0.3 }, vg: { value: 0.1 } }, `uniform sampler2D t,b;uniform float ca,gb,vg;
    void main(){vec2 q=v-.5;vec2 o=q*ca*dot(q,q);vec3 c=vec3(texture2D(t,v-o).r,texture2D(t,v).g,texture2D(t,v+o).b);c+=texture2D(b,v).rgb*gb;c*=1.-vg*smoothstep(.25,.95,dot(q,q)*2.);
      c=clamp(c,0.,1.);c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(n-.5)*.009,1.);}`);
  const run = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(qs, qc); };

  /* --- liquid: a wave equation along the band --- */
  const NP = 240, wh = new Float32Array(NP * 3), wv = new Float32Array(NP * 3), wa = new Float32Array(NP * 3), near01 = new Float32Array(NP);
  let pace = 3.4, seat = -1; const seen = new Set();
  let W = 1, H = 1, wait = 0.6, thin = 1, grow = 1, growing = false, group = -1, engG = -1, tall = !!phone, closedNow = 0, acc = 0, mx = 0, my = 0, burst = 0, nameOn = 0, reveal = 1;
  const C = new Float32Array((N + 1) * 3), T = new Float32Array((N + 1) * 3), F = new Float32Array((N + 1) * 3), WD = new Float32Array(N + 1), TW = new Float32Array(N + 1), AX = new Float32Array((N + 1) * 3), SL = new Float32Array(N + 1);
  const A = [0, 0, 0], Q = [0, 0, 0], vA = new THREE.Vector3(), vB = new THREE.Vector3(), vR = new THREE.Vector3(), vU = new THREE.Vector3(), m4 = new THREE.Matrix4(), qi = new THREE.Quaternion(), e = new THREE.Euler(), ray = new THREE.Raycaster(), col = BASE.map((c) => c.clone());
  function pluck(u, dir, amp, width = 7) { const c = u * NP; for (let i = 0; i < NP; i++) { let d = i - c; if (closedNow > 0.5) d -= Math.round(d / NP) * NP; const g = Math.exp(-(d * d) / (width * width)) * amp; wv[i * 3] += dir.x * g; wv[i * 3 + 1] += dir.y * g; wv[i * 3 + 2] += dir.z * g; } }
  function liquid(dt) {
    acc = Math.min(acc + dt, 0.05); const h = 1 / 240, c2 = 95 * 95, wrap = closedNow > 0.98;
    while (acc >= h) { acc -= h;
      for (let i = 0; i < NP; i++) { const p = i ? i - 1 : wrap ? NP - 1 : 0, q = i < NP - 1 ? i + 1 : wrap ? 0 : NP - 1; for (let d = 0; d < 3; d++) { const k = i * 3 + d; wa[k] = c2 * (wh[p * 3 + d] - 2 * wh[k] + wh[q * 3 + d]) + 260 * (wv[p * 3 + d] - 2 * wv[k] + wv[q * 3 + d]) * 0.12 - wh[k] * 16 - wv[k] * 2.5; } }
      for (let k = 0; k < NP * 3; k++) { wv[k] += wa[k] * h; wh[k] = clamp(wh[k] + wv[k] * h, -0.75, 0.75); } }
  }

  const FX = new Map(), HP = new Float32Array(3 * 241), near = (v, q) => v + Math.round((q - v) / TAU) * TAU;
  function turn(node, t) { // how far a frame carried once around a closed curve comes back rotated
    const k = 240, at = (i) => { const p = ((i - 1 + k) % k) * 3, q = ((i + 1) % k) * 3, x = HP[q] - HP[p], y = HP[q + 1] - HP[p + 1], z = HP[q + 2] - HP[p + 2], l = 1 / (Math.hypot(x, y, z) || 1); return [x * l, y * l, z * l]; };
    for (let i = 0; i < k; i++) { node.f(i / k, t, A, tall); HP[i * 3] = A[0]; HP[i * 3 + 1] = A[1]; HP[i * 3 + 2] = A[2]; }
    let x = 0, y = 0.98, z = 0.2, s; for (let i = 0; i <= k; i++) { const a = at(i % k), d = x * a[0] + y * a[1] + z * a[2]; x -= a[0] * d; y -= a[1] * d; z -= a[2] * d; const l = 1 / (Math.hypot(x, y, z) || 1); x *= l; y *= l; z *= l; if (!i) s = [x, y, z]; }
    const a = at(0), v = Math.atan2((y * s[2] - z * s[1]) * a[0] + (z * s[0] - x * s[2]) * a[1] + (x * s[1] - y * s[0]) * a[2], x * s[0] + y * s[1] + z * s[2]), r = FX.has(node) ? near(v, FX.get(node)) : v; FX.set(node, r); return r;
  }
  const total = (node, t) => { const fx = node.closed ? turn(node, t) : 0; return (u) => node.tw(u, t, tall) + fx * u; };
  const LAY = new Float32Array(241);
  function lay(node, t) { // twist that keeps the strip's width along a given axis, so it lies like a coil
    const k = 240, d = node.along, p = [0, 0, 0], q = [0, 0, 0]; let x = 0, y = 0.98, z = 0.2;
    for (let i = 0; i <= k; i++) { node.f(clamp(i / k - 0.001), t, p, tall); node.f(clamp(i / k + 0.001), t, q, tall); let a = q[0] - p[0], b = q[1] - p[1], c = q[2] - p[2]; let l = 1 / (Math.hypot(a, b, c) || 1); a *= l; b *= l; c *= l; let e = x * a + y * b + z * c; x -= a * e; y -= b * e; z -= c * e; l = 1 / (Math.hypot(x, y, z) || 1); x *= l; y *= l; z *= l;
      e = d[0] * a + d[1] * b + d[2] * c; const g = d[0] - a * e, h = d[1] - b * e, m = d[2] - c * e, an = Math.atan2((y * m - z * h) * a + (z * g - x * m) * b + (x * h - y * g) * c, x * g + y * h + z * m); LAY[i] = i ? near(an, LAY[i - 1]) : layA === undefined ? an : near(an, layA); }
    layA = LAY[0]; return (u) => { const v = clamp(u) * k, i = Math.min(k - 1, Math.floor(v)); return lerp(LAY[i], LAY[i + 1], v - i); };
  }
  const layOnly = (m, t) => { const keep = layA; layA = undefined; const f = lay(m, t), c = LAY.slice(); layA = keep; return (u) => { const v = clamp(u) * 240, i = Math.min(239, Math.floor(v)); return lerp(c[i], c[i + 1], v - i); }; };
  let layA; const workNode = (w, t) => { const m = spiral(w); return { f: m.f, tot: lay(m, t), w: m.w, closed: 0 }; };
  const resolve = (i, w, t) => { if (i === 2) return workNode(w, t); const m = (tall ? NODES : WIDE)[i]; return { f: m.f, tot: m.along ? layOnly(m, t) : total(m, t), w: m.w, closed: m.closed, key: m }; };

  function build(S, { t, mouse, still, dt, w }) {
    const i0 = Math.min(NODES.length - 2, Math.floor(S)); let k = clamp((S - i0 - 0.08) / 0.84); if (k < 0.0015) k = 0; if (k > 0.9985) k = 1; // each shape is whole a little before and after its section settles
    const a = k < 1 ? resolve(i0, w, t) : null, b = k > 0 ? resolve(i0 + 1, w, t) : null, na = a || b, nb = b || a;
    vR.setFromMatrixColumn(cam.matrixWorld, 0); vU.setFromMatrixColumn(cam.matrixWorld, 1); const mw = m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements, asp = W / H;
    closedNow = lerp(na.closed, nb.closed, k); if (!still) liquid(dt);
    const vx = (mouse.tx - mx) * asp, vy = mouse.ty - my; mx = mouse.tx; my = mouse.ty; const speed = clamp(Math.hypot(vx, vy), 0, 0.25), stir = mouse.on && !still && speed > 0.0008, calm = 1 - 0.75 * smooth(5.3, 5.95, S);
    let best = 9, bestU = 0; const tk = smooth(0, 1, k);
    for (let i = 0; i <= N; i++) {
      const u = i / N, q = k === 0 ? 0 : k === 1 ? 1 : smooth(0, 1, clamp(k * 1.28 - u * 0.28));
      na.f(u, t, A, tall); if (q > 0 && nb !== na) { nb.f(u, t, Q, tall); const arc = Math.sin(q * Math.PI) * 1.8; for (let d = 0; d < 3; d++) A[d] = lerp(A[d], Q[d], q); A[2] += arc; A[1] += arc * 0.45 * Math.sin(u * TAU * 2 + 1); }
      const x = u * NP - 0.5, j = Math.floor(x), f = x - j, wr = closedNow > 0.98, I = (m) => (wr ? (m + NP) % NP : clamp(m, 0, NP - 1)) * 3, p0 = I(j - 1), p1 = I(j), p2 = I(j + 1), p3 = I(j + 2);
      for (let d = 0; d < 3; d++) { const y0 = wh[p0 + d], y1 = wh[p1 + d], y2 = wh[p2 + d], y3 = wh[p3 + d]; A[d] += y1 + 0.5 * f * (y2 - y0 + f * (2 * y0 - 5 * y1 + 4 * y2 - y3 + f * (3 * (y1 - y2) + y3 - y0))); }
      const cw = mw[3] * A[0] + mw[7] * A[1] + mw[11] * A[2] + mw[15]; if (cw > 0.5) { const dx = ((mw[0] * A[0] + mw[4] * A[1] + mw[8] * A[2] + mw[12]) / cw - mouse.tx) * asp, dy = (mw[1] * A[0] + mw[5] * A[1] + mw[9] * A[2] + mw[13]) / cw - mouse.ty, r2 = dx * dx + dy * dy; if (r2 < best) { best = r2; bestU = u; }
        if (stir && r2 < 0.07 && i % 3 === 0) { const g = (1 - r2 / 0.07) ** 2 * calm * 19, m = Math.min(NP - 1, Math.floor(u * NP)) * 3; wv[m] += (vR.x * vx + vU.x * vy) * g; wv[m + 1] += (vR.y * vx + vU.y * vy) * g; wv[m + 2] += (vR.z * vx + vU.z * vy) * g + speed * g * 0.4; } }
      C[i * 3] = A[0]; C[i * 3 + 1] = A[1]; C[i * 3 + 2] = A[2];
      WD[i] = lerp(na.w(u), nb.w(u), q) * lerp(smooth(0, 0.05, u) * smooth(0, 0.05, 1 - u), 1, smooth(0.975, 1, closedNow)) * thin * (k === 0 || k === 1 ? 1 : 1 - 0.6 * Math.sin(k * Math.PI) ** 0.8); TW[i] = lerp(na.tot(u), nb.tot(u), tk);
    }
    near01.u = bestU;
    const shut = closedNow > 0.999; let len = 0;
    for (let i = 0; i <= N; i++) { let p = i - 1, q = i + 1; if (shut) { p = (i - 1 + N) % N; q = (i + 1) % N; } else { p = Math.max(0, p); q = Math.min(N, q); }
      const x = C[q * 3] - C[p * 3], y = C[q * 3 + 1] - C[p * 3 + 1], z = C[q * 3 + 2] - C[p * 3 + 2], l = 1 / (Math.hypot(x, y, z) || 1); T[i * 3] = x * l; T[i * 3 + 1] = y * l; T[i * 3 + 2] = z * l; if (i) len += Math.hypot(C[i * 3] - C[i * 3 - 3], C[i * 3 + 1] - C[i * 3 - 2], C[i * 3 + 2] - C[i * 3 - 1]); SL[i] = len; }
    let x = 0, y = 0.98, z = 0.2; // carry a frame along the curve without spinning it
    for (let i = 0; i <= N; i++) { const a0 = T[i * 3], a1 = T[i * 3 + 1], a2 = T[i * 3 + 2], d = x * a0 + y * a1 + z * a2; x -= a0 * d; y -= a1 * d; z -= a2 * d; const l = 1 / (Math.hypot(x, y, z) || 1); x *= l; y *= l; z *= l; F[i * 3] = x; F[i * 3 + 1] = y; F[i * 3 + 2] = z; }
    let cor = 0; if (shut) { const cx = y * F[2] - z * F[1], cy = z * F[0] - x * F[2], cz = x * F[1] - y * F[0], fix = Math.atan2(cx * T[0] + cy * T[1] + cz * T[2], x * F[0] + y * F[1] + z * F[2]), have = TW[N] - TW[0]; cor = near(fix, have) - have; }
    for (let i = 0; i <= N; i++) {
      const u = i / N, an = TW[i] + cor * u, c = Math.cos(an), s1 = Math.sin(an), f = i * 3, nx = F[f], ny = F[f + 1], nz = F[f + 2], tx = T[f], ty = T[f + 1], tz = T[f + 2], bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;
      const ax = nx * c + bx * s1, ay = ny * c + by * s1, az = nz * c + bz * s1, ox = bx * c - nx * s1, oy = by * c - ny * s1, oz = bz * c - nz * s1, wd = WD[i] * smooth(0, 0.05, grow * 1.05 - u); AX[f] = ax; AX[f + 1] = ay; AX[f + 2] = az;
      for (let j = 0; j < M; j++) { const p = (i * M + j) * 3, r = cs[j][0] * wd, h = cs[j][1] * 0.085 * Math.min(1, wd * 4); pos[p] = C[f] + ax * r + ox * h; pos[p + 1] = C[f + 1] + ay * r + oy * h; pos[p + 2] = C[f + 2] + az * r + oz * h; eng[p] = SL[i]; eng[p + 1] = cs[j][0]; eng[p + 2] = cs[j][2]; }
    }
    for (let i = 0; i <= N; i++) { let p = i - 1, q = i + 1; if (shut) { if (i === 0) p = N - 1; if (i === N) q = 1; } else { p = Math.max(0, p); q = Math.min(N, q); }
      for (let j = 0; j < M; j++) { const a = (q * M + j) * 3, b = (p * M + j) * 3, c = (i * M + ((j + 1) % M)) * 3, d = (i * M + ((j - 1 + M) % M)) * 3, ux = pos[a] - pos[b], uy = pos[a + 1] - pos[b + 1], uz = pos[a + 2] - pos[b + 2], wx = pos[c] - pos[d], wy = pos[c + 1] - pos[d + 1], wz = pos[c + 2] - pos[d + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx, l = 1 / (Math.hypot(x, y, z) || 1), m = (i * M + j) * 3; nor[m] = x * l; nor[m + 1] = y * l; nor[m + 2] = z * l; } }
    for (const k of ['position', 'normal', 'aE']) geo.attributes[k].needsUpdate = true;
  }
  function beads(S, { t, dt, still }) { // a few droplets that keep to the band, thrown off by a ripple
    B.forEach((b, i) => { const u = (b.u + t * 0.006) % 1, k = Math.floor(u * N) * 3, wd = WD[k / 3], an = b.a + t * 0.3, r = wd + b.r;
      vA.set(C[k] + AX[k] * r * Math.cos(an), C[k + 1] + AX[k + 1] * r * Math.cos(an) + Math.sin(an) * r * 0.8, 0.8 + C[k + 2] + AX[k + 2] * r * Math.cos(an) + Math.sin(an * 1.3) * 0.5);
      if (b.first || still || vA.distanceToSquared(b.p) > 160) { b.p.copy(vA); b.first = false; }
      if (burst) { vB.set(C[k], C[k + 1], C[k + 2]); vB.sub(b.p).multiplyScalar(-6); b.v.add(vB).add(vR.clone().multiplyScalar(Math.sin(i * 9.1) * 7)).addScaledVector(vU, Math.cos(i * 5.3) * 7); }
      b.v.addScaledVector(vB.copy(vA).sub(b.p), 16 * dt).multiplyScalar(Math.exp(-2.6 * dt)); b.p.addScaledVector(b.v, dt); if (!still) b.p.lerp(vA, 1 - Math.exp(-1.2 * dt));
      const sp = b.v.length(), s = b.s * thin * smooth(0, 0.3, grow - u * 0.7); if (sp > 0.4) qi.setFromUnitVectors(vB.set(0, 1, 0), vA.copy(b.v).divideScalar(sp)); else qi.identity(); drop.setMatrixAt(i, m4.compose(b.p, qi, vB.set(s / (1 + sp * 0.03), s * (1 + sp * 0.07), s / (1 + sp * 0.03)))); });
    drop.instanceMatrix.needsUpdate = true; burst = 0;
  }

  const pick = (m) => { ray.setFromCamera(vA.set(m.tx, m.ty, 0), cam); const h = ray.intersectObjects(cards.filter((c) => c.a > 0.6).map((c) => c.m))[0]; return h ? cards.findIndex((c) => c.m === h.object) : -1; };
  const poke = () => { const u = near01.u || 0; pluck(u, vA.copy(vU).multiplyScalar(1).addScaledVector(vB.set(0, 0, 1), 0.7), 25, 7); pluck((u + 0.075) % 1, vA.multiplyScalar(-1), 20, 7); burst = 1; };
  const point = (v) => { v.project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; };

  return {
    ready,
    begin(intro) { if (intro) { grow = 0; reveal = 0; growing = true; pace = 3.4; wait = 0.6; } gl.compile(scene, cam); },
    resize(w, h, d, ph) { W = w; H = h; tall = !!ph; if (!tall && phone) { phone = false; loads.forEach((f) => f()); } const half = 5.36 * (w / h); RING.x = tall ? Math.min(half * 0.96, 7.1) : Math.min(7.1, half * 0.8); RING.y = tall ? 3.8 : 4.0; RING.w = tall ? Math.min(0.78, 0.2 + half * 0.08) : 0.78; gl.setPixelRatio(d); gl.setSize(w, h, false); const x = Math.round(w * d), y = Math.round(h * d); main.setSize(x, y); prev.setSize(x >> 1, y >> 1); g1.setSize(x >> 2, y >> 2); g2.setSize(x >> 2, y >> 2); uni.uRes.value.set(x, y); },
    /* line up the mirrored letters with the heading: rects in px inside the first screen */
    letters(list) { nameOn = tall || H < 2 || list.some((r) => !(r.w > 0)) ? 0 : 1; if (!nameOn) return false; const U = (2 * (19 - LZ) * Math.tan((15 * Math.PI) / 180)) / H;
      list.forEach((r, i) => { const q = names[i], pad = r.size * 0.12, w = r.w + pad * 2, h = r.size * 1.25, k = Math.min(3, 3800 / w); q.u.map.value.dispose?.(); q.u.map.value = textTexture((x, cw, ch) => { x.fillStyle = '#000'; x.font = `600 ${r.size * k}px "Clash Display",Arial`; x.letterSpacing = `${-0.028 * r.size * k}px`; x.textBaseline = 'alphabetic'; x.fillText(r.text, pad * k, ch * 0.76); }, Math.round(w * k), Math.round(h * k)); uni.tName.value[i] = q.u.map.value;
        q.m.scale.set(w * U, h * U, 1); q.x = (r.x - pad + w / 2 - W / 2) * U; q.y = -(r.base - h * 0.76 + h / 2 - H / 2) * U; }); return true; },
    poke,
    // phones: the canvas has moved into another section's frame; the band draws itself there the first time
    seat(i, still) { if (i === seat) return; seat = i; wh.fill(0); wv.fill(0); B.forEach((b) => (b.first = true)); if (!seen.has(i) && !still && !(i === 0 && growing)) { grow = 0; wait = 0; pace = 1.7; growing = true; } else if (seen.has(i) || still) { grow = 1; growing = false; } seen.add(i); },
    play(i, v) { const c = cards[i]; if (v) { c.u.vid.value?.userData.video && c.u.vid.value.dispose(); const t = new THREE.VideoTexture(v); t.userData.video = v; t.update = () => {}; Object.defineProperty(t, 'needsUpdate', { set() {} }); /* it would copy every frame by itself: refresh() decides instead */ t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; c.u.vid.value = t; this.refresh(i); c.u.uVA.value = v.videoWidth / v.videoHeight || 1.7778; c.v = 1; } else c.v = 0; },
    rect(i) { const c = cards[i]; if (!c?.m.visible || c.a < 0.5) return null; const r = { l: 1e9, t: 1e9, r: 0, b: 0 }; for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { const [X, Y] = point(vA.set(x, y, 0).applyMatrix4(c.m.matrixWorld)); r.l = Math.min(r.l, X); r.r = Math.max(r.r, X); r.t = Math.min(r.t, Y); r.b = Math.max(r.b, Y); } return r; },
    // copy the video's current frame into the card, only when the picture has moved on
    refresh(i) { const t = cards[i]?.u.vid.value, v = t?.userData.video; if (v && v.readyState > 1 && t.userData.at !== v.currentTime) { t.userData.at = v.currentTime; t.version++; t.source.needsUpdate = true; } },
    // the playing card's place on screen once it faces the viewer, so the page can lay the real video over it
    flat(i, w, vel) { const c = cards[i]; if (!c?.v || c.u.uV.value < 0.985 || Math.abs(w - i) > 0.012 || Math.abs(vel) > 0.02) return null; const r = this.rect(i); return r && { ...r, round: (0.22 / c.m.scale.x) * (r.r - r.l) }; },
    group(g) { group = g; if (g >= 0) pluck(near01.u || 0.5, vA.copy(vU), 5); },
    hover(m) { const i = m.on ? pick(m) : -1; cards.forEach((c, k) => (c.hot = k === i)); return i; },
    click(m) { const i = pick(m); if (i < 0) poke(); return i; },
    update(o) {
      const { t, dt, w, vel, mouse, still, tone } = o; let S = o.S; const hp = tall ? 0 : o.hp || 0;
      if (growing) { wait -= dt; if (wait < 0) grow = Math.min(1, grow + dt / pace); reveal = smooth(0.12, 0.62, grow); if (grow === 1) growing = false; }
      const keep = grow; if (growing) grow = smooth(0, 1, grow) * 0.5 + (1 - (1 - grow) ** 2) * 0.5;
      const i0 = Math.min(WPOSES.length - 2, Math.floor(S)), k = smooth(0, 1, S - i0);
      const dive = smooth(0, 1, hp), P0 = (q) => (q.hero ? { ...q, p: [lerp(0, 2.6, dive), lerp(0, 1.1, dive), lerp(19, 10.5, dive)], t: [lerp(0, 1.6, dive), lerp(0, 0.5, dive), 0] } : q.fit ? { ...q, p: q.p.map((v, i) => q.t[i] + (v - q.t[i]) * Math.max(1, (q.fit * H) / W)) } : q.fn ? { ...q, ...q.fn(w) } : q.ring ? { ...q, s: [0, o.contact] } : q);
      if (tall) { const q = framed(FRAMES[S], W / H); pose(cam, q, q, 0, W, H); } else pose(cam, P0(WPOSES[i0]), P0(WPOSES[i0 + 1]), k, W, H);
      if (!still) { cam.position.addScaledVector(vR.setFromMatrixColumn(cam.matrixWorld, 0), mouse.x * lerp(0.28, 0.75, smooth(0, 1, S))); cam.position.addScaledVector(vU.setFromMatrixColumn(cam.matrixWorld, 1), mouse.y * lerp(0.16, 0.45, smooth(0, 1, S))); cam.updateMatrixWorld(); }
      build(S, o); beads(S, o); grow = keep;
      // light and colour
      const mix = (q) => { if (MOOD[q]) return MOOD[q]; const f = clamp(Math.floor(w), 0, n - 1), a = PC[f], b = PC[Math.min(n - 1, f + 1)]; col[0].copy(a).lerp(b, w - f); col[1].copy(BASE[1]); col[2].copy(col[0]).lerp(BASE[2], 0.5); return col; };
      const a = mix(i0).map((c) => c.clone()), b = mix(i0 + 1); [uni.uA, uni.uB, uni.uC].forEach((x, j) => { vA.set(lerp(a[j].r, b[j].r, k), lerp(a[j].g, b[j].g, k), lerp(a[j].b, b[j].b, k)); if (group >= 0 && Math.round(S) === 3) { const q = PC[(group + j) % n]; vA.set(q.r, q.g, q.b); } x.value.r = damp(x.value.r, vA.x, 4, dt); x.value.g = damp(x.value.g, vA.y, 4, dt); x.value.b = damp(x.value.b, vA.z, 4, dt); });
      uni.uDark.value = tall ? +(tone === 'dark') : damp(uni.uDark.value, tone === 'dark' ? 1 : 0, 4, dt); const inW = tall ? 0 : 1 - smooth(0.1, 0.6, Math.abs(S - 2)), bu = back.uniforms;
      bu.bg.value.copy(SILVER).lerp(NIGHT, uni.uDark.value); bu.gc.value.copy(uni.uA.value).lerp(uni.uB.value, uni.uDark.value); bu.ga.value = tall ? 0 : inW * 0.8 + uni.uDark.value * 0.6; bu.lit.value = +!tall; final.uniforms.vg.value = tall ? 0 : 0.1; // on phones the frame has exactly the page's colour, so it has no edges
      bu.asp.value = W / H; bu.gp.value.set(0.5, 0.52);
      uni.uR.value.setFromMatrix4(m4.makeRotationFromEuler(e.set(mouse.y * 0.25 + vel * 0.5, Math.sin(t * 0.22) * 0.28 + mouse.x * 0.35 + S * 0.25 + w * 0.12, Math.sin(t * 0.17) * 0.12)));
      const eg = 1 - smooth(0.12, 0.5, Math.abs(S - 3)); uni.uEng.value = eg; uni.uFlow.value = t * 0.004; if (eg > 0 && engG !== group) { engG = group; engT.userData.x && skills(group < 0 ? all.filter((_, i) => i % 2 === 0) : groups[group].items)(engT.userData.x, engT.userData.c.width, 160); engT.needsUpdate = true; }
      // the name
      const no = nameOn * (1 - smooth(0.1, 0.7, S)); uni.uNO.value = no * reveal * (1 - smooth(0, 0.35, hp)); names.forEach((q, i) => { if (no < 0.01) return; q.m.position.set(q.x + (i ? 1 : -1) * dive * 9, q.y + (i ? -1 : 1) * dive * 0.8, LZ + dive * 2); q.u.uR.value = smooth(0, 1, reveal * 1.4 - i * 0.4); q.u.uO.value = no; q.m.updateMatrixWorld(); uni.uNI.value[i].copy(q.m.matrixWorld).invert(); });
      // screens
      const cw = 8.3; let top = null; cards.forEach((c, i) => { const d = w - i, ad = Math.abs(d); c.a = inW * (1 - smooth(0, 0.9, ad) * 0.35); c.m.visible = inW > 0.01 && ad < 1.3 && d < 0.8; if (!c.m.visible) return;
        c.h = damp(c.h, c.hot || c.v ? 1 : 0, 8, dt); c.u.uV.value = damp(c.u.uV.value, c.v, 6, dt); const s = (0.58 + 0.42 * smooth(1, 0, ad)) * (0.7 + 0.3 * inW) * (1 + c.h * 0.04) * (c.v ? 1.05 : 1); c.sc = damp(c.sc || s, s, 8, dt); c.m.scale.set(cw * c.sc, cw * 0.5625 * c.sc, 1); c.u.uS.value.set(c.m.scale.x, c.m.scale.y);
        const free = 1 - c.u.uV.value; c.m.position.set(i * GAP + CX, Math.sin(t * 0.7 + i) * 0.08 - d * 1.1 - (1 - inW) * 5, 3.2 - ad * 3.2 + c.h * 0.4); c.m.rotation.set(-mouse.y * 0.12 * (1 - ad) * free, d * 0.8 + (mouse.x * 0.18 - 0.1) * free, -0.02 * free + d * 0.16);
        c.u.uBend.value = vel * 0.5 + d * 0.35; c.u.uTw.value = vel * 0.45 + d * 0.5; c.u.uO.value = inW * (1 - smooth(d > 0 ? 0.42 : 0.8, d > 0 ? 0.78 : 1.3, ad)); c.u.uG.value = 0.65 + mouse.x * 0.7 + Math.sin(t * 0.4 + i) * 0.35; c.m.updateMatrixWorld(); if (ad <= 0.5) top = c; });
      uni.uCO.value = 0; if (top) { uni.uCI.value.copy(top.m.matrixWorld).invert(); uni.tCard.value = top.u.map.value; uni.tVid.value = top.u.vid.value; uni.uCV.value = top.u.uV.value; uni.uCO.value = inW * smooth(0.5, 0.25, Math.abs(w - cards.indexOf(top))); }
      // draw
      const hid = cards.filter((c) => c.m.visible && c.u.uO.value < 0.55).map((c) => c.m).concat(names.map((q) => q.m).filter((m) => m.visible)); hid.forEach((m) => (m.visible = false)); scene.overrideMaterial = sil; gl.setRenderTarget(ra); gl.setClearColor(0, 1); gl.clear(); gl.render(scene, cam); scene.overrideMaterial = null; hid.forEach((m) => (m.visible = true));
      for (const r of [0.022, 0.05]) { blur.uniforms.t.value = ra.texture; blur.uniforms.d.value.set(r, 0); run(blur, rb); blur.uniforms.t.value = rb.texture; blur.uniforms.d.value.set(0, r * 1.7); run(blur, ra); }
      gl.setRenderTarget(main); gl.clear(); run(back, main); uni.tBack.value = prev.texture; gl.render(scene, cam);
      copy.uniforms.t.value = main.texture; if (!small) run(copy, prev);
      bright.uniforms.t.value = main.texture; run(bright, g1); for (const r of [0.012, 0.035]) { blur.uniforms.t.value = g1.texture; blur.uniforms.d.value.set(r, 0); run(blur, g2); blur.uniforms.t.value = g2.texture; blur.uniforms.d.value.set(0, (r * W) / H); run(blur, g1); }
      final.uniforms.t.value = main.texture; final.uniforms.b.value = g1.texture; final.uniforms.ca.value = still ? 0 : Math.max(0, Math.abs(vel) - 0.05) * 0.05 ; final.uniforms.gb.value = 0.32 + uni.uDark.value * 0.35; run(final, null);
    }
  };
}
