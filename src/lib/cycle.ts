/*
 * The gym follows the owner's own 8-day split (he gave it on 2026-12-20): Push → Pull → Shoulders & Arms → Legs →
 * rest → Push → Pull → Shoulders & Arms, then round again — legs once every 8 days, every upper session twice.
 * Where you are in it comes from what you logged (gymforge_lifts / gymforge_workouts) since PLAN_START, matched in
 * order against SPLIT, so a missed day just waits: nothing is skipped. The rest slot is skipped if you already
 * rested the day before. Legs never goes on or the day before a kickboxing day, nor within LEGS_GAP days of the
 * last Legs: then the next session in the split goes first and Legs is "owed" — it comes on the first day it fits.
 * The split has Pull → Shoulders (twice) and Shoulders → Push back to back by design (his choice); the plan check reports
 * those overlaps. The home extras are not in the split and never move it on.
 */

import { SESSIONS } from '../data/gymPlan';

export type Sess = 'push' | 'pull' | 'legs' | 'shoulders';
export const CYCLE: Sess[] = ['push', 'pull', 'shoulders', 'legs'];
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

/** The split, one slot per day. */
export type Slot = Sess | 'rest';
export const SPLIT: Slot[] = ['push', 'pull', 'shoulders', 'legs', 'rest', 'push', 'pull', 'shoulders'];
const TRAIN_SLOTS = SPLIT.filter(x => x !== 'rest').length;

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
 * slot = the SPLIT index of `sess` (or of the rest day when `rest`); todaySlot = the slot today's logged session
 * filled; doneSlots = slots done this round; left = training slots still to do this round; fresh = a new round.
 * done = the sessions of doneSlots. owedLegs = Legs was pushed back and comes on the first day it fits.
 */
export interface Next { sess: Sess; doneToday?: Sess; why: string; rest?: boolean; extra?: boolean; left: number; done: Sess[]; slot: number; todaySlot?: number; doneSlots: number[]; fresh: boolean; owedLegs?: boolean }

const addDays = (day: string, n: number) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return localDay(d); };
const N = SPLIT.length;

/** The session to do next (after today's, if one is already logged today). */
export function nextSession(now = new Date()): Next {
  const today = localDay(now);
  const hist = loggedSessions().filter(h => h.d <= today);
  const doneToday = hist[0]?.d === today ? hist[0].sess : undefined;
  // Already trained today → judge for tomorrow, the earliest the next session can happen.
  const target = doneToday ? addDays(today, 1) : today;
  const tDow = new Date(target + 'T12:00:00').getDay();
  const kb = kickboxingDays();
  const recent = hist.filter(h => h.d >= PLAN_START).reverse(); // oldest first

  // Walk the logged sessions through the split. pos = the absolute slot to do next.
  let pos = 0;
  let owedAt = -1;
  const matched: number[] = [];
  let todaySlot: number | undefined;
  for (const h of recent) {
    let at: number;
    if (h.sess === 'legs' && owedAt >= 0) { at = owedAt; owedAt = -1; }
    else {
      let k = 0;
      while (k < N && SPLIT[(pos + k) % N] !== h.sess) k++;
      // The first logged session just sets where the walk starts — nothing before it counts as skipped.
      if (matched.length) for (let i = 0; i < k; i++) if (SPLIT[(pos + i) % N] === 'legs') owedAt = pos + i;
      at = pos + k;
      pos = at + 1;
    }
    matched.push(at);
    if (h.d === today) todaySlot = at % N;
  }
  const round = Math.floor(pos / N);
  const doneSlots = matched.filter(a => Math.floor(a / N) === round).map(a => a % N);
  const base = { doneToday, todaySlot, doneSlots, done: doneSlots.map(i => SPLIT[i] as Sess), left: TRAIN_SLOTS - doneSlots.length, fresh: !doneSlots.length, owedLegs: owedAt >= 0 };

  const last = recent[recent.length - 1]?.sess;
  const label = doneToday ? `Logged today: ${SESSION_NAME[doneToday]}.` : last ? `Last time: ${SESSION_NAME[last]}.` : 'Nothing logged on this plan yet, so it starts at Push.';
  const lastLegs = hist.find(h => h.sess === 'legs' && h.d < target)?.d;
  const legsAgo = lastLegs ? Math.round((new Date(target + 'T12:00:00').getTime() - new Date(lastLegs + 'T12:00:00').getTime()) / 86400000) : Infinity;
  const legsBlock = kb.includes(tDow) ? `Legs isn't on a kickboxing day`
    : kb.includes((tDow + 1) % 7) ? `Legs isn't the day before kickboxing`
    : legsAgo < LEGS_GAP ? `Legs was ${legsAgo} day${legsAgo === 1 ? '' : 's'} ago — once a week` : null;
  const nextTrain = (from: number) => { let i = from; while (SPLIT[i % N] === 'rest') i++; return i % N; };

  let slot = pos % N;
  // Legs pushed back earlier comes first on a day it fits.
  if (owedAt >= 0 && !legsBlock) return { ...base, sess: 'legs', slot: owedAt % N, why: `${label} Legs was pushed back, so it goes now — then the split carries on.` };
  if (SPLIT[slot] === 'rest') {
    const restedYesterday = !hist.some(h => h.d === addDays(target, -1));
    if (!recent.length || !restedYesterday) {
      const after = nextTrain(slot + 1);
      return { ...base, sess: SPLIT[after] as Sess, slot, rest: true, why: `${label} ${doneToday ? 'Tomorrow is' : 'Today is'} the rest day in your split, then ${SESSION_NAME[SPLIT[after] as Sess]}.` };
    }
    slot = nextTrain(slot + 1);
    const s = SPLIT[slot] as Sess;
    return { ...base, sess: s, slot, why: `${label} You rested yesterday, so straight on to ${SESSION_NAME[s]}.` };
  }
  const s = SPLIT[slot] as Sess;
  if (s === 'legs' && legsBlock) {
    const alt = nextTrain(slot + 1);
    return { ...base, sess: SPLIT[alt] as Sess, slot: alt, extra: true, owedLegs: true, why: `${label} ${legsBlock}, so ${SESSION_NAME[SPLIT[alt] as Sess]} first — Legs comes on the first day it fits.` };
  }
  return { ...base, sess: s, slot, why: label };
}

/** The next `days` days from today as the split would run them (kickboxing days don't use a slot). Approximate: it assumes every day goes to plan. */
export function upcoming(days = 7, now = new Date()): { d: string; s: Slot | 'kb' }[] {
  const n = nextSession(now);
  const today = localDay(now);
  const out: { d: string; s: Slot | 'kb' }[] = [];
  let cur = n.slot;
  for (let i = 0; i < days; i++) {
    const d = addDays(today, i);
    if (i === 0 && n.doneToday) { out.push({ d, s: n.doneToday }); continue; }
    if (kickboxingDays().includes(new Date(d + 'T12:00:00').getDay())) { out.push({ d, s: 'kb' }); continue; }
    out.push({ d, s: SPLIT[cur % N] });
    cur++;
  }
  return out;
}
