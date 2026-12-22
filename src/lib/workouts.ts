/*
 * Workout mode — log a session set by set, the way a gym-log app does.
 *
 * gymforge_workout_active  the workout in progress (survives refresh and syncs)
 * gymforge_workouts        finished workouts, newest first (capped at 200)
 *
 * Finishing a workout also writes the tracked lifts (LiftTracker ids — bench,
 * pullup, trap, …) into gymforge_lifts as that day's entry, so the tracker's
 * next-session advice, stall detection and the gym cycle keep working.
 */
import { localDay } from './cycle';
import { advise, workingWeight, LIFTS, type Advice } from '../components/LiftTracker';
import { liftOf, stepOf, plannedReps, plannedSets, isExtra, ALL_EXERCISES, type Ex, type SessId } from '../data/gymPlan';

export interface WSet { kg: string; reps: string; done: boolean }
export interface WEx { id: string; sets: WSet[] }
/** restEnd/restFor time the rest — or, with phase 'work', a bag round (workEx/workSet = the round's set). */
export interface ActiveWorkout { sess: SessId; start: number; ex: WEx[]; restEnd?: number; restFor?: number; phase?: 'work'; workEx?: string; workSet?: number; /** Home bag: which of the four classes (homeClass.ts). */ cls?: number; /** Started in a deload week (deload.ts). */ deload?: boolean }
export interface DoneSet { kg?: number; reps?: number }
export interface SavedEx { id: string; name: string; log: 'kg' | 'reps' | 'tick'; unit?: string; sets: DoneSet[] }
export interface SavedWorkout { id: string; sess: SessId; d: string; start: number; end: number; ex: SavedEx[]; prs: string[]; cls?: number; deload?: boolean }

const KA = 'gymforge_workout_active';
const KH = 'gymforge_workouts';
const KL = 'gymforge_lifts';

const read = <T,>(k: string, fallback: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : fallback; } catch { return fallback; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* quota */ } };

export const loadActive = () => read<ActiveWorkout | null>(KA, null);
export const saveActive = (w: ActiveWorkout) => write(KA, w);
export const clearActive = () => { try { localStorage.removeItem(KA); } catch { /* ignore */ } };
export const loadHistory = () => read<SavedWorkout[]>(KH, []);

type LiftEntry = { d: string; kg: number; reps: number; sets?: { kg: number; reps: number }[] };

/** Last time's sets for an exercise: the latest workout that has it, else the lift tracker's latest entry. */
export function previousSets(exId: string): DoneSet[] {
  // Weighted sets come from the merged history, so this always matches the session the target was worked out from.
  const h = exerciseHistory(exId)[0];
  if (h) return h.sets?.length ? h.sets : [{ kg: h.kg, reps: h.reps }];
  for (const w of loadHistory()) {
    if (w.deload) continue; // a deload week's light sets never set next time's numbers
    const e = w.ex.find(x => x.id === exId);
    if (e && e.sets.length) return e.sets;
  }
  return [];
}

export const epley = (kg: number, reps: number) => kg * (1 + reps / 30);

/** Best estimated max ever logged for an exercise, or before one saved workout (bw = bodyweight to add, for dips/pull-ups). */
export function priorBest(exId: string, bw: number, before?: SavedWorkout): number {
  let best = 0;
  for (const w of loadHistory()) if (!before || w.start < before.start) for (const e of w.ex) if (e.id === exId) for (const s of e.sets) if (s.kg !== undefined && s.reps) best = Math.max(best, epley(s.kg + bw, s.reps));
  const lifts = read<Record<string, LiftEntry[]>>(KL, {});
  for (const en of lifts[exId] ?? []) if (!before || en.d < before.d) for (const s of en.sets?.length ? en.sets : [en]) best = Math.max(best, epley(s.kg + bw, s.reps));
  return best;
}

/**
 * Save the finished workout: done sets only. Tracked lifts go into gymforge_lifts too (one entry per lift per day;
 * re-finishing the same lift on the same day replaces it). Returns the saved workout with its new bests.
 */
export function finishWorkout(
  a: ActiveWorkout,
  meta: Record<string, { name: string; log: 'kg' | 'reps' | 'tick'; unit?: string; pr?: boolean }>,
  tracked: Record<string, { bw?: boolean }>,
  bodyweight: number,
): SavedWorkout {
  const ex: SavedEx[] = [];
  const prs: string[] = [];
  const lifts = read<Record<string, LiftEntry[]>>(KL, {});
  const d = localDay(new Date(a.start));
  for (const e of a.ex) {
    const m = meta[e.id];
    if (!m) continue;
    const sets: DoneSet[] = e.sets.filter(s => s.done).map(s => ({
      ...(m.log === 'kg' ? { kg: num(s.kg) ?? 0 } : {}),
      ...(m.log !== 'tick' ? { reps: parseInt(s.reps, 10) || 0 } : {}),
    }));
    if (!sets.length) continue;
    ex.push({ id: e.id, name: m.name, log: m.log, unit: m.unit, sets });
    if (m.log !== 'kg') continue;
    const bw = tracked[e.id]?.bw ? bodyweight : 0;
    const valid = sets.filter(s => s.reps);
    if (!valid.length) continue;
    const top = valid.reduce((b, s) => (epley((s.kg ?? 0) + bw, s.reps!) > epley((b.kg ?? 0) + bw, b.reps!) ? s : b));
    const prior = m.pr === false || a.deload ? 0 : priorBest(e.id, bw); // throws and carries never count as a "new best"
    if (prior > 0 && epley((top.kg ?? 0) + bw, top.reps!) > prior + 0.01) prs.push(`${m.name}: ${top.kg}kg × ${top.reps}`);
    if (tracked[e.id] && !a.deload) {
      const entry: LiftEntry = { d, kg: top.kg ?? 0, reps: top.reps!, sets: valid.map(s => ({ kg: s.kg ?? 0, reps: s.reps! })) };
      lifts[e.id] = [...(lifts[e.id] ?? []).filter(x => x.d !== d), entry].slice(-60);
    }
  }
  const saved: SavedWorkout = { id: `${a.start}`, sess: a.sess, d, start: a.start, end: Date.now(), ex, prs, ...(a.cls ? { cls: a.cls } : {}), ...(a.deload ? { deload: true } : {}) };
  write(KL, lifts);
  // An empty workout (nothing ticked on any current exercise) is not worth a history entry.
  if (ex.length) write(KH, [saved, ...loadHistory().filter(w => w.id !== saved.id)].slice(0, 200));
  clearActive();
  return saved;
}

const sameSets = (a: { kg: number; reps: number }[] = [], b: { kg: number; reps: number }[] = []) =>
  a.length === b.length && a.every((s, i) => s.kg === b[i].kg && s.reps === b[i].reps);
const kgSets = (sets: DoneSet[]) => sets.filter(s => s.kg !== undefined && s.reps).map(s => ({ kg: s.kg!, reps: s.reps! }));

/** Delete a finished workout and the tracker entries it wrote (an entry changed by hand since then is kept). */
export function deleteWorkout(id: string) {
  const w = loadHistory().find(x => x.id === id);
  if (!w) return;
  if (!w.deload) {
    const lifts = read<Record<string, LiftEntry[]>>(KL, {});
    for (const e of w.ex) if (lifts[e.id]) lifts[e.id] = lifts[e.id].filter(x => !(x.d === w.d && sameSets(x.sets, kgSets(e.sets))));
    write(KL, lifts);
  }
  write(KH, loadHistory().filter(x => x.id !== id));
}

/**
 * Correct the sets of a finished workout (a typo would otherwise steer every later target). The tracker's entry for
 * that day and the workout's "new best" lines are redone from the corrected sets; an exercise left with no sets goes.
 */
export function editWorkout(id: string, sets: Record<string, DoneSet[]>, bodyweight: number) {
  const w = loadHistory().find(x => x.id === id);
  if (!w) return;
  const lifts = read<Record<string, LiftEntry[]>>(KL, {});
  let prs = w.prs;
  const ex = w.ex.map(e => {
    if (!sets[e.id]) return e;
    const next = { ...e, sets: sets[e.id] };
    if (e.log !== 'kg') return next;
    const bw = LIFTS.find(l => l.id === e.id)?.bw ? bodyweight : 0;
    const good = kgSets(next.sets);
    const top = good.length ? good.reduce((b, s) => (epley(s.kg + bw, s.reps) > epley(b.kg + bw, b.reps) ? s : b)) : null;
    if (!w.deload && LIFTS.some(l => l.id === e.id)) {
      const rest = (lifts[e.id] ?? []).filter(x => x.d !== w.d);
      lifts[e.id] = (top ? [...rest, { d: w.d, ...top, sets: good }] : rest).sort((a, b) => a.d.localeCompare(b.d));
    }
    prs = prs.filter(p => !p.startsWith(`${e.name}: `));
    const def = ALL_EXERCISES.find(x => x.id === e.id);
    const prior = w.deload || def?.progression !== 'double' || e.unit === 'm' ? 0 : priorBest(e.id, bw, w);
    if (top && prior > 0 && epley(top.kg + bw, top.reps) > prior + 0.01) prs = [...prs, `${e.name}: ${top.kg}kg × ${top.reps}`];
    return next;
  }).filter(e => e.sets.length);
  write(KL, lifts);
  write(KH, loadHistory().map(x => (x.id === id ? { ...x, ex, prs } : x)));
}

/** Finished cycle workouts since Monday (local), this one included — the ankle routine does not count. */
export function workoutsThisWeek(now = new Date()): number {
  const mon = new Date(now); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  return loadHistory().filter(w => w.start >= mon.getTime() && !isExtra(w.sess)).length;
}

/** kg × reps over the workout. Carries log metres, not reps, so they are left out. */
export const volume = (w: SavedWorkout) =>
  w.ex.reduce((t, e) => t + (e.unit === 'm' ? 0 : e.sets.reduce((s, x) => s + (x.kg ?? 0) * (x.reps ?? 0), 0)), 0);
export const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.max(0, Math.floor(sec % 60))).padStart(2, '0')}`;
export const duration = (ms: number) => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m} min`; };

/**
 * Every logged session of one exercise, newest first, in the lift tracker's entry shape: the tracker's own
 * entries (main lifts) merged with finished workouts (everything else), one per day.
 */
export function exerciseHistory(exId: string): LiftEntry[] {
  const byDay: Record<string, LiftEntry> = {};
  for (const w of loadHistory()) {
    if (w.deload) continue;
    const e = w.ex.find(x => x.id === exId);
    const sets = e?.sets.filter(s => s.kg !== undefined && s.reps).map(s => ({ kg: s.kg!, reps: s.reps! })) ?? [];
    if (!sets.length) continue;
    const top = sets.reduce((b, s) => (epley(s.kg, s.reps) > epley(b.kg, b.reps) ? s : b));
    byDay[w.d] ??= { d: w.d, kg: top.kg, reps: top.reps, sets };
  }
  const lifts = read<Record<string, LiftEntry[]>>(KL, {});
  for (const en of lifts[exId] ?? []) byDay[en.d] = en; // the tracker wins for its own lifts (it may hold manual edits)
  return Object.values(byDay).sort((a, b) => b.d.localeCompare(a.d));
}

const fmtKg = (n: number) => (Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));
const range = (e: Ex) => { const [lo, hi] = plannedReps(e).split('-').map(Number); return { lo: lo || 1, hi: hi || lo || 1 }; };

/**
 * Next session's weight and reps for a double-progression exercise, from its whole history.
 * Carries (reps logged in metres) have their own rule — all sets at the top of the range → add a step —
 * because the tracker's maths (Epley, +1 rep, the rep-out check) means nothing on metres.
 */
export function suggest(e: Ex, bodyweight: number): Advice | null {
  if (e.log !== 'kg' || e.progression !== 'double') return null;
  if (e.unit === 'm') return carryAdvice(e);
  const hist = exerciseHistory(e.id);
  return hist.length ? advise(liftOf(e), hist, bodyweight) : seeded(e);
}

/** First time on an exercise whose movement he already lifts in another rep range: start from that, 2 reps in hand. */
function seeded(e: Ex): Advice | null {
  const src = ALL_EXERCISES.find(x => x.id === e.seed);
  const last = src && exerciseHistory(src.id)[0];
  if (!src || !last) return null;
  const sets = last.sets?.length ? last.sets : [last];
  const W = workingWeight(sets, plannedSets(src));
  const reps = Math.max(...sets.filter(s => s.kg === W).map(s => s.reps));
  const { lo, hi } = range(e);
  const step = stepOf(e);
  const kg = Math.max(step, Math.floor(epley(W, reps) / (1 + (hi + 2) / 30) / step + 1e-9) * step);
  return { kg, reps: lo, dir: 'same', msg: `First time here, so this is worked out from your ${src.id === 'incline' ? 'heavy incline' : 'other lateral raise day'} (${fmtKg(W)}kg × ${reps}). Too light or too heavy? Change it on set 1 and the rest follows.` };
}

/** "40kg × 5/4/4/4" — or "42.5kg × 3, 40kg × 5/5" when the weight changed between sets. */
export function setsText(sets: DoneSet[], e: { bw?: boolean; unit?: string }): string {
  const out: { kg: number; reps: number[] }[] = [];
  for (const s of sets) {
    if (s.kg === undefined) continue;
    const g = out[out.length - 1];
    if (g && g.kg === s.kg) g.reps.push(s.reps ?? 0); else out.push({ kg: s.kg, reps: [s.reps ?? 0] });
  }
  return out.map(g => `${e.bw ? '+' : ''}${fmtKg(g.kg)}kg × ${g.reps.join('/')}${e.unit === 'm' ? 'm' : ''}`).join(', ');
}

/** A target in words: the weight, the rep range to land in, and what to aim for on each set. */
export function targetText(e: Ex, a: { kg?: number; reps?: number; perSet?: number[] }) {
  const { lo, hi } = range(e);
  const u = e.unit === 'm' ? 'm' : e.unit === 's' ? 's' : '';
  const best = Math.max(a.reps ?? 0, ...(a.perSet ?? []));
  const kg = a.kg === undefined ? '' : `${e.bw ? '+' : ''}${fmtKg(a.kg)}kg`;
  const reps = lo === hi && best <= hi ? `${lo}${u}` : `${lo}-${Math.max(hi, best)}${u}`; // past the top while "repping out" before a big jump
  return { kg, reps, full: kg ? `${kg} × ${reps}` : reps, aims: a.perSet?.length ? a.perSet.join(' / ') : a.reps !== undefined ? `${a.reps}${u}+ each set` : '' };
}

/** How far today's weight is from last time's working weight. */
export function weightChange(e: Ex, a: { kg?: number }, prev: DoneSet[]): number | null {
  const sets = kgSets(prev);
  return a.kg === undefined || !sets.length ? null : +(a.kg - workingWeight(sets, plannedSets(e))).toFixed(2);
}

/**
 * The next set, adjusted to the ones already done today. Follows a weight he changed himself (ticking an empty row used
 * to log the old target), and moves the weight when a set shows it is clearly wrong: well past the range and the next
 * weight would still land in it, or far under it. Otherwise the plan for the day stands (null).
 */
export function nextSet(e: Ex, target: { kg?: number; reps?: number } | undefined, sets: WSet[], i: number, bodyweight: number, adjust = true): { kg: number; reps?: number; note?: string } | null {
  if (e.log !== 'kg') return null;
  let j = i - 1;
  while (j >= 0 && num(sets[j].kg) === null) j--;
  if (j < 0) return null;
  const kg = num(sets[j].kg)!;
  const reps = sets[j].done ? parseInt(sets[j].reps, 10) || 0 : 0;
  const follow = kg !== target?.kg ? { kg, ...(reps ? { reps } : {}) } : null;
  if (!adjust || !reps || e.progression !== 'double' || e.unit === 'm') return follow;
  const { lo, hi } = range(e);
  const step = stepOf(e);
  const adj = e.bw ? bodyweight : 0;
  // What the last set predicts at another weight, less one rep for fatigue.
  const at = (x: number) => Math.floor(30 * (epley(kg + adj, reps) / (x + adj) - 1) + 1e-9) - 1;
  const mid = Math.ceil((lo + hi) / 2);
  if (reps >= hi + 2 && at(kg + step) >= lo) {
    let up = kg + step;
    while (at(up + step) >= mid) up += step;
    return { kg: up, reps: Math.min(hi, Math.max(lo, at(up))), note: `Too light: ${fmtKg(kg)}kg went for ${reps}. Try ${fmtKg(up)}kg on this set.` };
  }
  if (reps < lo * 0.75) {
    let down = kg;
    while (at(down) < lo && (e.bw ? down > 0 : down - step > 0)) down = Math.max(0, down - step);
    if (down < kg) return { kg: down, reps: lo, note: `${fmtKg(kg)}kg only went for ${reps}. Drop to ${fmtKg(down)}kg so this set lands in ${lo}-${hi}.` };
  }
  return follow ? { ...follow, reps: Math.min(hi, reps) } : null;
}

/** A typed weight or rep count ("42,5" counts), or null when it isn't one. */
export const num = (v: string): number | null => { const n = parseFloat(v.replace(',', '.')); return isFinite(n) && n >= 0 ? n : null; };

/** Asks before saving a number that looks like a slip (400 for 40): it would steer every later target. */
export function looksWrong(e: Ex, kg: string, reps: string, usual: number | undefined): string | null {
  const k = num(kg), r = num(reps);
  if (e.log === 'kg' && k !== null && usual) {
    const far = Math.abs(k - usual) > stepOf(e) * 3;
    if (far && (k > usual * 1.5 || k < usual * 0.5)) return `${fmtKg(k)}kg? You usually lift about ${fmtKg(usual)}kg.`;
  }
  if (!e.unit && r !== null && r > 50) return `${r} reps?`;
  return null;
}

function carryAdvice(e: Ex): Advice | null {
  const last = exerciseHistory(e.id)[0];
  if (!last) return null;
  const sets = last.sets?.length ? last.sets : [{ kg: last.kg, reps: last.reps }];
  const W = workingWeight(sets, plannedSets(e));
  const work = sets.filter(s => s.kg === W);
  const { lo, hi } = range(e);
  const n = plannedSets(e);
  const step = stepOf(e);
  if (work.length >= n && work.every(s => s.reps >= hi)) {
    return { kg: W + step, reps: lo, dir: 'up', msg: `All ${n} sets hit ${hi}m at ${fmtKg(W)}kg → ${fmtKg(W + step)}kg next time. Aim for ${lo}m+ unbroken, then build back to ${hi}m.` };
  }
  return { kg: W, reps: hi, dir: 'same', msg: `Same ${fmtKg(W)}kg — aim for ${hi}m unbroken on every set. Weight goes up once all ${n} sets do.` };
}

/** What the workout pre-fills and says for an exercise, whatever its progression. */
export interface Guide { kg?: number; reps?: number; perSet?: number[]; dir: 'up' | 'same' | 'down' | 'variant' | 'keep'; msg: string }

export function guide(e: Ex, bodyweight: number): Guide | null {
  if (e.progression === 'double') return suggest(e, bodyweight);
  const prev = previousSets(e.id);
  const { lo, hi } = range(e);
  if (e.progression === 'ballistic') {
    if (e.log !== 'kg') return null; // jumps and explosive pull-ups: the Explode tag says it all
    const kg = prev[0]?.kg;
    return kg !== undefined
      ? { kg, dir: 'keep', msg: `Same ${fmtKg(kg)}kg ${e.load?.includes('kettlebell') ? 'bell' : e.load?.includes('ball') ? 'ball' : 'on the bar'} as last time — chase speed, not weight. Only go heavier if heavier moves just as fast.` }
      : { dir: 'keep', msg: e.load?.includes('kettlebell') ? 'Pick a bell you can swing fast for all 15 — usually 16-24kg — and keep it. Chase snap, not weight.' : e.load?.includes('bar') ? 'Start light — the bar plus 5-10kg — so every rep is fast. Chase speed, not weight.' : 'Pick a ball you can throw fast (the weight is under How) and keep it the same — chase speed, not weight.' };
  }
  if (e.progression === 'hold' || e.progression === 'bodyweight') {
    const hold = e.progression === 'hold';
    const unit = hold ? 's' : '';
    const done = prev.filter(s => s.reps !== undefined).map(s => s.reps!);
    if (!done.length) return { reps: lo, dir: 'same', msg: hold ? `Start at ${lo}s each side and build to ${hi}s.` : `Start with ${lo} clean reps and build to ${hi}.` };
    if (done.length >= plannedSets(e) && done.every(r => r >= hi)) {
      return { reps: lo, dir: 'variant', msg: hold
        ? `Every set hit ${hi}s — move to the harder variant (${e.id === 'copenhagen' ? 'foot on the bench, long lever' : 'the next progression'}) and start again at ${lo}s.`
        : `Every set hit ${hi} — add load or a harder variant${e.id === 'nordic' ? ' (control further down, then hold a plate)' : e.id === 'legraise' ? ' (straighter legs, then a light dumbbell between the feet)' : ''}, and start again at ${lo}.` };
    }
    // Same idea as the weights: repeat last time, and add to the weakest set.
    const low = Math.min(...done), at = done.indexOf(low);
    const t = Math.min(hi, low + (hold ? 5 : 1));
    const perSet = Array.from({ length: Math.max(done.length, plannedSets(e)) }, (_, i) => (i === at ? t : done[Math.min(i, done.length - 1)]));
    return { reps: t, dir: 'same', perSet, msg: `Match last time and take your weakest set (set ${at + 1}) to ${t}${unit}. At ${hi}${unit} on every set, ${hold ? 'move to the harder variant' : 'add load or a harder variant'}.` };
  }
  return null;
}
