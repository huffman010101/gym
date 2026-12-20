/*
 * Deload week (RULES "Deload"): one week at half the sets, last time's weights, stopping 4+ reps short.
 *
 * gymforge_deload  { start?: 'YYYY-MM-DD' (the running or last deload), skip?: 'YYYY-MM-DD' (asked again 14 days later) }
 *
 * Due when 2+ tracked lifts went backwards two sessions running (best estimated max fell twice in a row,
 * current rep range only), or 6+ weeks since the last deload (or since the plan started). Only offered while
 * he is training (a gym workout in the last 14 days). Workouts started in the week carry `deload` and are left
 * out of the progression (exerciseHistory, previousSets, the lift tracker), so a light week never reads as a stall.
 */
import { localDay, PLAN_START } from './cycle';
import { exerciseHistory, epley, loadHistory } from './workouts';
import { LIFTS, oldRange, latestBodyweight } from '../components/LiftTracker';
import { isExtra } from '../data/gymPlan';

const K = 'gymforge_deload';
export const DELOAD_DAYS = 7;
export const DELOAD_WEEKS = 6;
type Store = { start?: string; skip?: string };

const read = (): Store => { try { return JSON.parse(localStorage.getItem(K) || '{}') as Store; } catch { return {}; } };
const write = (s: Store) => { try { localStorage.setItem(K, JSON.stringify(s)); } catch { /* quota */ } };
const days = (a: string, b: string) => Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000);

/** Day 1-7 of a running deload week, else null. */
export function deloadDay(today = localDay()): number | null {
  const { start } = read();
  if (!start) return null;
  const n = days(start, today);
  return n >= 0 && n < DELOAD_DAYS ? n + 1 : null;
}

export const startDeload = () => write({ start: localDay() });
/** End early: the week counts as done from its start. */
export const endDeload = () => { const s = read(); if (s.start) write({ start: localDay(new Date(Date.now() - DELOAD_DAYS * 86400000)) }); };
export const skipDeload = () => write({ ...read(), skip: localDay() });

/** Tracked lifts whose best estimated max fell in each of the last two sessions (only sessions after `after`). */
export function liftsGoingBack(after = ''): string[] {
  const bw = latestBodyweight() ?? 80;
  const out: string[] = [];
  for (const l of LIFTS) {
    const h = exerciseHistory(l.id).filter(e => !oldRange(l, e) && e.d > after).slice(0, 3);
    if (h.length < 3) continue;
    const m = h.map(e => Math.max(...(e.sets?.length ? e.sets : [e]).map(s => epley(s.kg + (l.bw ? bw : 0), s.reps))));
    if (m[0] < m[1] - 0.01 && m[1] < m[2] - 0.01) out.push(l.name);
  }
  return out;
}

export interface DeloadDue { why: string; lifts: string[] }

export function deloadDue(today = localDay()): DeloadDue | null {
  if (deloadDay(today)) return null;
  const { start, skip } = read();
  if (skip && days(skip, today) < 14) return null;
  const recent = loadHistory().some(w => !isExtra(w.sess) && !w.deload && days(w.d, today) <= 14);
  if (!recent) return null;
  const lifts = liftsGoingBack(start ? localDay(new Date(new Date(start + 'T00:00:00').getTime() + (DELOAD_DAYS - 1) * 86400000)) : '');
  if (lifts.length >= 2) return { why: `${lifts.length} lifts went backwards two sessions running`, lifts };
  const since = start ?? PLAN_START;
  const weeks = Math.floor(days(since, today) / 7);
  if (weeks >= DELOAD_WEEKS) return { why: `${weeks} weeks since ${start ? 'your last deload' : 'the plan started'}`, lifts: [] };
  return null;
}

/** Sets in a deload week: half, rounded up. */
export const deloadSets = (n: number) => Math.max(1, Math.ceil(n / 2));
