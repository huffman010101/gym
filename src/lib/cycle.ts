/*
 * The gym runs as a continuous cycle — Push → Pull → Shoulders & Arms → Legs —
 * not fixed weekdays. Whatever session you logged last in the lift tracker
 * (gymforge_lifts), the next one in the cycle is up. Legs comes round at most
 * once in seven days and never on or the day before a kickboxing day; if it
 * is due then, the next upper session goes first. The ankle routine is not in
 * the cycle and never moves it on. With nothing logged yet, the default week is used:
 * Mon Push · Wed Pull · Thu Shoulders · Fri Legs.
 */

import { SESSIONS } from '../data/gymPlan';

export type Sess = 'push' | 'pull' | 'shoulders' | 'legs';
export const CYCLE: Sess[] = ['push', 'pull', 'shoulders', 'legs'];
export const SESSION_NAME: Record<Sess, string> = { push: 'Push', pull: 'Pull', shoulders: 'Shoulders & Arms', legs: 'Legs' };
/** Display name for any startable session, the ankle routine included. */
export const sessName = (id: Sess | 'ankle') => (id === 'ankle' ? 'Ankle routine' : SESSION_NAME[id]);
export const SESSION_SHORT: Record<Sess, string> = { push: 'Push', pull: 'Pull', shoulders: 'Shldr', legs: 'Legs' };

/**
 * Which session each logged lift belongs to: every exercise in the plan, plus lifts from
 * earlier plans (bench, dips, split squat, push press, …) so old history still drives the cycle.
 */
const LEGACY: Record<string, Sess> = { bench: 'push', dips: 'push', bss: 'legs', pushpress: 'shoulders' };
export const LIFT_SESSION: Record<string, Sess> = {
  ...LEGACY,
  ...Object.fromEntries(SESSIONS.flatMap(s => s.exercises.map(e => [e.id, s.id] as [string, Sess]))),
};

/** The default week, by getDay() (0 = Sunday). */
export const DEFAULT_WEEK: Partial<Record<number, Sess>> = { 1: 'push', 3: 'pull', 4: 'shoulders', 5: 'legs' };
/** Kickboxing days (getDay numbers), set by the owner — group plus 1-to-1. Default: Tuesday. Synced. */
export const DOW_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function kickboxingDays(): number[] {
  try { const v = JSON.parse(localStorage.getItem('gymforge_kickboxing_days') || 'null'); if (Array.isArray(v) && v.every(n => Number.isInteger(n) && n >= 0 && n < 7)) return v; } catch { /* ignore */ }
  return [2];
}
export const setKickboxingDays = (days: number[]) => { try { localStorage.setItem('gymforge_kickboxing_days', JSON.stringify([...new Set(days)].sort())); } catch { /* quota */ } };
export const isKickboxingDay = (d = new Date()) => kickboxingDays().includes(d.getDay());

export const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysBetween = (a: string, b: string) =>
  Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000);

/** Logged sessions, newest first: one per date — the finished workout's session, else the one most of that day's lifts belong to. */
export function loggedSessions(): { d: string; sess: Sess }[] {
  let log: Record<string, { d: string }[]> = {};
  try { log = JSON.parse(localStorage.getItem('gymforge_lifts') || '{}'); } catch { /* ignore */ }
  const byDay: Record<string, Partial<Record<Sess, number>>> = {};
  for (const [id, entries] of Object.entries(log)) {
    const s = LIFT_SESSION[id];
    if (!s || !Array.isArray(entries)) continue;
    for (const e of entries) {
      if (!e?.d) continue;
      const day = (byDay[e.d] ??= {});
      day[s] = (day[s] ?? 0) + 1;
    }
  }
  const out: Record<string, Sess> = {};
  for (const [d, counts] of Object.entries(byDay)) out[d] = (Object.entries(counts) as [Sess, number][]).sort((a, b) => b[1] - a[1])[0][0];
  // A finished workout names its session outright, so it wins over the per-lift guess for that day.
  try {
    const ws = JSON.parse(localStorage.getItem('gymforge_workouts') || '[]') as { d: string; sess: Sess }[];
    for (const w of ws) if (w?.d && CYCLE.includes(w.sess)) out[w.d] = w.sess;
  } catch { /* ignore */ }
  return Object.entries(out).map(([d, sess]) => ({ d, sess })).sort((a, b) => b.d.localeCompare(a.d));
}

export interface Next { sess: Sess; doneToday?: Sess; why: string }

const UPPER: Sess[] = ['push', 'pull', 'shoulders'];

/**
 * The session to do next (after today's, if one is already logged today).
 * Upper days rotate Push → Pull → Shoulders from the last upper session. Legs is
 * "owed" once a Shoulders session has been logged since the last legs day; it is
 * then next on the first allowed day — 7+ days after the last legs, and not the
 * day before kickboxing — so a missed legs day comes back instead of losing its turn.
 */
export function nextSession(now = new Date()): Next {
  const today = localDay(now);
  const dow = now.getDay();
  const hist = loggedSessions().filter(h => h.d <= today);
  if (!hist.length) {
    // Nothing logged: follow the default week — today's session, or the next one coming up.
    for (let i = 0; i < 7; i++) {
      const s = DEFAULT_WEEK[(dow + i) % 7];
      if (s) return { sess: s, why: 'Nothing logged yet, so this follows the default week. Log your lifts and the cycle takes over.' };
    }
    return { sess: 'push', why: 'Nothing logged yet.' };
  }
  const doneToday = hist[0].d === today ? hist[0].sess : undefined;
  const lastLegs = hist.find(h => h.sess === 'legs');
  const lastUpper = hist.find(h => h.sess !== 'legs');
  const upperNext = lastUpper ? UPPER[(UPPER.indexOf(lastUpper.sess) + 1) % UPPER.length] : 'push';
  const owed = hist.some(h => h.sess === 'shoulders' && (!lastLegs || h.d > lastLegs.d));
  // Already trained today → judge the rules for tomorrow, the earliest the next session can happen.
  const shift = doneToday ? 1 : 0;
  const ago = lastLegs ? daysBetween(lastLegs.d, today) + shift : Infinity;
  const nextDow = (dow + shift) % 7;
  const label = doneToday ? `Logged today: ${SESSION_NAME[doneToday]}.` : `Last time: ${SESSION_NAME[hist[0].sess]}.`;
  if (owed && doneToday !== 'legs') {
    if (ago < 7) return { sess: upperNext, doneToday, why: `${label} Legs was ${ago} day${ago === 1 ? '' : 's'} ago — once a week, so ${SESSION_NAME[upperNext]} first.` };
    if (kickboxingDays().includes(nextDow) && !doneToday) return { sess: upperNext, doneToday, why: `${label} Legs is due, but not on a kickboxing day — ${SESSION_NAME[upperNext]} today, legs next time.` };
    if (kickboxingDays().includes((nextDow + 1) % 7)) return { sess: upperNext, doneToday, why: `${label} Legs is due, but never the day before kickboxing — ${SESSION_NAME[upperNext]} today, legs next time.` };
    return { sess: 'legs', doneToday, why: `${label} Legs is due${lastLegs ? ` (last one ${ago} days ago)` : ''}.` };
  }
  return { sess: upperNext, doneToday, why: label };
}
