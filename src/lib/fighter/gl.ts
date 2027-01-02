/*
 * Draws the fighter: one small WebGL renderer, no library. Body lit like a grey sculpture, working muscles in the theme's
 * accent, a see-through opponent, a floor shadow, the path of the strike, and a ring where it lands.
 */
import { Rig, type Clip, type V3, type Skeleton } from './rig';

export interface Mesh extends Skeleton { n: number; i: number; min: V3; size: V3; muscles: string[]; buf: ArrayBuffer; off: number }
export function parseMesh(buf: ArrayBuffer): Mesh {
  const l = new DataView(buf).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, l)));
  return { ...m, buf, off: 4 + l };
}

const VS = `
attribute vec4 p; attribute vec3 n; attribute vec4 j; attribute vec4 w; attribute vec4 m; attribute float a;
uniform vec4 B[66]; uniform mat4 VP; uniform vec3 mn, sz; uniform vec4 place; uniform float mir, shadow;
varying vec3 N, P; varying float lit, gr, part, tone;
void main(){
  tone = p.w; vec4 q = vec4(mn + p.xyz * sz, 1.); vec3 o = vec3(0.), d = vec3(0.);
  for (int k = 0; k < 4; k++) { int i = int((k==0?j.x:k==1?j.y:k==2?j.z:j.w) + .5) * 3; float s = k==0?w.x:k==1?w.y:k==2?w.z:w.w;
    vec4 r0 = B[i], r1 = B[i+1], r2 = B[i+2];
    o += s * vec3(dot(r0,q), dot(r1,q), dot(r2,q)); d += s * vec3(dot(r0.xyz,n), dot(r1.xyz,n), dot(r2.xyz,n)); }
  o.x *= mir; d.x *= mir;
  float c = cos(place.w), s = sin(place.w);
  o = vec3(c*o.x + s*o.z, o.y, c*o.z - s*o.x) + place.xyz; d = vec3(c*d.x + s*d.z, d.y, c*d.z - s*d.x);
  if (shadow > .25) { o = vec3(o.x - o.y * .28, .002, o.z - o.y * .18); }
  P = o; N = d; lit = a; gr = m.z; part = m.w * 255.; gl_Position = VP * vec4(o, 1.);
}`;
const FS = `precision highp float;
varying vec3 N, P; varying float lit, gr, part, tone; uniform vec3 eye, acc; uniform float ghost, shadow, mode;
void main(){
  if (shadow > .25) { gl_FragColor = vec4(0.,0.,0.,.42 * shadow); return; }
  vec3 n = normalize(N), v = normalize(eye - P); if (!gl_FrontFacing) n = -n;
  float key = max(dot(n, normalize(vec3(-.45,.8,.55))), 0.), fill = max(dot(n, normalize(vec3(.8,.15,.3))), 0.), back = max(dot(n, normalize(vec3(.2,.3,-1.))), 0.);
  float up = n.y*.5+.5, rim = pow(1. - max(dot(n,v),0.), 3.), sp = pow(max(dot(n, normalize(normalize(vec3(-.45,.8,.55))+v)),0.), 28.);
  vec3 base = vec3(.50,.51,.54);
  float gl = 0.;
  if (part > 4.5) base = vec3(.16); else if (part > 3.5) base = vec3(.80,.81,.84); else if (part > 2.5) { base = vec3(.12,.125,.14); gl = .35; } else if (part > .5) { base = mix(vec3(.11,.115,.13), vec3(.72,.73,.76), smoothstep(.45,.55,tone)); gl = .05; } else base = mix(base, vec3(.17,.172,.185), tone);
  float L = smoothstep(.0, .8, lit) * (part > .5 ? .45 * (1. - smoothstep(.45,.55,tone)) : 1.);
  if (mode > 1.5) { gl_FragColor = vec4(1.,1.,1., L * (1. - .5 * gr)); return; }
  if (mode < .5 && ghost < .01) base = mix(base, acc, L * .92);
  base *= 1. - .5 * gr;
  float li = .2 * up + .12 + key * .92 + fill * .28 + back * .2;
  vec3 c = base * li + sp * (.10 + gl) + rim * (mode < .5 ? mix(vec3(.6,.62,.68), acc, .35) : vec3(.6,.62,.68)) * .38;
  if (mode < .5) c += acc * L * .10;
  c = c / (c * .28 + .86);
  if (ghost > .0) { float e = pow(1. - abs(dot(n,v)), 1.6); gl_FragColor = vec4(mix(base, vec3(.46,.50,.58), .62) * (li * .95 + .42) * (1. - .25 * gr) + e * .16, ghost * (.72 + .28 * e)); return; }
  gl_FragColor = vec4(pow(c, vec3(.92)), 1.);
}`;
const VT = `attribute vec3 p; attribute float a; uniform mat4 VP; varying float A; varying vec3 W; void main(){ A = a; W = p; gl_Position = VP * vec4(p,1.); }`;
const FT = `precision mediump float; varying float A; varying vec3 W; uniform vec3 acc; uniform float kind; void main(){
  if (kind > .5) { float r = length(W.xz - vec2(0., .5)); float g = max(smoothstep(.985,1.,abs(fract(r*2.5)-.5)*2.), 0.); gl_FragColor = vec4(vec3(1.), (.055 + g * .05) * smoothstep(1.9,.2,r)); return; }
  gl_FragColor = vec4(mix(acc, vec3(1.), .25), A); }`;

const persp = (fov: number, asp: number, n: number, f: number) => { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; };
const m4 = (a: number[], b: number[]) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };

export interface View { az: number; el: number; dist: number; at: V3 }
export interface Shot {
  clip: Clip; t: number; view: View; accent: V3;
  /** Muscles to light, 0-1. */
  lit: Record<string, number>;
  foe?: { clip: Clip; t: number; z: number; x?: number; turn?: number };
  /** Two points whose path is drawn while the strike travels. */
  trail?: { a: string; b: string; from: number; to: number };
  hit?: { at: V3; age: number };
  /** 0 full colour, 1 grey only, 2 just the lit muscles (the two layers of a card picture). */
  mode?: 0 | 1 | 2;
}

export class Stage {
  private gl: WebGLRenderingContext; private prog: WebGLProgram; private flat: WebGLProgram; private rig: Rig; private vb: WebGLBuffer; private ib: WebGLBuffer; private ab: WebGLBuffer; private db: WebGLBuffer;
  private u: Record<string, WebGLUniformLocation | null> = {}; private litKey = ''; private mus: Uint8Array;
  constructor(private canvas: HTMLCanvasElement, private mesh: Mesh, keep = false) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: keep });
    if (!gl) throw new Error('no webgl');
    this.gl = gl; this.rig = new Rig(mesh);
    const mk = (v: string, f: string, at: string[]) => {
      const p = gl.createProgram()!;
      for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const sh = gl.createShader(k)!; gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh) || 'shader'); gl.attachShader(p, sh); }
      at.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); return p;
    };
    this.prog = mk(VS, FS, ['p', 'n', 'j', 'w', 'm', 'a']); this.flat = mk(VT, FT, ['p', 'a']);
    for (const k of ['B', 'VP', 'mn', 'sz', 'place', 'mir', 'shadow', 'eye', 'acc', 'ghost', 'mode']) this.u[k] = gl.getUniformLocation(this.prog, k);
    for (const k of ['VP', 'acc', 'kind']) this.u['f' + k] = gl.getUniformLocation(this.flat, k);
    const n = mesh.n, o = mesh.off, vbytes = n * 24, b = () => gl.createBuffer()!;
    this.vb = b(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(mesh.buf, o, vbytes), gl.STATIC_DRAW);
    this.ib = b(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(mesh.buf, o + vbytes, mesh.i * 2), gl.STATIC_DRAW);
    this.ab = b(); this.db = b(); this.mus = new Uint8Array(mesh.buf, o + n * 20, n * 4);
  }
  get solver() { return this.rig; }
  private light(lit: Record<string, number>) {
    const k = JSON.stringify(lit); if (k === this.litKey) return; this.litKey = k;
    const by = this.mesh.muscles.map(m => lit[m] ?? 0), a = new Uint8Array(this.mesh.n);
    for (let i = 0; i < a.length; i++) a[i] = this.mus[i * 4 + 1] * by[this.mus[i * 4]];
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.ab); this.gl.bufferData(this.gl.ARRAY_BUFFER, a, this.gl.STATIC_DRAW);
  }
  draw(s: Shot) {
    const gl = this.gl, c = this.canvas, u = this.u, me = this.mesh, n = me.n, v = s.view, mode = s.mode ?? 0;
    this.light(s.lit);
    const ce = Math.cos(v.el), eye: V3 = [v.at[0] + v.dist * ce * Math.sin(v.az), v.at[1] + v.dist * Math.sin(v.el), v.at[2] + v.dist * ce * Math.cos(v.az)];
    const f = [Math.sin(v.az) * ce, Math.sin(v.el), Math.cos(v.az) * ce], r = [Math.cos(v.az), 0, -Math.sin(v.az)], up = [f[1] * r[2], f[2] * r[0] - f[0] * r[2], -f[1] * r[0]];
    const d = (a: number[]) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
    const look = [r[0], up[0], f[0], 0, r[1], up[1], f[1], 0, r[2], up[2], f[2], 0, d(r), d(up), d(f), 1], VP = m4(persp(.5, c.width / c.height, .1, 30), look);
    gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const flat = (data: number[], kind: number, prim: number) => {
      gl.useProgram(this.flat); gl.uniformMatrix4fv(u.fVP, false, VP); gl.uniform3fv(u.facc, s.accent); gl.uniform1f(u.fkind, kind);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.db); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
      for (let i = 2; i < 6; i++) gl.disableVertexAttribArray(i);
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12);
      gl.enable(gl.BLEND); gl.depthMask(false); gl.drawArrays(prim, 0, data.length / 4); gl.depthMask(true); gl.disable(gl.BLEND);
    };
    const body = (clip: Clip, t: number, place: number[], mir: number, ghost: number, shadow: number, depthOnly = false) => {
      gl.useProgram(this.prog); gl.uniform4fv(u.B, this.rig.at(clip, t)); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform3fv(u.mn, me.min); gl.uniform3fv(u.sz, me.size);
      gl.uniform4fv(u.place, place); gl.uniform1f(u.mir, mir); gl.uniform1f(u.shadow, shadow); gl.uniform3fv(u.eye, eye); gl.uniform3fv(u.acc, s.accent); gl.uniform1f(u.ghost, ghost); gl.uniform1f(u.mode, mode);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); for (let i = 0; i < 6; i++) gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, true, 8, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 4, n * 8); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, false, 4, n * 12); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 4, n * 16); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, 4, n * 20);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ab); gl.vertexAttribPointer(5, 1, gl.UNSIGNED_BYTE, true, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib);
      if (depthOnly) gl.colorMask(false, false, false, false);
      gl.drawElements(gl.TRIANGLES, me.i, gl.UNSIGNED_SHORT, 0);
      gl.colorMask(true, true, true, true);
    };
    const foe = s.foe && [s.foe.x ?? 0, 0, s.foe.z, Math.PI + (s.foe.turn ?? 0)];
    if (mode === 0) {
      flat([-2.5, 0, -2, 0, 2.5, 0, -2, 0, -2.5, 0, 3, 0, 2.5, 0, 3, 0], 1, gl.TRIANGLE_STRIP);
      // One flat shadow each: the depth test lets a pixel be darkened once.
      gl.enable(gl.BLEND); gl.depthFunc(gl.LESS); body(s.clip, s.t, [0, 0, 0, 0], 1, 0, 1); if (foe) body(s.foe!.clip, s.foe!.t, foe, -1, 0, .5); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
    }
    body(s.clip, s.t, [0, 0, 0, 0], 1, 0, 0);
    if (mode === 0 && s.trail && s.t > s.trail.from) {
      const T = s.trail, e = Math.min(s.t, T.to), b0 = Math.max(T.from, e - 260), k = 22, fade = s.t > T.to ? Math.max(0, 1 - (s.t - T.to) / 260) : 1, data: number[] = [];
      if (fade > 0) { for (let i = 0; i <= k; i++) { this.rig.at(s.clip, b0 + (e - b0) * i / k); const al = (i / k) ** 1.6 * .62 * fade; data.push(...this.rig.pts[T.a], al, ...this.rig.pts[T.b], al * .12); } flat(data, 0, gl.TRIANGLE_STRIP); }
    }
    if (foe && mode !== 2) { const al = mode === 0 ? .82 : .5; body(s.foe!.clip, s.foe!.t, foe, -1, al, 0, true); gl.enable(gl.BLEND); body(s.foe!.clip, s.foe!.t, foe, -1, al, 0); gl.disable(gl.BLEND); }
    if (mode === 0 && s.hit && s.hit.age >= 0 && s.hit.age < 1) {
      const R = .05 + .15 * Math.sqrt(s.hit.age), w = .022 * (1 - s.hit.age), al = .95 * (1 - s.hit.age), data: number[] = [];
      for (let i = 0; i <= 40; i++) { const q = i / 40 * 6.2832; for (const rr of [R, R + w]) { const a = Math.cos(q) * rr, b = Math.sin(q) * rr; data.push(s.hit.at[0] + r[0] * a + up[0] * b + f[0] * .06, s.hit.at[1] + up[1] * b + f[1] * .06, s.hit.at[2] + r[2] * a + up[2] * b + f[2] * .06, al); } }
      gl.disable(gl.DEPTH_TEST); flat(data, 0, gl.TRIANGLE_STRIP); gl.enable(gl.DEPTH_TEST);
    }
  }
  free() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
