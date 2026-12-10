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
import type { Sess } from './cycle';
import { localDay } from './cycle';
import { advise, type Advice } from '../components/LiftTracker';
import { liftOf, type Ex } from '../data/gymPlan';

export interface WSet { kg: string; reps: string; done: boolean }
export interface WEx { id: string; sets: WSet[] }
export interface ActiveWorkout { sess: Sess; start: number; ex: WEx[]; restEnd?: number; restFor?: number }
export interface DoneSet { kg?: number; reps?: number }
export interface SavedEx { id: string; name: string; log: 'kg' | 'reps' | 'tick'; unit?: string; sets: DoneSet[] }
export interface SavedWorkout { id: string; sess: Sess; d: string; start: number; end: number; ex: SavedEx[]; prs: string[] }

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
  meta: Record<string, { name: string; log: 'kg' | 'reps' | 'tick'; unit?: string }>,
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
    const prior = priorBest(e.id, bw);
    if (prior > 0 && epley((top.kg ?? 0) + bw, top.reps!) > prior + 0.01) prs.push(`${m.name}: ${top.kg}kg × ${top.reps}`);
    if (tracked[e.id]) {
      const entry: LiftEntry = { d, kg: top.kg ?? 0, reps: top.reps!, sets: valid.map(s => ({ kg: s.kg ?? 0, reps: s.reps! })) };
      lifts[e.id] = [...(lifts[e.id] ?? []).filter(x => x.d !== d), entry].slice(-60);
    }
  }
  const saved: SavedWorkout = { id: `${a.start}`, sess: a.sess, d, start: a.start, end: Date.now(), ex, prs };
  write(KL, lifts);
  // An empty workout (nothing ticked on any current exercise) is not worth a history entry.
  if (ex.length) write(KH, [saved, ...loadHistory().filter(w => w.id !== saved.id)].slice(0, 200));
  clearActive();
  return saved;
}

/** Finished workouts since Monday (local), this one included. */
export function workoutsThisWeek(now = new Date()): number {
  const mon = new Date(now); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  return loadHistory().filter(w => w.start >= mon.getTime()).length;
}

export const volume = (w: SavedWorkout) =>
  w.ex.reduce((t, e) => t + e.sets.reduce((s, x) => s + (x.kg ?? 0) * (x.reps ?? 0), 0), 0);
export const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.max(0, Math.floor(sec % 60))).padStart(2, '0')}`;
export const duration = (ms: number) => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m} min`; };

/**
 * Every logged session of one exercise, newest first, in the lift tracker's entry shape: the tracker's own
 * entries (main lifts) merged with finished workouts (everything else), one per day.
 */
export function exerciseHistory(exId: string): LiftEntry[] {
  const byDay: Record<string, LiftEntry> = {};
  for (const w of loadHistory()) {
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

/** Next session's weight and reps for a weighted exercise, from its whole history. */
export function suggest(e: Ex, bodyweight: number): Advice | null {
  if (e.log !== 'kg') return null;
  return advise(liftOf(e), exerciseHistory(e.id), bodyweight);
}
