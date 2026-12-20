/*
 * The section 10 checks from docs/training-reference.md, run against SESSIONS. `npm run build` prints the result
 * (scripts/check-plan.mjs) after every plan change. Owner's choice (2026-12-20): legs are trained once a week, so
 * leg muscles are exempt from the 2×-a-week check — but quads and hamstrings must still reach 10 sets a week.
 * Pure: no localStorage, no DOM.
 */
import { SESSIONS, RULES, WORK, rirOf, plannedSets, plannedReps, type Muscle, type Ex } from '../data/gymPlan';
import { CYCLE, SPLIT, type Sess } from './cycle';

/** Times each session comes up per 7 days (SPLIT is one week, Monday first). */
const PER_WEEK = (id: Sess) => (SPLIT.filter(x => x === id).length * 7) / SPLIT.length;

/** The muscles the weekly checks are about (forearms, traps, neck and adductors are counted but not required). */
const MAJOR: Muscle[] = ['chest', 'front_delts', 'side_delts', 'rear_delts', 'lats', 'mid_back', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'abs'];
const LEG: Muscle[] = ['quads', 'hamstrings', 'glutes', 'calves', 'adductors'];
/** "~10" sets for one muscle in one session: up to 11 passes (the reference gives an approximate cap). */
const SESSION_CAP = 11;
/** A muscle is "trained hard" in a session from 3 fractional sets — a helper set or two doesn't count. */
const HARD = 3;
const POWER = (e: Ex) => e.mode === 'explode' || e.mode === 'throw';
const WARMUP = (e: Ex) => e.progression === 'none';
const r1 = (x: number) => Math.round(x * 10) / 10;

export interface CheckResult { n: number; name: string; ok: boolean; detail: string }

/** Fractional hard sets per muscle for one session. */
export function sessionSets(id: Sess): Partial<Record<Muscle, number>> {
  const out: Partial<Record<Muscle, number>> = {};
  const s = SESSIONS.find(x => x.id === id)!;
  for (const e of s.exercises) {
    const w = WORK[e.id];
    if (!w) continue;
    const n = plannedSets(e);
    for (const m of w[0]) out[m] = (out[m] ?? 0) + n;
    for (const m of w[1]) out[m] = (out[m] ?? 0) + n / 2;
  }
  return out;
}
export function weeklySets(): Partial<Record<Muscle, number>> {
  const out: Partial<Record<Muscle, number>> = {};
  for (const id of CYCLE) for (const [m, v] of Object.entries(sessionSets(id))) out[m as Muscle] = (out[m as Muscle] ?? 0) + v! * PER_WEEK(id);
  return out;
}

export function checkPlan(): CheckResult[] {
  const week = weeklySets();
  const per = Object.fromEntries(CYCLE.map(id => [id, sessionSets(id)])) as Record<Sess, Partial<Record<Muscle, number>>>;
  const res: CheckResult[] = [];
  const add = (n: number, name: string, fails: string[], okText: string) => res.push({ n, name, ok: !fails.length, detail: fails.length ? fails.join('; ') : okText });

  // Every counted exercise must be in WORK, or the numbers below silently drop it.
  const missing = SESSIONS.flatMap(s => s.exercises).filter(e => !WORK[e.id] && !POWER(e) && !WARMUP(e)).map(e => e.id);
  if (missing.length) res.push({ n: 0, name: 'Muscle map covers every exercise', ok: false, detail: `not in WORK: ${missing.join(', ')}` });

  // 1. ≥ 2× a week (leg muscles exempt, owner's choice).
  add(1, 'Every major muscle ≥ 2× a week (legs exempt)',
    MAJOR.filter(m => !LEG.includes(m)).map(m => [m, CYCLE.filter(id => (per[id][m] ?? 0) >= 1).reduce((t, id) => t + PER_WEEK(id), 0)] as const).filter(([, f]) => f < 2).map(([m, f]) => `${m} ${r1(f)}×`),
    'all upper-body muscles 2×+');

  // 2. ≥ 10 fractional sets a week.
  add(2, 'Every major muscle ≥ 10 sets a week', MAJOR.filter(m => (week[m] ?? 0) < 10).map(m => `${m} ${r1(week[m] ?? 0)}`), 'all 10+');

  // 3. ≤ 25.
  add(3, 'No muscle above 25 sets a week', Object.entries(week).filter(([, v]) => v! > 25).map(([m, v]) => `${m} ${r1(v!)}`), 'none above 25');

  // 4. ~10 per muscle per session.
  add(4, `No session above ~10 sets for one muscle (over ${SESSION_CAP} fails)`,
    CYCLE.flatMap(id => Object.entries(per[id]).filter(([, v]) => v! > SESSION_CAP).map(([m, v]) => `${id}: ${m} ${r1(v!)}`)), 'all within');

  // 5. Power before heavy.
  add(5, 'Power, plyo and sprints before the heavy lift', SESSIONS.flatMap(s => {
    const heavy = s.exercises.findIndex(e => e.heavy);
    return s.exercises.map((e, i) => (POWER(e) && heavy >= 0 && i > heavy ? `${s.id}: ${e.id} after the heavy lift` : '')).filter(Boolean);
  }), 'all first');

  // 6. Same muscle not hard on consecutive days: the default week, and every next-day pair the cycle allows.
  const pairs = new Set<string>();
  for (let i = 0; i < SPLIT.length; i++) { const a = SPLIT[i], b = SPLIT[(i + 1) % SPLIT.length]; if (a !== 'rest' && b !== 'rest') pairs.add(`${a}>${b}`); }
  add(6, 'Same muscle not trained hard on consecutive days', [...pairs].flatMap(p => {
    const [a, b] = p.split('>') as [Sess, Sess];
    const both = (Object.keys(per[a]) as Muscle[]).filter(m => (per[a][m] ?? 0) >= HARD && (per[b][m] ?? 0) >= HARD);
    return both.length ? [`${a} → ${b}: ${both.join(', ')}`] : [];
  }), 'no overlaps');

  // 7. Strength lifts ≤ 6 reps at RIR 1-3.
  add(7, 'Strength lifts at ≤ 6 reps (≈ 80%+ 1RM)', SESSIONS.flatMap(s => s.exercises.filter(e => e.heavy).map(e => {
    const hi = Number(plannedReps(e).split('-').pop());
    return hi > 6 ? `${e.id} ${plannedReps(e)} (the top of the range is ~75%)` : '';
  })).filter(Boolean), 'all heavy lifts ≤ 6');

  // 8. Deload at least every 8 weeks.
  const deload = RULES.find(([t]) => t === 'Deload')?.[1] ?? '';
  add(8, 'Deload at least every 8 weeks', /every [4-8]-?[4-8]? weeks/.test(deload) ? [] : ['no "every N weeks" deload rule in RULES'], 'every 6-8 weeks');

  // 9. RIR and rest on every working exercise.
  add(9, 'Every exercise has an RIR target and a rest time', SESSIONS.flatMap(s => s.exercises.filter(e => !WARMUP(e)).map(e =>
    !rirOf(e) ? `${e.id} has no RIR` : typeof e.rest !== 'number' ? `${e.id} has no rest` : '')).filter(Boolean), 'all set');

  // 10. Push : pull between 1:1 and 1:1.5 (sets of exercises whose main job is pushing vs pulling; raises are neither).
  const sum = (ms: Muscle[]) => SESSIONS.flatMap(s => s.exercises.map(e => [s.id, e] as const)).filter(([, e]) => WORK[e.id]?.[0].some(m => ms.includes(m))).reduce((t, [id, e]) => t + plannedSets(e) * PER_WEEK(id), 0);
  const push = r1(sum(['chest', 'front_delts', 'triceps'])), pull = r1(sum(['lats', 'mid_back', 'rear_delts', 'biceps']));
  const ratio = pull / push;
  add(10, 'Push : pull 1:1 to 1:1.5', ratio < 0.95 || ratio > 1.55 ? [`push ${push} : pull ${pull} = 1:${ratio.toFixed(2)}`] : [], `push ${push} : pull ${pull} = 1:${ratio.toFixed(2)}`);

  return res;
}
