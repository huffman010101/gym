/*
 * The gym is a ROTATION, not tied to weekdays (v111 2026-12-21, the owner: "make sure it's not tied to specific days —
 * push pull shoulders legs rest then whatever you want, in that order"; "Pull should have biceps, shoulders should just
 * be shoulders"): Push → Pull → Shoulders → Legs → rest → Chest, Back & Arms → rest, then round again. 7 slots, 5
 * sessions, legs once a round with a rest straight after, and the two heavy presses (incline Day 1, seated Day 3) apart.
 * nextSession() walks the logged sessions since ROTATION_START through SPLIT, so a missed day just waits — nothing is
 * skipped. A rest slot is taken only if he trained the day before; any empty day already counts as that rest.
 * Legs never goes on or the day before a kickboxing day, nor within LEGS_GAP days of the last Legs: the next session
 * goes first and Legs is owed — it comes first on the first day it fits. Kickboxing days lift nothing. Extras never count.
 */

import { SESSIONS } from '../data/gymPlan';

export type Sess = 'push' | 'pull' | 'legs' | 'chestback' | 'shoulders';
export const CYCLE: Sess[] = ['push', 'pull', 'shoulders', 'legs', 'chestback'];
export const SESSION_NAME: Record<Sess, string> = { push: 'Push', pull: 'Pull', legs: 'Legs', chestback: 'Chest, Back & Arms', shoulders: 'Shoulders' };
/** Names of the home extras and of sessions from earlier plans, for workout history. */
const OLD_NAME: Record<string, string> = { upper: 'Upper', lower: 'Lower', ankle: 'Ankle routine', neck: 'Neck routine', bag: 'Home bag session' };
/** Display name for any session id — current, the ankle routine, or one from an earlier plan. */
export const sessName = (id: string) => SESSION_NAME[id as Sess] ?? OLD_NAME[id] ?? id;
export const SESSION_SHORT: Record<Sess, string> = { push: 'Push', pull: 'Pull', legs: 'Legs', chestback: 'C·B·A', shoulders: 'Shldr' };
/** The day the plan started (deload.ts counts weeks from it). */
export const PLAN_START = '2026-12-19';
/** The day this rotation started: history before it doesn't decide where the rotation is. */
export const ROTATION_START = '2026-12-21';
/** Legs once a week: at least this many days between Legs sessions. */
export const LEGS_GAP = 6;

/**
 * Which session each logged lift belongs to: every exercise in the plan, plus lifts from
 * earlier plans (bench, dips, split squat, push press, the 5-day trial's ids) so old history still maps.
 */
const LEGACY: Record<string, Sess> = {
  bench: 'push', dips: 'push', bss: 'legs', pushpress: 'shoulders',
  hammer: 'pull', incline_machine: 'push', fly_low: 'push', warmup_upper: 'push', cable_row: 'pull', warmup_legs: 'legs', legpress: 'legs', jump: 'legs', curl: 'pull', wide_row: 'chestback', neck_pull: 'push', neck_sh: 'shoulders', cablecrunch: 'push', fly: 'push',
};
export const LIFT_SESSION: Record<string, Sess> = {
  ...LEGACY,
  ...Object.fromEntries(SESSIONS.flatMap(s => s.exercises.map(e => [e.id, s.id] as [string, Sess]))),
};

/** The rotation, one slot per day — not tied to weekdays. */
export type Slot = Sess | 'rest';
export const SPLIT: Slot[] = ['push', 'pull', 'shoulders', 'legs', 'rest', 'chestback', 'rest'];
const N = SPLIT.length;

export const DOW_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/**
 * Kickboxing days (getDay numbers) on a given date. He is on a break until KB_RETURN, then back on Tuesdays, technique
 * (his answers, 2026-12-22). A change in the picker stamps gymforge_kickboxing_set, and from then on his own choice
 * (gymforge_kickboxing_days / _types, synced; empty = on a break) applies on every date.
 */
export const KB_RETURN = '2027-01-20';
const KB_DEFAULT = [2];
const kbPicked = () => { try { return !!localStorage.getItem('gymforge_kickboxing_set'); } catch { return false; } };
/** On the planned break: before the return date, with nothing picked since. */
export const onKbBreak = (d = new Date()) => !kbPicked() && localDay(d) < KB_RETURN;
export function kickboxingDays(d = new Date()): number[] {
  if (!kbPicked()) return onKbBreak(d) ? [] : KB_DEFAULT;
  try { const v = JSON.parse(localStorage.getItem('gymforge_kickboxing_days') || 'null'); if (Array.isArray(v) && v.every(n => Number.isInteger(n) && n >= 0 && n < 7)) return v; } catch { /* ignore */ }
  return KB_DEFAULT;
}
export const isKickboxingDay = (d = new Date()) => kickboxingDays(d).includes(d.getDay());
/** Per kickboxing day: a technique class or sparring (unset = technique). */
export type KbType = 'technique' | 'sparring';
export function kickboxingTypes(): Partial<Record<number, KbType>> {
  if (!kbPicked()) return {};
  try { const v = JSON.parse(localStorage.getItem('gymforge_kickboxing_types') || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
export const kickboxingType = (dow: number): KbType => kickboxingTypes()[dow] === 'sparring' ? 'sparring' : 'technique';
/** Save the picker's days and types together, and mark them as his own choice. */
function saveKickboxing(days: number[], types: Partial<Record<number, KbType>>) {
  try {
    localStorage.setItem('gymforge_kickboxing_days', JSON.stringify([...new Set(days)].sort()));
    localStorage.setItem('gymforge_kickboxing_types', JSON.stringify(types));
    localStorage.setItem('gymforge_kickboxing_set', localDay());
  } catch { /* quota */ }
}
export const setKickboxingDays = (days: number[]) => saveKickboxing(days, kickboxingTypes());
export const setKickboxingType = (dow: number, t: KbType) => saveKickboxing(kickboxingDays(), { ...kickboxingTypes(), [dow]: t });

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
 * slot = the SPLIT index of `sess` (or of the rest slot when `rest`); todaySlot = the slot today's logged session filled;
 * doneSlots = slots done this round; left/remaining = sessions still to do this round; fresh = a new round.
 * done = the sessions of doneSlots. owedLegs = Legs was pushed back and comes first on the first day it fits.
 */
export interface Next { sess: Sess; doneToday?: Sess; why: string; rest?: boolean; extra?: boolean; left: number; done: Sess[]; slot: number; todaySlot?: number; doneSlots: number[]; fresh: boolean; owedLegs?: boolean; remaining: Sess[] }

const addDays = (day: string, n: number) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return localDay(d); };

/** Monday (local date) of the week a day falls in. */
export const mondayOf = (day: string) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return localDay(d); };

/** Where the rotation stands after the logged sessions (oldest first): next slot, owed sessions, this round's slots. */
function walk(hist: { d: string; sess: Sess }[]) {
  let p = 0, started = false, lastSlot: number | undefined, roundNo = 0;
  const owed: { sess: Sess; roundNo: number }[] = [];
  let round: number[] = [];
  const newRound = () => { round = []; roundNo++; };
  for (const h of hist) {
    while (SPLIT[p] === 'rest') { p = (p + 1) % N; if (p === 0) newRound(); }
    const oi = owed.findIndex(o => o.sess === h.sess);
    if (oi >= 0) {
      // An owed session fills its own slot — in this round's tiles only if it was owed from this round.
      const [o] = owed.splice(oi, 1);
      lastSlot = SPLIT.indexOf(h.sess);
      if (o.roundNo === roundNo) round.push(lastSlot);
      continue;
    }
    let k = 0;
    while (k < N && SPLIT[(p + k) % N] !== h.sess) k++;
    if (k >= N) continue;
    // Sessions passed over are owed — except before the first logged one (the rotation simply starts there).
    let wrapped = false;
    for (let j = 0; j < k; j++) {
      const i = (p + j) % N, x = SPLIT[i];
      if (p + j >= N && !wrapped) { newRound(); wrapped = true; }
      if (started && x !== 'rest' && !owed.some(o => o.sess === x) && !round.includes(i)) owed.push({ sess: x, roundNo });
    }
    if ((p + k >= N && !wrapped) || !started) newRound();
    lastSlot = (p + k) % N;
    round.push(lastSlot);
    p = (lastSlot + 1) % N;
    started = true;
  }
  return { p, owed: owed.map(o => o.sess), round, lastSlot };
}

/** The pure decision for one day, given the logged sessions before it (oldest first). */
function decide(hist: { d: string; sess: Sess }[], target: string, doneToday?: Sess): Next {
  const w = walk(hist);
  const kbOn = (d: string) => isKickboxingDay(new Date(d + 'T12:00:00'));
  const lastD = hist[hist.length - 1]?.d;
  const lastLegs = [...hist].reverse().find(h => h.sess === 'legs')?.d;
  const legsAgo = lastLegs ? Math.round((new Date(target + 'T12:00:00').getTime() - new Date(lastLegs + 'T12:00:00').getTime()) / 86400000) : Infinity;
  const legsBlock = kbOn(target) ? `Legs isn't on a kickboxing day`
    : kbOn(addDays(target, 1)) ? `Legs isn't the day before kickboxing`
    : legsAgo < LEGS_GAP ? `Legs was ${legsAgo} day${legsAgo === 1 ? '' : 's'} ago — once a round` : null;
  let q = w.p, round = w.round;
  const yesterday = !!lastD && lastD === addDays(target, -1);
  // Rest when the rotation says so and he trained yesterday — and always the day after Legs, even a pushed-back Legs.
  const afterLegs = yesterday && hist[hist.length - 1]?.sess === 'legs' && SPLIT[q] !== 'rest';
  const restDue = (SPLIT[q] === 'rest' && yesterday) || afterLegs;
  if (SPLIT[q] === 'rest' && !restDue) { q = (q + 1) % N; if (q === 0) round = []; }
  const cands: Sess[] = [...w.owed];
  for (let j = 0; j < N; j++) { const x = SPLIT[(q + j) % N]; if (x !== 'rest' && !cands.includes(x)) cands.push(x); }
  const doneS = round.map(i => SPLIT[i]).filter((x): x is Sess => x !== 'rest');
  const remaining = CYCLE.filter(c => !doneS.includes(c));
  const base = { doneToday, todaySlot: doneToday ? w.lastSlot : undefined, doneSlots: round, done: doneS, remaining, left: remaining.length, fresh: !round.length };
  const last = hist[hist.length - 1]?.sess;
  const label = doneToday ? `Logged today: ${SESSION_NAME[doneToday]}.` : last ? `Last time: ${SESSION_NAME[last]}.` : 'Nothing logged yet — the rotation starts at Push.';
  const when = doneToday ? 'tomorrow' : 'today';
  if (restDue) return { ...base, sess: cands[0], slot: afterLegs ? SPLIT.indexOf('legs') + 1 : q, rest: true, owedLegs: w.owed.includes('legs'), why: `${label} Rest ${when}${last === 'legs' ? ' — the rest after Legs' : ''}. Then ${SESSION_NAME[cands[0]]}.` };
  const pick = cands.find(c => c !== 'legs' || !legsBlock) ?? cands[0];
  const owedLegs = w.owed.includes('legs') || (cands[0] === 'legs' && pick !== 'legs');
  if (pick !== cands[0]) return { ...base, sess: pick, slot: SPLIT.indexOf(pick), extra: true, owedLegs, why: `${label} ${legsBlock}, so ${SESSION_NAME[pick]} first — Legs comes on the first day it fits.` };
  return { ...base, sess: pick, slot: SPLIT.indexOf(pick), owedLegs, why: w.owed.includes(pick) ? `${label} ${SESSION_NAME[pick]} was pushed back — it goes first now.` : label };
}

/** The logged sessions the rotation reads, oldest first, up to a day. */
const rotationHist = (upTo: string) => loggedSessions().filter(h => h.d >= ROTATION_START && h.d <= upTo).reverse();

/** The session to do next (after today's, if one is already logged today), judged for the day you'd train. */
export function nextSession(now = new Date()): Next {
  const today = localDay(now);
  const hist = rotationHist(today);
  const doneToday = hist[hist.length - 1]?.d === today ? hist[hist.length - 1].sess : undefined;
  return decide(hist, doneToday ? addDays(today, 1) : today, doneToday);
}

/** The next `days` days from today, running the rotation forward as if every day went to plan (kickboxing days lift nothing). */
export function upcoming(days = 7, now = new Date()): { d: string; s: Slot | 'kb' }[] {
  const today = localDay(now);
  const hist = rotationHist(today);
  const out: { d: string; s: Slot | 'kb' }[] = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(today, i);
    if (i === 0 && hist[hist.length - 1]?.d === today) { out.push({ d, s: hist[hist.length - 1].sess }); continue; }
    if (isKickboxingDay(new Date(d + 'T12:00:00'))) { out.push({ d, s: 'kb' }); continue; }
    const n = decide(hist, d);
    if (n.rest) { out.push({ d, s: 'rest' }); continue; }
    out.push({ d, s: n.sess });
    hist.push({ d, sess: n.sess });
  }
  return out;
}
