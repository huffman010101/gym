/*
 * The gym runs as a continuous cycle — Push → Pull → Legs → Shoulders & Arms — not fixed weekdays.
 * The owner's own four sessions (restored 2026-12-19 after a 5-day Upper/Lower trial); Legs sits between
 * Pull and Shoulders & Arms so biceps never land on back-to-back days and Push and Shoulders stay 2+ days
 * apart. Whatever you logged last (gymforge_lifts / gymforge_workouts), the next session in the cycle that
 * you haven't done this round is up, so a missed day comes back instead of losing its turn. Guards, judged
 * for the day you'd train (tomorrow once today is logged): no CLASH with the day before (shared big
 * muscles — side delts and abs are exempt), Legs once a week (LEGS_GAP days apart) and never on or the day
 * before a kickboxing day. If nothing left passes, it's a rest day — unless only Legs is left and blocked,
 * then an extra upper session. The ankle routine is not in the cycle and never moves it on. History before
 * PLAN_START only counts for yesterday's clash check and the last Legs day. With nothing logged since, the
 * default week is used: Mon Push · Tue Pull · Wed Legs · Thu Shoulders & Arms.
 */

import { SESSIONS } from '../data/gymPlan';

export type Sess = 'push' | 'pull' | 'legs' | 'shoulders';
export const CYCLE: Sess[] = ['push', 'pull', 'legs', 'shoulders'];
export const SESSION_NAME: Record<Sess, string> = { push: 'Push', pull: 'Pull', legs: 'Legs', shoulders: 'Shoulders & Arms' };
/** Names of the home extras and of sessions from earlier plans, for workout history. */
const OLD_NAME: Record<string, string> = { upper: 'Upper', lower: 'Lower', ankle: 'Ankle routine', bag: 'Home bag session' };
/** Display name for any session id — current, the ankle routine, or one from an earlier plan. */
export const sessName = (id: string) => SESSION_NAME[id as Sess] ?? OLD_NAME[id] ?? id;
export const SESSION_SHORT: Record<Sess, string> = { push: 'Push', pull: 'Pull', legs: 'Legs', shoulders: 'Shldr' };
/** The day this order started: history before it doesn't decide where the cycle is. */
export const PLAN_START = '2026-12-19';
/** Legs once a week: at least this many days between Legs sessions. */
export const LEGS_GAP = 6;

/**
 * Which session each logged lift belongs to: every exercise in the plan, plus lifts from
 * earlier plans (bench, dips, split squat, push press, the 5-day trial's ids) so old history still maps.
 */
const LEGACY: Record<string, Sess> = {
  bench: 'push', dips: 'push', bss: 'legs', pushpress: 'shoulders',
  hammer: 'pull', incline_machine: 'push', fly_low: 'push', warmup_upper: 'push', cable_row: 'pull', warmup_legs: 'legs',
};
export const LIFT_SESSION: Record<string, Sess> = {
  ...LEGACY,
  ...Object.fromEntries(SESSIONS.flatMap(s => s.exercises.map(e => [e.id, s.id] as [string, Sess]))),
};

/**
 * Sessions that share a big muscle, so never go on back-to-back days: Shoulders & Arms shares front delts
 * and triceps with Push, biceps and rear delts with Pull. Side delts and abs don't count.
 */
export const CLASH: Record<Sess, Sess[]> = { push: ['shoulders'], pull: ['shoulders'], shoulders: ['push', 'pull'], legs: [] };

/** The default week, by getDay() (0 = Sunday). */
export const DEFAULT_WEEK: Partial<Record<number, Sess>> = { 1: 'push', 2: 'pull', 3: 'legs', 4: 'shoulders' };
/** Kickboxing days (getDay numbers), set by the owner — group plus 1-to-1. Default: Tuesday. Empty = on a break. Synced. */
export const DOW_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function kickboxingDays(): number[] {
  try { const v = JSON.parse(localStorage.getItem('gymforge_kickboxing_days') || 'null'); if (Array.isArray(v) && v.every(n => Number.isInteger(n) && n >= 0 && n < 7)) return v; } catch { /* ignore */ }
  return [2];
}
export const setKickboxingDays = (days: number[]) => { try { localStorage.setItem('gymforge_kickboxing_days', JSON.stringify([...new Set(days)].sort())); } catch { /* quota */ } };
export const isKickboxingDay = (d = new Date()) => kickboxingDays().includes(d.getDay());
/** Per kickboxing day: a technique class or sparring (gymforge_kickboxing_types, synced; unset = technique). */
export type KbType = 'technique' | 'sparring';
export function kickboxingTypes(): Partial<Record<number, KbType>> {
  try { const v = JSON.parse(localStorage.getItem('gymforge_kickboxing_types') || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
export const kickboxingType = (dow: number): KbType => kickboxingTypes()[dow] === 'sparring' ? 'sparring' : 'technique';
export const setKickboxingType = (dow: number, t: KbType) => { try { localStorage.setItem('gymforge_kickboxing_types', JSON.stringify({ ...kickboxingTypes(), [dow]: t })); } catch { /* quota */ } };

export const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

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

/** done = sessions already done this round (in the Plan's cycle track); left = sessions still to do this round (CYCLE.length = a fresh round: the last one was just finished). */
export interface Next { sess: Sess; doneToday?: Sess; why: string; rest?: boolean; extra?: boolean; left: number; done: Sess[] }

const addDays = (day: string, n: number) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return localDay(d); };

/**
 * The session to do next (after today's, if one is already logged today).
 * Round: the sessions done since the last time all four were done — the next one is the first in cycle
 * order (from the start of the round) that isn't done yet, doesn't clash with the day before, and isn't
 * Legs within LEGS_GAP days of the last Legs or on/the day before kickboxing. None passes → rest
 * (sess = the one that's next), except when only Legs is left: then an extra upper session.
 */
export function nextSession(now = new Date()): Next {
  const today = localDay(now);
  const hist = loggedSessions().filter(h => h.d <= today);
  const doneToday = hist[0]?.d === today ? hist[0].sess : undefined;
  // Already trained today → judge the rules for tomorrow, the earliest the next session can happen.
  const target = doneToday ? addDays(today, 1) : today;
  const tDow = new Date(target + 'T12:00:00').getDay();
  const kb = kickboxingDays();
  const prev = hist.find(h => h.d === addDays(target, -1))?.sess;
  const recent = hist.filter(h => h.d >= PLAN_START).reverse(); // oldest first
  // The round: sessions done since all four were last done. Its order starts after the session that
  // finished the previous round (or at the first one logged on this plan), so a session skipped for a
  // clash stays first in line instead of dropping to the back.
  const round = new Set<Sess>();
  const weekFrom = (dow: number) => { for (let i = 0; i < 7; i++) { const s = DEFAULT_WEEK[(dow + i) % 7]; if (s) return CYCLE.indexOf(s); } return 0; };
  let from = recent.length ? weekFrom(new Date(recent[0].d + 'T12:00:00').getDay()) : weekFrom(tDow);
  for (const h of recent) {
    round.add(h.sess);
    if (round.size === CYCLE.length) { round.clear(); from = (CYCLE.indexOf(h.sess) + 1) % CYCLE.length; }
  }
  const last = recent[recent.length - 1]?.sess;
  const order = [...CYCLE.slice(from), ...CYCLE.slice(0, from)].filter(s => !round.has(s));
  const label = doneToday ? `Logged today: ${SESSION_NAME[doneToday]}.` : last ? `Last time: ${SESSION_NAME[last]}.` : 'Nothing logged on this plan yet, so it starts from the usual week.';
  const lastLegs = hist.find(h => h.sess === 'legs' && h.d < target)?.d;
  const legsAgo = lastLegs ? Math.round((new Date(target + 'T12:00:00').getTime() - new Date(lastLegs + 'T12:00:00').getTime()) / 86400000) : Infinity;
  const blocked = (s: Sess): string | null => {
    if (s === 'legs' && kb.includes(tDow)) return `Legs isn't on a kickboxing day`;
    if (s === 'legs' && kb.includes((tDow + 1) % 7)) return `Legs isn't the day before kickboxing`;
    if (s === 'legs' && legsAgo < LEGS_GAP) return `Legs was ${legsAgo} day${legsAgo === 1 ? '' : 's'} ago — once a week`;
    if (prev && prev === s && s !== 'legs') return `${SESSION_NAME[s]} was yesterday`;
    if (prev && CLASH[s].includes(prev)) return `${SESSION_NAME[s]} would hit muscles ${SESSION_NAME[prev]} trained the day before`;
    return null;
  };
  const skipped: string[] = [];
  for (const s of order) {
    const why = blocked(s);
    if (!why) return { sess: s, doneToday, left: order.length, done: [...round], why: skipped.length ? `${label} ${skipped[0]}, so ${SESSION_NAME[s]} goes first — then back to ${SESSION_NAME[order[0]]}.` : label };
    skipped.push(why);
  }
  const first = order[0] ?? CYCLE[0];
  // Only Legs left and it can't go today: an extra upper session beats a wasted day. Legs stays first in
  // line for the next day it fits.
  if (order.length === 1 && order[0] === 'legs') {
    const lastAt = last ? CYCLE.indexOf(last) + 1 : 0;
    const extra = [...CYCLE.slice(lastAt), ...CYCLE.slice(0, lastAt)].find(s => s !== 'legs' && !blocked(s));
    if (extra) return { sess: extra, doneToday, extra: true, left: order.length, done: [...round], why: `${label} ${skipped[0]}, so an extra ${SESSION_NAME[extra]} — Legs comes on the first day it fits.` };
  }
  return { sess: first, doneToday, rest: true, left: order.length, done: [...round], why: `${label} ${skipped[0] ?? ''}${skipped.length > 1 ? ' and nothing else left this round fits' : ''} — ${doneToday ? 'tomorrow is' : 'today is'} a rest day, then ${SESSION_NAME[first]}.` };
}
