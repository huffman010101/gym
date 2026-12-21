/*
 * The gym runs a fixed week (v107 2026-12-20, rest day after Legs v109 — the owner: "put whatever plan you think will
 * maximise my gains, keep the incline routine and legs only once a week"; 5 days, ~60 min, heavy incline and heavy
 * shoulder press on different days; then "shouldn't I have a rest day after leg day" → rest Thursday, train Saturday):
 * Mon Push · Tue Pull · Wed Legs · Thu rest · Fri Chest & Back · Sat Shoulders & Arms · Sun rest.
 * nextSession() works per calendar week: the first session not done yet this week, in order. Thursday's rest becomes a
 * catch-up only when more sessions are left than training days after it, so a missed day slides the week back one day
 * and Monday always starts fresh at Push — the week never drifts. Sunday is always rest.
 * Legs never goes on or the day before a kickboxing day, nor within LEGS_GAP days of the last Legs: the next session
 * goes first and Legs comes on the first day it fits. Kickboxing days lift nothing. The home extras never count.
 */

import { SESSIONS } from '../data/gymPlan';

export type Sess = 'push' | 'pull' | 'legs' | 'chestback' | 'shoulders';
export const CYCLE: Sess[] = ['push', 'pull', 'legs', 'chestback', 'shoulders'];
export const SESSION_NAME: Record<Sess, string> = { push: 'Push', pull: 'Pull', legs: 'Legs', chestback: 'Chest & Back', shoulders: 'Shoulders & Arms' };
/** Names of the home extras and of sessions from earlier plans, for workout history. */
const OLD_NAME: Record<string, string> = { upper: 'Upper', lower: 'Lower', ankle: 'Ankle routine', bag: 'Home bag session' };
/** Display name for any session id — current, the ankle routine, or one from an earlier plan. */
export const sessName = (id: string) => SESSION_NAME[id as Sess] ?? OLD_NAME[id] ?? id;
export const SESSION_SHORT: Record<Sess, string> = { push: 'Push', pull: 'Pull', legs: 'Legs', chestback: 'C&B', shoulders: 'Shldr' };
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
  hammer: 'pull', incline_machine: 'push', fly_low: 'push', warmup_upper: 'push', cable_row: 'pull', warmup_legs: 'legs', legpress: 'legs', jump: 'legs', curl: 'pull',
};
export const LIFT_SESSION: Record<string, Sess> = {
  ...LEGACY,
  ...Object.fromEntries(SESSIONS.flatMap(s => s.exercises.map(e => [e.id, s.id] as [string, Sess]))),
};

/** The split, one slot per day. */
export type Slot = Sess | 'rest';
export const SPLIT: Slot[] = ['push', 'pull', 'legs', 'rest', 'chestback', 'shoulders', 'rest'];
/** Monday-first index of a day of the week (getDay number). */
const dayIdx = (dow: number) => (dow + 6) % 7;
/** Training days left in the week after a given day (Mon-first index), not counting kickboxing days. */
const trainingDaysAfter = (idx: number, kb: number[]) => SPLIT.slice(idx + 1).filter((x, j) => x !== 'rest' && !kb.includes((idx + 1 + j + 1) % 7)).length;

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

/**
 * slot = the SPLIT index (Mon = 0) of `sess` (or of the day itself when `rest`); todaySlot = the slot of today's logged
 * session; doneSlots = SPLIT slots done this week; left = sessions still to do this week; fresh = nothing done this week.
 * done = the sessions of doneSlots. owedLegs = Legs was pushed back and comes on the first day it fits.
 */
export interface Next { sess: Sess; doneToday?: Sess; why: string; rest?: boolean; extra?: boolean; left: number; done: Sess[]; slot: number; todaySlot?: number; doneSlots: number[]; fresh: boolean; owedLegs?: boolean; remaining: Sess[] }

const addDays = (day: string, n: number) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return localDay(d); };

/** Monday (local date) of the week a day falls in. */
export const mondayOf = (day: string) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return localDay(d); };

/**
 * The session to do next (after today's, if one is already logged today), judged for the day you'd train.
 * The week runs Monday to Sunday: the first of CYCLE's five not done yet this week is next, in order. Legs is
 * passed over while it can't go (on/the day before kickboxing, or within LEGS_GAP days of the last Legs) and comes
 * on the first day it fits. Thursday is rest unless more sessions are left than training days after it (then it is
 * the catch-up). Sunday is rest. A new week starts at Push; anything not done last week is gone (not owed).
 */
export function nextSession(now = new Date()): Next {
  const today = localDay(now);
  const hist = loggedSessions().filter(h => h.d <= today);
  const doneToday = hist[0]?.d === today ? hist[0].sess : undefined;
  const target = doneToday ? addDays(today, 1) : today;
  const tDow = new Date(target + 'T12:00:00').getDay();
  const idx = dayIdx(tDow);
  const kb = kickboxingDays();
  const mon = mondayOf(target);
  const doneWeek = new Set(hist.filter(h => h.d >= mon && h.d < target).map(h => h.sess));
  const remaining = CYCLE.filter(c => !doneWeek.has(c));
  const doneSlots = CYCLE.filter(c => doneWeek.has(c)).map(c => SPLIT.indexOf(c));
  const todaySlot = doneToday ? SPLIT.indexOf(doneToday) : undefined;
  const lastLegs = hist.find(h => h.sess === 'legs' && h.d < target)?.d;
  const legsAgo = lastLegs ? Math.round((new Date(target + 'T12:00:00').getTime() - new Date(lastLegs + 'T12:00:00').getTime()) / 86400000) : Infinity;
  const legsBlock = kb.includes(tDow) ? `Legs isn't on a kickboxing day`
    : kb.includes((tDow + 1) % 7) ? `Legs isn't the day before kickboxing`
    : legsAgo < LEGS_GAP ? `Legs was ${legsAgo} day${legsAgo === 1 ? '' : 's'} ago — once a week` : null;
  const base = { doneToday, todaySlot, doneSlots, done: [...doneWeek], remaining, left: remaining.length, fresh: !doneSlots.length, owedLegs: remaining[0] !== 'legs' && remaining.includes('legs') && !!legsBlock };
  const last = hist[0]?.sess;
  const label = doneToday ? `Logged today: ${SESSION_NAME[doneToday]}.` : last ? `Last time: ${SESSION_NAME[last]}.` : 'Nothing logged yet — the week starts at Push.';
  const when = doneToday ? 'tomorrow' : 'today';
  const Day = when === 'today' ? 'Today' : 'Tomorrow';
  const after = trainingDaysAfter(idx, kb);

  if (tDow === 0) return { ...base, sess: 'push', slot: idx, rest: true, why: `${label} ${Day} is a rest day — the week starts fresh with Push on Monday.` };
  if (!remaining.length) return { ...base, sess: 'push', slot: idx, rest: true, why: `${label} All five done this week — rest until Monday, then Push.` };
  if (SPLIT[idx] === 'rest' && remaining.length <= after) return { ...base, sess: remaining[0], slot: idx, rest: true, why: `${label} ${Day} is the rest day after Legs — ${SESSION_NAME[remaining[0]]} next.` };
  const pick = remaining.find(c => c !== 'legs' || !legsBlock);
  if (!pick) return { ...base, sess: 'legs', slot: idx, rest: true, owedLegs: true, why: `${label} Only Legs is left this week and ${legsBlock!.charAt(0).toLowerCase() + legsBlock!.slice(1)} — rest ${when}, Legs on the first day it fits.` };
  const swapped = pick !== remaining[0];
  if (SPLIT[idx] === 'rest') return { ...base, sess: pick, slot: SPLIT.indexOf(pick), extra: true, why: `${label} ${remaining.length} sessions left and ${after} training day${after === 1 ? '' : 's'} after ${when} — ${when}'s rest day catches one up${swapped ? ` (${legsBlock}, so ${SESSION_NAME[pick]} first)` : ''}.` };
  return { ...base, sess: pick, slot: SPLIT.indexOf(pick), extra: swapped, why: swapped ? `${label} ${legsBlock}, so ${SESSION_NAME[pick]} first — Legs comes on the first day it fits.` : label };
}

/** The next `days` days from today as the week would run if every day went to plan (kickboxing days lift nothing). */
export function upcoming(days = 7, now = new Date()): { d: string; s: Slot | 'kb' }[] {
  const n = nextSession(now);
  const today = localDay(now);
  const out: { d: string; s: Slot | 'kb' }[] = [];
  const kb = kickboxingDays();
  let left = [...n.remaining];
  for (let i = 0; i < days; i++) {
    const d = addDays(today, i);
    const dow = new Date(d + 'T12:00:00').getDay();
    if (i === 0 && n.doneToday) { out.push({ d, s: n.doneToday }); continue; }
    if (i > 0 && dow === 1) left = [...CYCLE];
    if (kb.includes(dow)) { out.push({ d, s: 'kb' }); continue; }
    if (dow === 0 || (SPLIT[dayIdx(dow)] === 'rest' && left.length <= trainingDaysAfter(dayIdx(dow), kb))) { out.push({ d, s: 'rest' }); continue; }
    out.push({ d, s: left.shift() ?? 'rest' });
  }
  return out;
}
