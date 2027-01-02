import { BODY, type Side } from '../data/bodyMap';
import { SESSIONS, WORK, type Muscle } from '../data/gymPlan';
import { loadHistory } from '../lib/workouts';
import type { Sess } from '../lib/cycle';
import front from '../assets/summit/body-front.webp';
import back from '../assets/summit/body-back.webp';

/*
 * The muscle figure (Summit look). Flat shapes under one shading picture (black and white with transparency), so a
 * trained muscle is just a different fill and always follows the chosen accent colour. No blend modes: iPhone Safari
 * does not do the colour ones.
 */
export type Sets = Partial<Record<Muscle, number>>;
const SHADE: Record<Side, string> = { front, back };
/** Which muscles of the plan light up which shape. */
const MAP: Record<Side, Record<string, Muscle[]>> = {
  front: { chest: ['chest'], deltoids: ['front_delts', 'side_delts'], biceps: ['biceps'], triceps: ['triceps'], forearm: ['forearms'], abs: ['abs'], obliques: ['abs'], trapezius: ['traps'], quadriceps: ['quads'], adductors: ['adductors'], calves: ['calves'] },
  back: { trapezius: ['traps', 'mid_back'], deltoids: ['rear_delts', 'side_delts'], 'upper-back': ['lats', 'mid_back'], triceps: ['triceps'], forearm: ['forearms'], gluteal: ['glutes'], hamstring: ['hamstrings'], adductors: ['adductors'], calves: ['calves'] },
};
const CROP = { full: '0 20 724 1300', torso: '112 168 500 512', legs: '192 648 340 348' };

export default function Body({ side, sets = {}, crop = 'full', full = 3, className = '', label }: { side: Side; sets?: Sets; crop?: keyof typeof CROP; /** sets that count as fully lit */ full?: number; className?: string; label?: string }) {
  const b = BODY[side];
  return (
    <svg viewBox={CROP[crop]} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d={b.base} fill="#84868e" />
      {Object.entries(b.m).map(([k, d]) => {
        const n = Math.max(0, ...(MAP[side][k] ?? []).map(m => sets[m] ?? 0));
        return (
          <g key={k}>
            <path d={d} fill="#a2a4ab" />
            {n > 0 && <path d={d} data-lit={k} style={{ fill: 'rgb(var(--a-500))', opacity: n >= full ? 1 : 0.45 }} />}
          </g>
        );
      })}
      <image href={SHADE[side]} width="724" height="1330" />
    </svg>
  );
}

/** How each session is shown on a card: the side and half of the body it mostly works. */
export const VIEW: Record<Sess, { side: Side; crop: 'torso' | 'legs' }> = {
  push: { side: 'front', crop: 'torso' }, pull: { side: 'back', crop: 'torso' }, shoulders: { side: 'front', crop: 'torso' },
  legs: { side: 'front', crop: 'legs' }, chestback: { side: 'front', crop: 'torso' },
};
export const MUSCLE_NAME: Partial<Record<Muscle, string>> = {
  chest: 'Chest', front_delts: 'Front delts', side_delts: 'Side delts', rear_delts: 'Rear delts', lats: 'Lats', mid_back: 'Mid back', traps: 'Traps', biceps: 'Biceps', triceps: 'Triceps',
  forearms: 'Forearms', quads: 'Quads', hamstrings: 'Hamstrings', glutes: 'Glutes', adductors: 'Inner thigh', calves: 'Calves', abs: 'Abs',
};

/** Sets really done per muscle over the last `days` days, counted like the plan: main muscle 1, helper 0.5. */
export function doneSets(days = 7): Sets {
  const since = Date.now() - days * 86400000;
  const counted = new Set(SESSIONS.flatMap(s => s.exercises).filter(e => e.progression !== 'none').map(e => e.id));
  const out: Sets = {};
  for (const w of loadHistory()) {
    if (w.end < since) continue;
    for (const x of w.ex) {
      const m = counted.has(x.id) ? WORK[x.id] : undefined;
      if (!m) continue;
      for (const k of m[0]) out[k] = (out[k] ?? 0) + x.sets.length;
      for (const k of m[1]) out[k] = (out[k] ?? 0) + x.sets.length / 2;
    }
  }
  return out;
}
