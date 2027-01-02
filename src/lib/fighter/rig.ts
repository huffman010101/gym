/*
 * The 3D fighter in Combat: turns a list of key moments (where the hips, shoulders, fists and feet are) into a smooth
 * movement, solving the elbows and knees. Metres; he faces +Z, his left is +X, turning left is a positive angle.
 * Southpaw: right foot and hand lead, left is the power side. No drawing here (see gl.ts); moves are in moves.ts.
 */
export type V3 = [number, number, number];
type Q = [number, number, number, number];
type M3 = number[]; // column-major 3x3

const RAD = Math.PI / 180;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

const qAxis = (ax: V3, deg: number): Q => { const s = Math.sin(deg * RAD / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(deg * RAD / 2)]; };
const qMul = (a: Q, b: Q): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qNorm = (q: Q): Q => { const l = Math.hypot(...q) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
const qLerp = (a: Q, b: Q, t: number): Q => {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  return qNorm([0, 1, 2, 3].map(i => a[i] + (b[i] * s - a[i]) * t) as Q);
};
const qMat = ([x, y, z, w]: Q): M3 => [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y), 2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x), 2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
const matQ = (m: M3): Q => {
  const t = m[0] + m[4] + m[8];
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(m[5] - m[7]) / s, (m[6] - m[2]) / s, (m[1] - m[3]) / s, s / 4]; }
  if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; return [s / 4, (m[1] + m[3]) / s, (m[6] + m[2]) / s, (m[5] - m[7]) / s]; }
  if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; return [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[6] - m[2]) / s]; }
  const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; return [(m[6] + m[2]) / s, (m[5] + m[7]) / s, s / 4, (m[1] - m[3]) / s];
};
const mv = (m: M3, v: V3): V3 => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const tmv = (m: M3, v: V3): V3 => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const mm = (a: M3, b: M3): M3 => { const o: number[] = []; for (let c = 0; c < 3; c++) o.push(...mv(a, [b[c * 3], b[c * 3 + 1], b[c * 3 + 2]])); return o; };
const mT = (m: M3): M3 => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
/** A frame from a direction and the axis it bends round. */
const frame = (d: V3, n: V3): M3 => { const n2 = norm(sub(n, mul(d, dot(n, d)))); return [...d, ...n2, ...cross(d, n2)]; };

/** Turn, then tilt in the room: `f` leans towards the opponent, `s` leans to his left. */
const turn = (yaw: number, f = 0, s = 0): Q => qMul(qMul(qAxis([1, 0, 0], f), qAxis([0, 0, 1], -s)), qAxis([0, 1, 0], yaw));

export type Foot =
  /** On the floor: ball of the foot at [x, z], toes pointing `yaw`, heel lifted by `heel` degrees (y = height off the floor). */
  | { b: [number, number]; yaw: number; heel?: number; y?: number }
  /** In the air: ankle at `a`, knee towards `k`, toes pointed by `pt` degrees. */
  | { a: V3; k: V3; pt?: number };
/** A fist: the knuckles at a point in the room, or (`h`) measured from the head so a guard stays on the face. */
export type Fist = V3 | { h: V3 };
export interface Pose {
  hip: V3; hy: number; hf: number; hs: number;
  cy: number; cf: number; cs: number;
  look: number; nod: number; ear: number;
  L: Fist; R: Fist; eL: V3; eR: V3;
  FL: Foot; FR: Foot;
}
export type Key = { t: number } & Partial<Pose>;

/** Everything the solver needs at one instant, in a form that can be blended number by number. */
const SIZE = 3 + 4 + 4 + 4 + 12 + 20;
export interface Clip { t: number[]; v: Float64Array[]; end: number }

export interface Skeleton { bones: string[]; head: V3[]; tail: V3[] }

const TIP = 0.165; // wrist to knuckles of the glove
const ROOT = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head'];

export class Rig {
  private h: Record<string, V3> = {};
  private idx: Record<string, number> = {};
  /** 22 bones x (3x3 rotation + translation), row vectors for the shader. */
  readonly out: Float32Array;
  /** Where the useful points ended up, for the trail and checks. */
  pts: Record<string, V3> = {};
  constructor(s: Skeleton) {
    s.bones.forEach((b, i) => { this.h[b] = s.head[i]; this.idx[b] = i; });
    this.out = new Float32Array(s.bones.length * 12);
  }
  private set(b: string, R: M3, p: V3) {
    const o = this.out, i = this.idx[b] * 12, h = this.h[b], t = sub(p, mv(R, h));
    for (let r = 0; r < 3; r++) { o[i + r * 4] = R[r]; o[i + r * 4 + 1] = R[3 + r]; o[i + r * 4 + 2] = R[6 + r]; o[i + r * 4 + 3] = t[r]; }
  }
  private torso(hip: V3, qh: Q, qc: Q) {
    const H = this.h, Rp = qMat(qh), Rc = qMat(qc);
    const s1 = add(hip, mv(Rp, sub(H.spine_01, H.pelvis)));
    const R1 = qMat(qLerp(qh, qc, .3)), R2 = qMat(qLerp(qh, qc, .65));
    const s2 = add(s1, mv(R1, sub(H.spine_02, H.spine_01))), s3 = add(s2, mv(R2, sub(H.spine_03, H.spine_02)));
    const nk = add(s3, mv(Rc, sub(H.neck_01, H.spine_03)));
    return { Rp, R1, R2, Rc, s1, s2, s3, nk };
  }
  private headAt(nk: V3, qc: Q, qk: Q): V3 { return add(nk, mv(qMat(qLerp(qc, qk, .5)), sub(this.h.head, this.h.neck_01))); }
  private ik(a: V3, t: V3, l1: number, l2: number, pole: V3) {
    let d = sub(t, a), D = len(d); d = mul(d, 1 / (D || 1)); D = clamp(D, Math.abs(l1 - l2) + .02, (l1 + l2) * .9985);
    const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    let e = sub(pole, mul(d, dot(pole, d))); e = len(e) < 1e-3 ? [0, 0, 1] : norm(e);
    const mid = add(a, add(mul(d, x), mul(e, y))), end = add(a, mul(d, D)), n = norm(cross(e, d));
    return { mid, end, n, u: norm(sub(mid, a)), f: norm(sub(end, mid)) };
  }
  private footR(s: 'l' | 'r', hip: V3, qh: Q, a: V3, k: V3, pt: number): { R: M3; a: V3 } {
    const r = this.leg(s, hip, qh, a, k); return { R: mm(r.Rc, qMat(qAxis([1, 0, 0], pt))), a: r.ank };
  }
  private leg(s: 'l' | 'r', hip: V3, qh: Q, a: V3, k: V3) {
    const H = this.h, th = H[`thigh_${s}`], kn = H[`calf_${s}`], an = H[`foot_${s}`], from = add(hip, mv(qMat(qh), sub(th, H.pelvis)));
    const r = this.ik(from, a, len(sub(kn, th)), len(sub(an, kn)), k), D0 = norm(sub(an, th)), n0 = norm(cross([0, 0, 1], D0));
    const Rt = mm(frame(r.u, r.n), mT(frame(norm(sub(kn, th)), n0))), Rc = mm(frame(r.f, r.n), mT(frame(norm(sub(an, kn)), n0)));
    return { Rt, Rc, from, knee: r.mid, ank: r.end };
  }

  /** Turn the written key moments into something that can be blended. A key keeps whatever the one before it said. */
  clip(base: Pose, keys: Key[]): Clip {
    let p: Pose = base;
    const v = keys.map(k => {
      p = { ...p, ...k };
      const qh = turn(p.hy, p.hf, p.hs), qc = turn(p.cy, p.cf, p.cs), qk = qMul(turn(p.look, 0, p.ear), qAxis([1, 0, 0], p.nod));
      const head = this.headAt(this.torso(p.hip, qh, qc).nk, qc, qk);
      const o: number[] = [...p.hip, ...qh, ...qc, ...qk];
      for (const [f, e] of [[p.L, p.eL], [p.R, p.eR]] as const) o.push(...(Array.isArray(f) ? sub(f, head) : mv(qMat(qAxis([0, 1, 0], p.look)), f.h)), ...e);
      for (const [s, f] of [['l', p.FL], ['r', p.FR]] as const) {
        const off = sub(this.h[`ball_${s}`], this.h[`foot_${s}`]);
        if ('b' in f) {
          const R = qMul(qAxis([0, 1, 0], f.yaw), qAxis([1, 0, 0], f.heel ?? 0));
          o.push(f.b[0], (f.y ?? 0) + this.h[`ball_${s}`][1], f.b[1], ...R, ...mv(qMat(qAxis([0, 1, 0], f.yaw)), [s === 'l' ? .12 : -.12, .1, 1]));
        } else {
          const r = this.footR(s, p.hip, qh, f.a, f.k, f.pt ?? 35);
          o.push(...add(r.a, mv(r.R, off)), ...matQ(r.R), ...f.k);
        }
      }
      return Float64Array.from(o);
    });
    // Keep each rotation on the short way round from the key before.
    for (let i = 1; i < v.length; i++) for (const q of [3, 7, 11, 30, 40]) {
      let d = 0; for (let j = 0; j < 4; j++) d += v[i][q + j] * v[i - 1][q + j];
      if (d < 0) for (let j = 0; j < 4; j++) v[i][q + j] *= -1;
    }
    return { t: keys.map(k => k.t), v, end: keys[keys.length - 1].t };
  }

  /** Solve the body at time t (ms). */
  at(c: Clip, t: number) {
    const n = c.t.length; let i = 0; while (i < n - 2 && t >= c.t[i + 1]) i++;
    const x = new Float64Array(SIZE), h = c.t[i + 1] - c.t[i], u = clamp((t - c.t[i]) / h, 0, 1), a = c.v[i], b = c.v[i + 1];
    const u2 = u * u, u3 = u2 * u, slope = (k: number, j: number) => { // flat at a turning point, so planted feet stay planted
      if (k <= 0 || k >= n - 1) return 0;
      const s0 = (c.v[k][j] - c.v[k - 1][j]) / (c.t[k] - c.t[k - 1]), s1 = (c.v[k + 1][j] - c.v[k][j]) / (c.t[k + 1] - c.t[k]);
      return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1);
    };
    for (let j = 0; j < SIZE; j++) x[j] = (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * h * slope(i, j) + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * slope(i + 1, j);
    const v3 = (o: number): V3 => [x[o], x[o + 1], x[o + 2]], q4 = (o: number): Q => qNorm([x[o], x[o + 1], x[o + 2], x[o + 3]]);
    const H = this.h, hip = v3(0), qh = q4(3), qc = q4(7), qk = q4(11), T = this.torso(hip, qh, qc), head = this.headAt(T.nk, qc, qk);
    this.set('pelvis', T.Rp, hip); this.set('spine_01', T.R1, T.s1); this.set('spine_02', T.R2, T.s2); this.set('spine_03', T.Rc, T.s3);
    this.set('neck_01', qMat(qLerp(qc, qk, .5)), T.nk); this.set('head', qMat(qk), head);
    const pts = this.pts = { hip, head, chest: T.s3 } as Record<string, V3>;
    for (const [s, o, sg] of [['l', 15, 1], ['r', 21, -1]] as const) {
      const cl = H[`clavicle_${s}`], sh = H[`upperarm_${s}`], el = H[`lowerarm_${s}`], wr = H[`hand_${s}`];
      const tip = add(head, v3(o)), cp = add(T.s3, mv(T.Rc, sub(cl, H.spine_03)));
      const w = tmv(T.Rc, sub(tip, add(cp, mv(T.Rc, sub(sh, cl))))), W = len(w), l1 = len(sub(el, sh)), l2 = len(sub(wr, el)) + TIP;
      const up = clamp(Math.asin(clamp(w[1] / (W || 1), -1, 1)) / RAD * .16, -8, 20), fwd = clamp((W / (l1 + l2) - .72) * 95, -4, 26) * clamp(w[2] / (W || 1) + .2, -.4, 1);
      const Rcl = mm(T.Rc, qMat(qMul(qAxis([0, 1, 0], -sg * fwd), qAxis([0, 0, 1], sg * up))));
      const sp = add(cp, mv(Rcl, sub(sh, cl))), r = this.ik(sp, tip, l1, l2, mv(T.Rc, v3(o + 3)));
      const d0 = norm(sub(el, sh)), d1 = norm(sub(wr, el)), n0 = norm(cross(d0, d1));
      const Ru = mm(frame(r.u, r.n), mT(frame(d0, n0))), Rf = mm(frame(r.f, r.n), mT(frame(d1, n0))), wp = add(r.mid, mul(r.f, l2 - TIP));
      this.set(`clavicle_${s}`, Rcl, cp); this.set(`upperarm_${s}`, Ru, sp); this.set(`lowerarm_${s}`, Rf, r.mid); this.set(`hand_${s}`, Rf, wp);
      pts[`fist_${s}`] = r.end; pts[`wrist_${s}`] = wp; pts[`elbow_${s}`] = r.mid; pts[`shoulder_${s}`] = sp;
    }
    for (const [s, o] of [['l', 27], ['r', 37]] as const) {
      const ball = v3(o), R = qMat(q4(o + 3)), off = sub(H[`ball_${s}`], H[`foot_${s}`]);
      const g = this.leg(s, hip, qh, sub(ball, mv(R, off)), v3(o + 7));
      this.set(`thigh_${s}`, g.Rt, g.from); this.set(`calf_${s}`, g.Rc, g.knee); this.set(`foot_${s}`, R, g.ank);
      // Toes stay flat on the floor while the heel lifts.
      const bp = add(g.ank, mv(R, off)), fl = norm([R[6], 0, R[8]]), onFloor = bp[1] < .03 && R[7] < 0 && R[7] > -.95;
      this.set(`ball_${s}`, onFloor ? [fl[2], 0, -fl[0], 0, 1, 0, ...fl] : R, bp);
      pts[`knee_${s}`] = g.knee; pts[`ankle_${s}`] = g.ank; pts[`ball_${s}`] = bp; pts[`shin_${s}`] = add(mul(g.knee, .4), mul(g.ank, .6));
      pts[`heel_${s}`] = add(g.ank, mv(R, [0, -.05, -.05])); pts[`foot_${s}`] = add(g.ank, mv(R, [0, -.02, .09]));
    }
    return this.out;
  }
}
