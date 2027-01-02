/* What to draw at a given moment of a strike or a combination: both fighters, the path, the hit, the camera. */
import { GUARD, IDLE, MOVES, type Move } from './moves';
import type { Rig, Clip, Key } from './rig';
import type { Shot } from './gl';

type Scene = Omit<Shot, 'view' | 'accent' | 'lit' | 'mode'>;
export interface Track { clip: Clip; end: number; hits: { t: number; i: number }[]; moves: { m: Move; from: number; to: number; cut: number }[] }

const rest = (m: Move) => m.keys[m.keys.length - 2].t; // back in guard
const LEAD = 380; // every move holds the guard this long first

/** One strike, or several run together (each starts as the last one gets home). */
export function track(rig: Rig, ids: string[]): Track {
  if (ids.length === 1) {
    const m = MOVES[ids[0]], end = m.keys[m.keys.length - 1].t;
    return { clip: rig.clip(GUARD, m.keys), end, hits: m.hit ? [{ t: m.hit, i: 0 }] : [], moves: [{ m, from: 0, to: end, cut: 0 }] };
  }
  const keys: Key[] = [{ t: 0, ...GUARD }], hits: Track['hits'] = [], moves: Track['moves'] = []; let t = LEAD;
  ids.forEach((id, i) => {
    const m = MOVES[id], cut = t - LEAD, last = i === ids.length - 1;
    // Between shots he goes straight on from the recovery, without stopping in the guard.
    const body = m.keys.filter(k => k.t > LEAD + 20 && k.t <= (last ? rest(m) : rest(m) - 1));
    keys.push({ ...GUARD, t }); body.forEach(k => keys.push({ ...k, t: k.t + cut }));
    if (m.hit) hits.push({ t: m.hit + cut, i });
    const to = body[body.length - 1].t + cut; moves.push({ m, from: i ? t : 0, to, cut }); t = to + (last ? 0 : 130);
  });
  const end = t + 600; keys.push({ ...GUARD, t: end }); moves[moves.length - 1].to = end;
  return { clip: rig.clip(GUARD, keys), end, hits, moves };
}

const foeClips = new WeakMap<Rig, Record<string, Clip>>();
function foeClip(rig: Rig, id: string): Clip {
  let c = foeClips.get(rig); if (!c) foeClips.set(rig, c = {});
  return c[id] ??= rig.clip(GUARD, id === 'idle' ? IDLE : MOVES[id].keys);
}

export function sceneAt(rig: Rig, tr: Track, t: number): Scene {
  let i = tr.moves.findIndex(x => t < x.to); if (i < 0) i = tr.moves.length - 1;
  const { m, cut } = tr.moves[i], lt = t - cut, f = m.foe!;
  let x = f.x ?? .12, z = f.D, spin = 0;
  if (f.path) {
    const p = f.path; let k = 0; while (k < p.length - 2 && lt >= p[k + 1][0]) k++;
    const u = Math.min(1, Math.max(0, (lt - p[k][0]) / (p[k + 1][0] - p[k][0]))), g = (j: number) => p[k][j] + (p[k + 1][j] - p[k][j]) * u;
    x = g(1); z = g(2); spin = g(3) * Math.PI / 180;
  } else if (i > 0) { // he shifts to the next shot's range in the gap
    const q = tr.moves[i - 1].m.foe!, u = Math.min(1, Math.max(0, (lt - LEAD + 130) / 300)), e = u * u * (3 - 2 * u); x = (q.x ?? .12) + (x - (q.x ?? .12)) * e; z = q.D + (z - q.D) * e;
  }
  const ft = f.does ? Math.max(0, Math.min(f.stop ?? 1e9, lt + (f.dt ?? 0))) : t % 1800, h = m.hit ?? 0;
  return {
    clip: tr.clip, t, foe: { clip: foeClip(rig, f.does ?? 'idle'), t: ft, x, z, turn: spin },
    trail: m.trail && m.hit ? { a: m.trail[0], b: m.trail[1], from: m.trail[2] + cut, to: m.trail[3] + cut } : undefined,
    hit: m.hit && m.at && lt >= h && lt < h + 300 ? { at: m.at, age: (lt - h) / 300 } : undefined,
  };
}
export const camOf = (id: string) => (MOVES[id].cam ?? -70) * Math.PI / 180;

/** Everything both fighters reach during the move, so the camera can hold it all in frame from any angle. */
export function reach(rig: Rig, tr: Track, from = 0, to = tr.end, n = 14): number[][] {
  const out: number[][] = [], add = () => { for (const [k, p] of Object.entries(rig.pts)) out.push(k === 'head' ? [p[0], p[1] + .14, p[2]] : [p[0], p[1], p[2]]); };
  for (let i = 0; i <= n; i++) {
    const t = from + (to - from) * i / (n || 1), s = sceneAt(rig, tr, t), f = s.foe!;
    rig.at(s.clip, t); add();
    const b = out.length; rig.at(f.clip, f.t); add();
    const w = Math.PI + (f.turn ?? 0), c = Math.cos(w), q = Math.sin(w);
    for (let k = b; k < out.length; k++) { const [x, y, z] = out[k]; out[k] = [-c * x + q * z + (f.x ?? 0), y, c * z + q * x + f.z]; }
  }
  return out;
}
export function fit(pts: number[][], az: number, el: number, asp: number, pad = .1) {
  const ce = Math.cos(el), f = [Math.sin(az) * ce, Math.sin(el), Math.cos(az) * ce], r = [Math.cos(az), 0, -Math.sin(az)], u = [f[1] * r[2], f[2] * r[0] - f[0] * r[2], -f[1] * r[0]];
  const d = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const q = pts.map(p => [d(p, r), d(p, u), d(p, f)]);
  const c = [0, 1].map(k => { let lo = 9, hi = -9; for (const p of q) { lo = Math.min(lo, p[k]); hi = Math.max(hi, p[k]); } return (lo + hi) / 2; });
  const T = Math.tan(.25); let dist = 0;
  for (const p of q) dist = Math.max(dist, p[2] + Math.max((Math.abs(p[0] - c[0]) + pad) / (T * asp), (Math.abs(p[1] - c[1]) + pad) / T));
  return { az, el, dist, at: [0, 1, 2].map(k => r[k] * c[0] + u[k] * c[1]) as [number, number, number] };
}
