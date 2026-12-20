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
import { advise, type Advice } from '../components/LiftTracker';
import { liftOf, plannedReps, plannedSets, isExtra, type Ex, type SessId } from '../data/gymPlan';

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
export const deleteWorkout = (id: string) => write(KH, loadHistory().filter(w => w.id !== id));

type LiftEntry = { d: string; kg: number; reps: number; sets?: { kg: number; reps: number }[] };

/** Last time's sets for an exercise: the latest workout that has it, else the lift tracker's latest entry. */
export function previousSets(exId: string): DoneSet[] {
  for (const w of loadHistory()) {
    if (w.deload) continue; // a deload week's light sets never set next time's numbers
    const e = w.ex.find(x => x.id === exId);
    if (e && e.sets.length) return e.sets;
  }
  const lifts = read<Record<string, LiftEntry[]>>(KL, {});
  const hist = [...(lifts[exId] ?? [])].sort((a, b) => b.d.localeCompare(a.d));
  if (hist[0]) return hist[0].sets?.length ? hist[0].sets : [{ kg: hist[0].kg, reps: hist[0].reps }];
  return [];
}

export const epley = (kg: number, reps: number) => kg * (1 + reps / 30);

/** Best estimated max ever logged for an exercise before this workout (bw = bodyweight to add, for dips/pull-ups). */
export function priorBest(exId: string, bw: number): number {
  let best = 0;
  for (const w of loadHistory()) for (const e of w.ex) if (e.id === exId) for (const s of e.sets) if (s.kg !== undefined && s.reps) best = Math.max(best, epley(s.kg + bw, s.reps));
  const lifts = read<Record<string, LiftEntry[]>>(KL, {});
  for (const en of lifts[exId] ?? []) for (const s of en.sets?.length ? en.sets : [en]) best = Math.max(best, epley(s.kg + bw, s.reps));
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
      ...(m.log === 'kg' ? { kg: parseFloat(s.kg) || 0 } : {}),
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
  return advise(liftOf(e), exerciseHistory(e.id), bodyweight);
}

function carryAdvice(e: Ex): Advice | null {
  const last = exerciseHistory(e.id)[0];
  if (!last) return null;
  const sets = last.sets?.length ? last.sets : [{ kg: last.kg, reps: last.reps }];
  const W = Math.max(...sets.map(s => s.kg));
  const work = sets.filter(s => s.kg === W);
  const { lo, hi } = range(e);
  const n = plannedSets(e);
  const step = e.step ?? 2.5;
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
    const t = Math.min(hi, done[0] + (hold ? 5 : 1));
    return { reps: t, dir: 'same', msg: hold
      ? `Aim for ${t}${unit} on each set. At ${hi}s on every set, move to the harder variant.`
      : `Aim for ${t} reps. At ${hi} on every set, add load or a harder variant.` };
  }
  return null;
}
