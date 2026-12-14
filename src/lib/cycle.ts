/*
 * The gym runs as a continuous cycle — Upper → Lower → Push → Pull → Legs — not fixed weekdays
 * (redesigned 2026-12-14). Whatever you logged last (gymforge_lifts / gymforge_workouts), the next
 * session in the cycle that you haven't done this round is up, so a missed day comes back instead of
 * losing its turn. Two guards, both judged for the day you'd train (tomorrow once today is logged):
 * no big muscle two days running (CLASH — side delts, calves and abs are exempt, they recover fast),
 * and no leg session on or the day before a kickboxing day. If neither remaining session passes, it's a
 * rest day. The ankle routine is not in the cycle and never moves it on. History before PLAN_START
 * (the old Push/Pull/Shoulders/Legs plan) only counts for yesterday's clash check. With nothing logged
 * since, the default week is used: Mon Upper · Tue Lower · Wed Push · Thu Pull · Fri Legs.
 */

import { SESSIONS } from '../data/gymPlan';

export type Sess = 'upper' | 'lower' | 'push' | 'pull' | 'legs';
export const CYCLE: Sess[] = ['upper', 'lower', 'push', 'pull', 'legs'];
export const SESSION_NAME: Record<Sess, string> = { upper: 'Upper', lower: 'Lower', push: 'Push', pull: 'Pull', legs: 'Legs' };
/** Names of sessions from earlier plans, for workout history. */
const OLD_NAME: Record<string, string> = { shoulders: 'Shoulders & Arms', ankle: 'Ankle routine' };
/** Display name for any session id — current, the ankle routine, or one from an earlier plan. */
export const sessName = (id: string) => SESSION_NAME[id as Sess] ?? OLD_NAME[id] ?? id;
export const SESSION_SHORT: Record<Sess, string> = { upper: 'Upper', lower: 'Lower', push: 'Push', pull: 'Pull', legs: 'Legs' };
/** The day the 5-day plan started: history before it doesn't decide where the cycle is. */
export const PLAN_START = '2026-12-14';

/**
 * Which session each logged lift belongs to: every exercise in the plan, plus lifts from
 * earlier plans (bench, dips, split squat, push press, chest press, …) so old history still maps.
 */
const LEGACY: Record<string, Sess> = {
  bench: 'push', dips: 'push', pushpress: 'push', chestpress: 'push', fly: 'push', sa_pushdown: 'push',
  explosive_pullup: 'pull', facepull: 'pull', shrug: 'pull', bss: 'legs',
};
export const LIFT_SESSION: Record<string, Sess> = {
  ...LEGACY,
  ...Object.fromEntries(SESSIONS.flatMap(s => s.exercises.map(e => [e.id, s.id] as [string, Sess]))),
};

/** Sessions that share a big muscle, so never go on back-to-back days. Side delts, calves and abs don't count. */
export const CLASH: Record<Sess, Sess[]> = {
  upper: ['push', 'pull'], push: ['upper'], pull: ['upper'], lower: ['legs'], legs: ['lower'],
};
const LEG_SESSIONS: Sess[] = ['lower', 'legs'];

/** The default week, by getDay() (0 = Sunday). */
export const DEFAULT_WEEK: Partial<Record<number, Sess>> = { 1: 'upper', 2: 'lower', 3: 'push', 4: 'pull', 5: 'legs' };
/** Kickboxing days (getDay numbers), set by the owner — group plus 1-to-1. Default: Tuesday. Empty = on a break. Synced. */
export const DOW_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function kickboxingDays(): number[] {
  try { const v = JSON.parse(localStorage.getItem('gymforge_kickboxing_days') || 'null'); if (Array.isArray(v) && v.every(n => Number.isInteger(n) && n >= 0 && n < 7)) return v; } catch { /* ignore */ }
  return [2];
}
export const setKickboxingDays = (days: number[]) => { try { localStorage.setItem('gymforge_kickboxing_days', JSON.stringify([...new Set(days)].sort())); } catch { /* quota */ } };
export const isKickboxingDay = (d = new Date()) => kickboxingDays().includes(d.getDay());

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

/** left = sessions still to do this round (5 = a fresh round: the last one was just finished). */
export interface Next { sess: Sess; doneToday?: Sess; why: string; rest?: boolean; extra?: boolean; left: number }

const addDays = (day: string, n: number) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return localDay(d); };

/**
 * The session to do next (after today's, if one is already logged today).
 * Round: the sessions done since the last time all five were done — the next one is the first in cycle
 * order (from the start of the round) that isn't done yet, doesn't clash with the day before, and isn't
 * a leg session on or the day before kickboxing. None passes → rest (sess = the one that's next).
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
  // The round: sessions done since all five were last done. Its order starts after the session that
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
  const kbBlocked = (s: Sess) => LEG_SESSIONS.includes(s) && (kb.includes(tDow) || kb.includes((tDow + 1) % 7));
  const blocked = (s: Sess): string | null => {
    if (LEG_SESSIONS.includes(s) && kb.includes(tDow)) return `${SESSION_NAME[s]} isn't on a kickboxing day`;
    if (LEG_SESSIONS.includes(s) && kb.includes((tDow + 1) % 7)) return `${SESSION_NAME[s]} isn't the day before kickboxing`;
    if (prev && CLASH[s].includes(prev)) return `${SESSION_NAME[s]} would hit muscles ${SESSION_NAME[prev]} trained the day before`;
    return null;
  };
  const skipped: string[] = [];
  for (const s of order) {
    const why = blocked(s);
    if (!why) return { sess: s, doneToday, left: order.length, why: skipped.length ? `${label} ${skipped[0]}, so ${SESSION_NAME[s]} goes first — then back to ${SESSION_NAME[order[0]]}.` : label };
    skipped.push(why);
  }
  const first = order[0] ?? CYCLE[0];
  // Only leg sessions left and kickboxing is what blocks them: an extra upper session beats a wasted day
  // (upper body is the priority). The leg sessions stay first in line for the next day they fit.
  if (order.length && order.every(kbBlocked)) {
    const lastAt = last ? CYCLE.indexOf(last) + 1 : 0;
    const extra = [...CYCLE.slice(lastAt), ...CYCLE.slice(0, lastAt)].find(s => !LEG_SESSIONS.includes(s) && !blocked(s));
    if (extra) return { sess: extra, doneToday, extra: true, left: order.length, why: `${label} ${skipped[0]}, so an extra ${SESSION_NAME[extra]} — ${SESSION_NAME[first]} comes on the first day kickboxing allows.` };
  }
  return { sess: first, doneToday, rest: true, left: order.length, why: `${label} ${skipped[0] ?? ''}${skipped.length > 1 ? ' and nothing else left this round fits' : ''} — ${doneToday ? 'tomorrow is' : 'today is'} a rest day, then ${SESSION_NAME[first]}.` };
}
