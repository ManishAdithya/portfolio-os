/* One long path through the storm. Every stop on it is a pose; between stops the dragon flies the path for real,
   the body following the head like a train on rails. */
import * as THREE from 'three';
import { V } from './dragon.js';
export const BODY = 46, N = 256;
const v3 = (a) => (a.isVector3 ? a.clone() : V(...a));
export function makePath(stops) {
  const pts = [], at = [];
  stops.forEach((s, k) => {
    const p = s.pts.map(v3), look = v3(s.look).normalize();
    if (k) { // the way here from the last stop: out past the camera, round the back, in along the tail
      const a = at[k - 1], q = stops[k - 1], from = pts[a.i], d = v3(q.look).normalize(), n = p.length, tail = p[n - 1].clone().sub(p[n - 2]).normalize(), side = Math.sign(d.x) || 1, w = q.wide || 1;
      pts.push(from.clone().addScaledVector(d, 3.4), V(from.x + side * 6.5 * w, from.y + (q.rise ?? 1.6), 7.2), V(side * 17 * w, (q.rise ?? 1.6) * 2.4, 4), V(side * 23 * w, 3, -9), p[n - 1].clone().addScaledVector(tail, 7));
    } else { const n = p.length, tail = p[n - 1].clone().sub(p[n - 2]).normalize(); for (let i = 6; i > 0; i--) pts.push(p[n - 1].clone().addScaledVector(tail, i * 13).add(V(Math.sin(i * 1.7) * 5, Math.cos(i * 1.3) * 3, -i * 1.5))); }
    p.reverse().forEach((x) => pts.push(x)); at.push({ i: pts.length - 1, look, n: p.length });
  });
  { const d = at[at.length - 1].look, e = pts[pts.length - 1]; pts.push(e.clone().addScaledVector(d, 4), e.clone().addScaledVector(d, 12)); }
  // even steps along the whole curve
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), M = (pts.length - 1) * 80, raw = [c.getPoint(0)], len = [0]; for (let i = 1; i <= M; i++) { raw.push(c.getPoint(i / M)); len.push(len[i - 1] + raw[i].distanceTo(raw[i - 1])); }
  const total = len[M], S = 0.12, n = Math.floor(total / S), P = [], T = [], U = new Array(n + 1); for (let i = 0, j = 0; i <= n; i++) { while (j < M - 1 && len[j + 1] < i * S) j++; P.push(raw[j].clone().lerp(raw[j + 1], (i * S - len[j]) / (len[j + 1] - len[j] || 1))); }
  for (let i = 0; i <= n; i++) T.push(P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize());
  const stopsAt = at.map((a) => Math.min(n, Math.round(len[a.i * 80] / S))), carry = (u, t) => u.clone().addScaledVector(t, -u.dot(t)).normalize();
  at.forEach((a, k) => { // the back of the dragon: set at each head, carried down the body, twisted gently in between
    const h = stopsAt[k], Z = V().crossVectors(a.look, V(0, 1, 0)).normalize(), start = k ? Math.round(len[(a.i - a.n + 1) * 80] / S) : 0; U[h] = carry(V().crossVectors(Z, a.look), T[h]);
    for (let i = h - 1; i >= start; i--) U[i] = carry(U[i + 1], T[i]);
    if (k) { const p = stopsAt[k - 1]; for (let i = p + 1; i < start; i++) U[i] = carry(U[i - 1], T[i]); const e = carry(U[start - 1], T[start]), ang = Math.atan2(V().crossVectors(e, U[start]).dot(T[start]), e.dot(U[start])); for (let i = p + 1; i < start; i++) { const x = (i - p) / (start - p); U[i].applyAxisAngle(T[i], ang * x * x * (3 - 2 * x)); } }
  });
  for (let i = stopsAt[stopsAt.length - 1] + 1; i <= n; i++) U[i] = carry(U[i - 1], T[i]);
  const get = (A, d, o) => { const x = Math.max(0, Math.min(n - 1e-3, d / S)), i = Math.floor(x); return o.lerpVectors(A[i], A[i + 1], x - i); };
  return { at: stopsAt.map((i) => i * S), looks: at.map((a) => a.look), total, pos: (d, o) => get(P, d, o), dir: (d, o) => get(T, d, o).normalize(), up: (d, o) => get(U, d, o).normalize() };
}
/* the body, as a small float texture the graphics chip reads: position, back and direction for 256 places from head to tail */
export function makeBody() {
  const data = new Float32Array(N * 3 * 4), tex = new THREE.DataTexture(data, N, 3, THREE.RGBAFormat, THREE.FloatType), a = V(), T = V(), W = V(); tex.needsUpdate = true;
  const put = (i, r, v) => { const o = (r * N + i) * 4; data[o] = v.x; data[o + 1] = v.y; data[o + 2] = v.z; };
  return { tex, set(path, head, t, swim, up) { path.dir(head, T); W.copy(up).addScaledVector(T, -up.dot(T)).normalize(); path.up(head, a); const off = Math.atan2(V().crossVectors(a, W).dot(T), a.dot(W)); for (let i = 0; i < N; i++) { const s = (i / (N - 1)) * BODY, d = head - s; path.pos(d, a); if (swim) { const k = Math.min(1, s / 6) * swim; a.y += Math.sin(s * 0.42 - t * 2.4) * 0.55 * k; a.x += Math.cos(s * 0.35 - t * 1.9) * 0.3 * k; } put(i, 0, a); path.up(d, a); if (s < 11) { const k = 1 - s / 11; path.dir(d, T); a.applyAxisAngle(T, off * k * k * (3 - 2 * k)); } put(i, 1, a); path.dir(d, a).negate(); put(i, 2, a); } tex.needsUpdate = true; } };
}
export const SWAY = 'vec3 sw(vec3 p,float t){float a=smoothstep(-2.,-9.,p.z)*.4+1.;return vec3(.10*sin(p.y*.5+t*.7),.2*a*sin(p.x*.42+p.z*.3-t*1.05),.16*sin(p.x*.36+p.y*.4+t*.8));}';
export const bendCode = (N, L) => `uniform highp sampler2D bT;void bend(vec3 p,out vec3 q,out mat3 F){float x=-p.x/${L.toFixed(4)},u=clamp(x,0.,1.)*${(N - 1).toFixed(1)},f=fract(u);int i=int(u),j=min(i+1,${N - 1});vec3 c=mix(texelFetch(bT,ivec2(i,0),0).xyz,texelFetch(bT,ivec2(j,0),0).xyz,f),n=mix(texelFetch(bT,ivec2(i,1),0).xyz,texelFetch(bT,ivec2(j,1),0).xyz,f),T=normalize(mix(texelFetch(bT,ivec2(i,2),0).xyz,texelFetch(bT,ivec2(j,2),0).xyz,f));n=normalize(n-T*dot(n,T));vec3 b=cross(T,n);F=mat3(-T,n,-b);q=c+n*p.y-b*p.z+T*(-p.x-clamp(x,0.,1.)*${L.toFixed(4)});}`;
/* the arms: lim says which arm a point belongs to (where it joins, which side, how big, which one). Shoulder, elbow and claws turn in body space */
export const LIMBS = { value: new THREE.Vector4() };
const LIMB = `attribute vec4 lim;uniform vec4 lm;void turn(inout vec2 p,inout vec2 m,vec2 o,float a){float c=cos(a),s=sin(a);mat2 R=mat2(c,s,-s,c);p=o+R*(p-o);m=R*m;}
vec3 limb(vec3 p,inout vec3 n){if(lim.z<.01)return p;float k=lim.z,s=lim.y,h=lim.w*2.1,t=lm.x,f=lm.y,r=lm.z;vec3 q=vec3(-p.z*s,p.y,lim.x-p.x)/k,m=vec3(-n.z*s,n.y,-n.x);float w1=smoothstep(.3,.65,q.x),w2=smoothstep(1.2,1.55,q.x),w3=smoothstep(-1.05,-1.4,q.y);
float grip=.42*sin(t*1.15+h)*(1.-f)-.25*f-r*.7,elbow=.42*sin(t*.95+h*1.7)*(1.-f)+f*(.55+.3*sin(t*3.+h))-r*.5,swing=.26*sin(t*.8+h)*(1.-f)+f*(.5+.42*sin(t*3.+h+.9)),lift=.2*sin(t*.63+h*1.4)*(1.-f)+.12*f*sin(t*2.+h)+r*.55;
turn(q.yz,m.yz,vec2(-1.25,-.35),-grip*w3);turn(q.yz,m.yz,vec2(-.55,.55),-elbow*w2);turn(q.yz,m.yz,vec2(-.1,0.),-swing*w1);turn(q.xy,m.xy,vec2(.35,-.1),lift*w1);
n=vec3(-m.z,m.y,-m.x*s);return vec3(lim.x-q.z*k,q.y*k,-q.x*k*s);}`;
/* the lower jaw: everything on the head below the line of the mouth swings on a hinge at the back of it. x: how far, in radians */
export const JAWS = { value: 0 };
const HINGE = `uniform float jw;float jawOf(vec3 p){float l=-.31-.21*max(p.x,0.);return smoothstep(l+.035,l-.035,p.y)*smoothstep(.05,.5,p.x)*(1.-smoothstep(.5,.7,abs(p.z)));}
void swing(inout vec3 p,inout vec3 n){float a=-jw*jawOf(p),c=cos(a),s=sin(a);mat2 R=mat2(c,s,-s,c);p.xy=vec2(-.05,-.32)+R*(p.xy-vec2(-.05,-.32));n.xy=R*n.xy;}`;
/* a copy of a material that follows the body (bent) or just drifts with the air */
export function airborne(mat, body, time, bent) {
  const m = mat.clone();
  if (m.isShaderMaterial) { m.uniforms.tm = time; m.vertexShader = 'uniform float tm;' + SWAY + m.vertexShader.replace('gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);', 'vec4 q0=modelMatrix*vec4(position,1.);q0.xyz+=sw(q0.xyz,tm);gl_Position=projectionMatrix*viewMatrix*q0;'); return m; }
  m.onBeforeCompile = (s) => { s.uniforms.tm = time; if (bent) { s.uniforms.bT = { value: body.tex }; s.uniforms.lm = LIMBS; } else s.uniforms.jw = JAWS;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float tm;' + SWAY + (bent ? bendCode(N, BODY) + LIMB : HINGE));
    if (bent) s.vertexShader = s.vertexShader.replace('#include <defaultnormal_vertex>', 'vec3 tn=objectNormal,bp=position,bq;mat3 bF;\n#ifdef USE_INSTANCING\nmat3 im=mat3(instanceMatrix);tn/=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]));tn=im*tn;bp=(instanceMatrix*vec4(position,1.)).xyz;\n#else\nbp=limb(bp,tn);\n#endif\nbend(bp,bq,bF);vec3 transformedNormal=(viewMatrix*vec4(bF*tn,0.)).xyz;').replace('#include <project_vertex>', 'vec4 mvPosition=vec4(bq+sw(bq,tm),1.);mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;');
    else s.vertexShader = s.vertexShader.replace('#include <defaultnormal_vertex>', 'vec3 jp=position;swing(jp,objectNormal);\n#include <defaultnormal_vertex>').replace('#include <begin_vertex>', 'vec3 transformed=jp;').replace('#include <project_vertex>', 'vec4 mvPosition=modelMatrix*vec4(transformed,1.);mvPosition.xyz+=sw(mvPosition.xyz,tm);mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;'); };
  m.customProgramCacheKey = () => 'air' + (bent ? 1 : 0); return m;
}
