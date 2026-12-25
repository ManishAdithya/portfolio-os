/* The way in: four claw marks slash through the dark as the site loads, with the dragon moving behind them. Entering tears them open until nothing of the dark is left.
   While the scene is being built only opacity and transform move, so it stays smooth; the tearing is drawn frame by frame, once the building is over. */
const { sin, min, max, PI } = Math, sat = (x) => min(1, max(0, x)), ss = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const DARK = '#020506', MARKS = [[480, 56, 264, 512, 21], [664, 20, 400, 580, 32], [848, 24, 584, 588, 33], [1016, 68, 800, 520, 23]];   // from, to, half the width
const GLOW = [50, 45, 40, 35, 30, 25, 21, 17, 13, 9, 6].map((w, i) => [w, 0.018 + i * i * 0.0021]).concat([[3, 0.9]]);
// the dark, its holes and their glow, worked out per pixel: drawing the glow as strokes made the opening stutter
const SHADER = `precision highp float;uniform vec2 R;uniform float D,k,sx,u;uniform vec4 m[4];uniform vec4 n[4];
float edge(vec2 p,vec4 a,vec4 b){float t=(p.y-a.y)/(a.w*2.*b.x)+.5,c=clamp(t,0.,1.),d=(t-.5)*2.*b.x,e=sin(c*3.14159),x=p.x-a.x-a.z*d-37.*sx*e*(1.-k),j=c*64.,o=x<0.?sin(j*2.1+b.z)+sin(j*.9+b.w):-sin(j*1.7+b.w)-sin(j*.7+b.z);
float h=(b.y*sx*(1.+1.5*k)+k*k*R.x*.62)*pow(max(sin(pow(c,.72)*3.14159),0.),.85),q=(abs(x+-o*1.2*e*sx*(1.+5.*k))-h)*a.w/length(a.zw),f=abs(t-c)*2.*b.x*length(a.zw);return f>0.?length(vec2(max(q,0.),f)):q;}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;float d=1e5;for(int i=0;i<4;i++)d=min(d,edge(p,m[i],n[i]));float o=max(d,0.)/(u*(1.+k)),g=(.72*exp(-o/5.5)+.16*exp(-o/16.))*(1.-smoothstep(12.,27.,o)),l=1.-smoothstep(.9,2.2,d);vec3 c=mix(vec3(.008,.02,.024)+vec3(.21,1.,.75)*g,vec3(.8,1.,.95),l*.9);float a=smoothstep(-.6,.6,d);gl_FragColor=vec4(min(c,1.)*a,a);}`;
export function makeClaw(el, still) {
  const cover = el.querySelector('canvas'), gl = cover.getContext('webgl', { antialias: false }), g = gl ? null : cover.getContext('2d'), behind = el.querySelector('.behind'); let W, H, D, cuts = [], open = 0, tearing = false;
  const at = {}; if (gl) {
    const prog = gl.createProgram(); [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, SHADER]].forEach(([type, src]) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); gl.attachShader(prog, x); });
    gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); ['R', 'D', 'k', 'sx', 'u', 'm', 'n'].forEach((v) => (at[v] = gl.getUniformLocation(prog, v)));
  }
  // the outline of one mark. k: 0 as slashed, 1 torn past every edge of the screen
  const place = (i, k) => {
    const [ax, ay, bx, by, w] = MARKS[i], tall = H > W, sx = tall ? W / 830 : min(W / 1000, H * 0.93 / 720), sy = tall ? min(sx * 1.75, H * 0.76 / 600) : sx, X = (x) => W / 2 + (x - 640) * sx, Y = (y) => H * (tall ? 0.03 : 0.01) + y * sy;
    const x0 = X(ax), y0 = Y(ay), x1 = X(bx), y1 = Y(by); return { ax, bx, w, sx, mx: (x0 + x1) / 2, my: (y0 + y1) / 2 + (H / 2 - (y0 + y1) / 2) * k, dx: x1 - x0, dy: y1 - y0, far: 0.5 + 1.9 * k * max(1, H / (y1 - y0) * 0.7) };
  };
  const outline = (i, k) => {
    const { ax, bx, w, sx, mx, my, dx, dy, far } = place(i, k), A = [], B = [], n = 64;
    for (let j = 0; j <= n; j++) { const t = j / n, e = sin(t * PI), d = (t - 0.5) * 2 * far, half = (w * sx * (1 + 1.5 * k) + k * k * W * 0.62) * sin(t ** 0.72 * PI) ** 0.85, rough = 1.2 * e * sx * (1 + 5 * k), x = mx + dx * d + 37 * sx * e * (1 - k), y = my + dy * d; A.push([x - half + (sin(j * 2.1 + ax) + sin(j * 0.9 + bx)) * rough, y]); B.unshift([x + half + (sin(j * 1.7 + bx) + sin(j * 0.7 + ax)) * rough, y]); }
    return [...A, ...B];
  };
  const path = (p) => { const q = new Path2D(); p.forEach(([x, y]) => q.lineTo(x, y)); q.closePath(); return q; };
  function draw(k) {
    if (gl) { const M = MARKS.map((_, i) => place(i, k)); gl.viewport(0, 0, cover.width, cover.height); gl.uniform2f(at.R, W, H); gl.uniform1f(at.D, D); gl.uniform1f(at.k, k); gl.uniform1f(at.sx, M[0].sx); gl.uniform1f(at.u, min(W / 1000, H / 720) + 0.25); gl.uniform4fv(at.m, M.flatMap((q) => [q.mx, q.my, q.dx, q.dy])); gl.uniform4fv(at.n, M.flatMap((q) => [q.far, q.w, q.ax, q.bx])); gl.drawArrays(gl.TRIANGLES, 0, 3); return; }
    const P = MARKS.map((_, i) => path(outline(i, k))), u = min(W / 1000, H / 720) + 0.25; g.setTransform(D, 0, 0, D, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = DARK; g.fillRect(0, 0, W, H); g.lineJoin = 'round';
    for (const [w, a] of GLOW) { g.lineWidth = w * u * (1 + k); g.strokeStyle = w === 3 ? `rgba(200,255,240,${a})` : `rgba(53,255,192,${a})`; P.forEach((p) => g.stroke(p)); }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; P.forEach((p) => g.fill(p));
  }
  // each mark has a lid the colour of the dark, and a white flash that slashes down over it
  const svg = (cls, pts, x, y, w, h, extra) => `<svg class="${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" viewBox="${x} ${y} ${w} ${h}"><path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" ${extra}/></svg>`;
  function size() {
    if (tearing) return; W = innerWidth; H = el.clientHeight || innerHeight; D = min(devicePixelRatio || 1, 1.5); cover.width = W * D; cover.height = H * D; draw(0); el.querySelectorAll('.mark').forEach((m) => m.remove());
    const u = min(W / 1000, H / 720) + 0.25; cuts = MARKS.map((_, i) => { const p = outline(i, 0), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), m = 32 * u + 4, x = Math.floor(min(...xs) - m), y = Math.floor(min(...ys) - m), w = Math.ceil(max(...xs) + m) - x, h = Math.ceil(max(...ys) + m) - y, d = document.createElement('div'); d.className = `mark${i < open ? ' cut' : ''}`; d.innerHTML = svg('lid', p, x, y, w, h, `fill="${DARK}" stroke="${DARK}" stroke-width="${62 * u}" stroke-linejoin="round"`) + svg('slash', p, x, y, w, h, 'fill="#effffa"'); d.lastChild.style.transformOrigin = `${p[0][0] - x}px ${p[0][1] - y}px`; cover.after(d); return d; });
  }
  size(); addEventListener('resize', size); el.classList.add('drawn');
  if (!still) { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, src: 'assets/behind-the-claws.mp4' }); v.addEventListener('playing', () => v.classList.add('on')); behind.append(v); v.play().catch(() => {}); }
  return {
    cut() { cuts[open++]?.classList.add('cut'); },
    // the storm behind the marks sinks away while they widen, so what they open onto is the scene itself
    tear: (ms = 1500) => new Promise((done) => {
      tearing = true; removeEventListener('resize', size); el.querySelectorAll('.mark').forEach((m) => m.remove()); el.classList.add('tear'); const t0 = performance.now();
      const go = (now) => { const t = sat((now - t0) / ms), k = t * t * (0.5 + 0.5 * t); draw(k); cover.style.opacity = 1 - ss(0.86, 1, t); if (t > 0.72) behind.querySelector('video')?.pause(); if (t < 1) requestAnimationFrame(go); else done(); }; requestAnimationFrame(go);
    }),
  };
}
