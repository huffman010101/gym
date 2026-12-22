import { useState } from 'react';
import { LIFT_SESSION, SESSION_SHORT, SESSION_NAME, nextSession } from '../lib/cycle';
import { ALL_EXERCISES, liftOf } from '../data/gymPlan';
import { ChevronDown, TrendingUp, AlertTriangle, Trash2, Plus, ArrowUp, ArrowDown, Minus } from 'lucide-react';

/*
 * Gym → Track: log every working set of each main lift (weight × reps per
 * set) and get a plain verdict for next session — add weight, same weight and
 * beat a rep, or drop it. Double progression: EVERY set hits the top of the rep
 * range → add the smallest jump; otherwise +1 rep on the lowest set. Flags a lift
 * as stalled when its estimated 1RM has not beaten its previous best in 3
 * sessions across 2+ weeks. Stored in gymforge_lifts, so it syncs.
 *
 * Each entry keeps kg/reps as its best set (for e1RM, history and older
 * entries without `sets`) plus the optional full `sets` list.
 *
 * The list of lifts comes from the plan (gymPlan.ts, `track: true`). Rep ranges can change
 * (the heavy lifts moved to 3-5s on 2026-11-30; the dumbbell presses to 6-8 on 2026-12-05, then 4-6 on 2026-12-20).
 * A lift whose range changed carries `since`; sets logged before it (or on that
 * day but >2 reps over the new top) are "old range": they stay
 * in the history but do not count toward best/stall/gain, so a switch to
 * heavier, lower-rep sets never reads as getting weaker.
 */

const K = 'gymforge_lifts';
type Set = { kg: number; reps: number };
type Entry = { d: string; kg: number; reps: number; sets?: Set[] };
type Log = Record<string, Entry[]>;
interface Lift { id: string; name: string; lo: number; hi: number; readonly step: number; unit: string; bw?: boolean; goal?: [number, number]; since?: string; moved?: boolean; sets?: number; heavy?: boolean }

/** "Hemsworth standards" — rough targets for the size lifts. The heavy lifts' targets are STRENGTH_TARGETS (StrengthTargets card). */
const GOALS: Record<string, [number, number]> = { chestpress: [120, 8], row: [40, 8] };

/** The tracked lifts, straight from the plan (gymPlan.ts `track: true`), in session order. */
export const LIFTS: Lift[] = ALL_EXERCISES.filter(e => e.track && e.log === 'kg').map(e => Object.assign(liftOf(e), { goal: GOALS[e.id] })); // assign, not spread: `step` is a getter

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const daysBetween = (a: string, b: string) => Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000);
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, ''));
const heavy = (l: Lift) => !!l.heavy;
/** Sets the plan prescribes: 4 on the heavy lifts, otherwise 3 unless the lift says. */
const planSets = (l: Lift) => l.sets ?? (heavy(l) ? 4 : 3);
const blankRows = (l: Lift) => Array.from({ length: planSets(l) }, () => ({ kg: '', reps: '' }));

/** Latest bodyweight from quick weigh-ins, Physique, or the quiz — for dips and pull-ups. */
export function latestBodyweight(): number | null {
  try {
    const w = JSON.parse(localStorage.getItem('gymforge_weighins') || '[]') as { d: string; kg: number }[];
    if (w.length) return [...w].sort((a, b) => b.d.localeCompare(a.d))[0].kg;
  } catch { /* ignore */ }
  try {
    const m = JSON.parse(localStorage.getItem('gymforge_body_metrics') || '[]') as { date: string; weight: number }[];
    const ok = m.filter(x => x.weight > 0).sort((a, b) => b.date.localeCompare(a.date));
    if (ok.length) return ok[0].weight;
  } catch { /* ignore */ }
  try {
    const q = JSON.parse(localStorage.getItem('gymforge_quiz') || '{}') as { unit?: string; weightKg?: string; weightLbs?: string };
    const kg = q.unit === 'metric' ? +(q.weightKg ?? 0) : +(q.weightLbs ?? 0) / 2.205;
    if (kg > 0) return Math.round(kg);
  } catch { /* ignore */ }
  return null;
}

function e1rm(l: Lift, e: Set, bw: number) {
  const load = l.bw ? bw + e.kg : e.kg;
  return load * (1 + e.reps / 30);
}

const setsOf = (e: Entry): Set[] => (e.sets && e.sets.length ? e.sets : [{ kg: e.kg, reps: e.reps }]);

/** A set from before this lift's rep range changed, or far above the current range. */
export const oldRange = (l: Lift, e: Entry) =>
  !!l.since && (e.d < l.since || (e.d === l.since && e.reps > l.hi + 2));

/** perSet: the reps to aim for on each set at the same weight (last time's reps with the lowest set +1). */
export type Advice = { kg: number; reps: number; dir: 'up' | 'same' | 'down'; msg: string; perSet?: number[] };

/**
 * The weight a session was really done at: the heaviest one used for at least half the planned sets, else the one
 * with the most sets (ties: heavier). One heavy test set, or a last set dropped lighter, must not decide next time.
 */
export function workingWeight(sets: Set[], planned: number): number {
  const count = new Map<number, number>();
  for (const s of sets) count.set(s.kg, (count.get(s.kg) ?? 0) + 1);
  const by = [...count].sort((a, b) => b[0] - a[0]);
  return (by.find(([, c]) => c >= Math.ceil(planned / 2)) ?? by.reduce((b, x) => (x[1] > b[1] ? x : b)))[0];
}

/** About 10% lighter, in whole steps, never below one real weight (pull-ups can go down to bodyweight). */
const lighter = (l: Lift, W: number) => {
  const kg = W - Math.ceil((W * 0.1) / l.step - 1e-9) * l.step;
  return l.bw ? Math.max(0, kg) : kg > 0 ? kg : W;
};

/** Three weeks off: repeat the weight. Six: come back about 10% lighter. */
const LAYOFF = 21, LONG_LAYOFF = 42;

/**
 * What to do next session, from the last session's working sets (the sets at its working weight).
 * hist must be sorted newest first. The rule (owner, 2026-12-20; docs/training-reference.md §7): add weight only
 * when EVERY set hits the top of the range; otherwise keep the weight and add one rep to the lowest set.
 */
export function advise(l: Lift, hist: Entry[], bw: number, now = today()): Advice | null {
  const last = hist[0];
  if (!last) return null;
  const W = workingWeight(setsOf(last), planSets(l));
  const top = Math.max(...setsOf(last).map(s => s.kg));
  const a = adviseAt(l, hist, bw, W, now);
  return top > W ? { ...a, msg: `${a.msg} (Worked out from your ${fmt(W)}kg sets, not the one at ${fmt(top)}kg.)` } : a;
}

function adviseAt(l: Lift, hist: Entry[], bw: number, W: number, now: string): Advice {
  const last = hist[0];
  const all = setsOf(last);
  const work = all.filter(s => s.kg === W);
  const first = work[0].reps;
  // The exercise moved later in its session: old numbers were set fresh, so hold the weight and let the reps settle.
  if (l.moved && oldRange(l, last)) return { kg: W, reps: l.lo, dir: 'same', msg: `This now comes later in the session, so expect fewer reps than before. Start at ${fmt(W)}kg for ${l.lo}+ reps; if the first set is under ${l.lo}, take one step off.` };
  const off = daysBetween(last.d, now);
  if (off >= LAYOFF && !oldRange(l, last)) {
    const kg = off >= LONG_LAYOFF || first < l.lo ? lighter(l, W) : W;
    return { kg, reps: l.lo, dir: kg < W ? 'down' : 'same', msg: `${Math.floor(off / 7)} weeks since you last did this, so ease back in: ${fmt(kg)}kg for ${l.lo}+ reps a set, nothing to failure. The normal rule picks up from there next time.` };
  }
  const minR = Math.min(...work.map(s => s.reps));
  const weakest = work.findIndex(s => s.reps === minR) + 1;
  const n = work.length;
  const w = `${fmt(W)}kg`;
  // Every planned set was logged (old single-best-set entries can't show the others, so they pass on the one set).
  const fullLog = !!last.sets?.length;
  const planned = l.sets ?? n;
  const allSets = !fullLog || n >= planned;
  // Next time at the same weight: last time's reps, the lowest set +1 (missing sets copy the last one).
  const perSet = (aim: number) => Array.from({ length: Math.max(n, planned) }, (_, i) => (i === weakest - 1 ? aim : work[Math.min(i, n - 1)].reps));

  if (minR >= l.hi && allSets) {
    // Every set at the top (or an old, higher-rep entry) → the weight the weakest set's estimated max supports for the
    // top of the range, rounded down and given for the BOTTOM of the range so it ends with reps in reserve. Never below +1 step.
    const weak = { kg: W, reps: minR };
    // Counted in steps up from W, so a stack with odd numbers (7, 12, 17…) stays on weights that exist.
    const room = e1rm(l, weak, bw) / (1 + l.hi / 30) - (l.bw ? bw : 0) - W;
    const kg = W + Math.max(1, Math.floor(room / l.step + 1e-9)) * l.step;
    // Does the next weight fit? On light dumbbells and stacks one step can be 15-25%, which would land far under the
    // range and need dropping again. If the weakest set would not give the bottom of the range at the new weight,
    // keep the weight and push the lowest set past the top until it does ("rep out, then jump").
    const adj = l.bw ? bw : 0;
    // Conservative on purpose (logged reps, no reserve added): assuming a spare rep made jumps fire early, land under
    // the range and bounce back down.
    const predicted = 30 * (e1rm(l, weak, bw) / (kg + adj) - 1);
    if (!oldRange(l, last) && predicted < l.lo) {
      const need = Math.ceil(30 * (((kg + adj) * (1 + l.lo / 30)) / (W + adj) - 1));
      const next = minR + 1;
      return { kg: W, reps: next, dir: 'same', perSet: perSet(next), msg: `Every set hit ${l.hi}+, but the next weight (${fmt(kg)}kg) is a big jump from ${w}, so not yet: keep ${w} and push the lowest set past the range — aim for ${next}. Once every set reaches ${need}, the jump will land you in the ${l.lo}-${l.hi} range. (Does your gym have smaller jumps? Set it under ⓘ in the workout.)` };
    }
    const msg = oldRange(l, last)
      ? `New ${l.lo}-${l.hi} rep range. Start at ${fmt(kg)}kg for ${l.lo}+ reps a set and build to ${l.hi}.`
      : `Add weight. ${n > 1 ? `Every set hit ${l.hi}+` : `You hit ${first}`} — go ${fmt(kg)}kg next session and aim for ${l.lo}+ reps a set.`;
    return { kg, reps: l.lo, dir: 'up', msg };
  }
  if (minR >= l.hi) {
    return { kg: W, reps: l.hi, dir: 'same', perSet: perSet(l.hi), msg: `Every set you did hit ${l.hi}+, but that was ${n} of ${planned}. Stay at ${w} and do all ${planned} sets at ${l.hi}+ before adding weight.` };
  }
  const aim = minR + 1;
  if (first < l.lo) {
    // Under the range. A weight jump often lands here (2.5kg can be 15-20% on a light dumbbell), so the rule is:
    // keep the weight and add a rep each session. Drop 10% only when a SECOND under-range session at this weight
    // added no rep anywhere (total reps at the weight) — otherwise the app would add weight and then take it away again.
    const prev = hist[1];
    // Nowhere near the range on the FIRST set, at a weight never held in range → the weight is simply too heavy. Go
    // straight to one that fits instead of adding a rep a week for a month.
    const held = hist.slice(1).some(e => setsOf(e).some(s => s.kg >= W && s.reps >= l.lo));
    if (first < l.lo * 0.75 && !held) {
      const room = e1rm(l, work[0], bw) / (1 + (l.lo + 1) / 30) - (l.bw ? bw : 0) - W;
      const fit = W + Math.min(-1, Math.floor(room / l.step + 1e-9)) * l.step;
      const kg = l.bw ? Math.max(0, fit) : fit > 0 ? fit : W;
      if (kg < W) return { kg, reps: l.lo, dir: 'down', msg: `${w} is too heavy for ${l.lo}-${l.hi} reps (you got ${first} on set 1). ${fmt(kg)}kg should land you in the range — build up from there.` };
    }
    const prevSame = prev ? setsOf(prev).filter(s => s.kg === W) : [];
    const sumOf = (xs: Set[]) => xs.slice(0, n).reduce((a, x) => a + x.reps, 0);
    if (prevSame.length && prevSame[0].reps < l.lo && sumOf(work) <= sumOf(prevSame)) {
      const kg = lighter(l, W);
      if (kg === W) return { kg: W, reps: l.lo, dir: 'same', msg: `Two sessions under ${l.lo} reps and there is no lighter weight to drop to. Rest a full minute longer between sets${l.bw ? ', use a band for the last reps,' : ''} and build to ${l.lo}+ — check sleep and food first.` };
      return { kg, reps: l.lo, dir: 'down', msg: `Two sessions under ${l.lo} reps at ${w} with no rep added. Drop to ${fmt(kg)}kg and build back up — and check sleep and food first, they are usually why.` };
    }
    const justUp = !!prev && workingWeight(setsOf(prev), planSets(l)) < W;
    const msg = justUp
      ? `New weight — build into it. Same ${w}, one more rep on your lowest set (set ${weakest}: aim for ${aim}), and keep adding until every set reaches ${l.hi}. It only drops if a session adds no reps.`
      : `Under ${l.lo} at ${w} — same weight, one more rep on your lowest set (set ${weakest}: aim for ${aim}). If next time adds no rep, the app drops it 10%.`;
    return { kg: W, reps: aim, dir: 'same', perSet: perSet(aim), msg };
  }
  // In range → same weight, one more rep on the lowest set.
  const prev = hist.slice(1).find(e => setsOf(e).some(s => s.kg === W));
  let vs = '';
  if (prev) {
    const tot = (e: Entry) => setsOf(e).filter(s => s.kg === W).reduce((a, s) => a + s.reps, 0);
    const d = work.reduce((a, s) => a + s.reps, 0) - tot(prev);
    vs = d > 0 ? ` That was +${d} rep${d > 1 ? 's' : ''} on last time at this weight — it is working.` : d < 0 ? ` ${-d} rep${d < -1 ? 's' : ''} down on last time at this weight — sleep, food, or rest longer between sets.` : ' Same reps as last time — beat it by one.';
  }
  return { kg: W, reps: aim, dir: 'same', perSet: perSet(aim), msg: `Same ${w}, one more rep on your lowest set (set ${weakest}: aim for ${aim}).${vs} Weight goes up once every set hits ${l.hi}.` };
}

/** Stalled = 3+ sessions over 14+ days without beating the previous best e1RM. */
export function liftStatus(l: Lift, all: Entry[], bw: number): 'new' | 'moving' | 'holding' | 'stalled' {
  const hist = all.filter(e => !oldRange(l, e));
  if (hist.length < 4) return 'new';
  const sorted = [...hist].sort((a, b) => a.d.localeCompare(b.d));
  const recent = sorted.slice(-3);
  const before = sorted.slice(0, -3);
  const bestBefore = Math.max(...before.map(e => e1rm(l, e, bw)));
  const bestRecent = Math.max(...recent.map(e => e1rm(l, e, bw)));
  if (bestRecent > bestBefore + 0.01) return 'moving';
  return daysBetween(recent[0].d, recent[recent.length - 1].d) >= 14 ? 'stalled' : 'holding';
}

const DirIcon = ({ dir }: { dir: Advice['dir'] }) =>
  dir === 'up' ? <ArrowUp size={13} className="text-emerald-300 flex-shrink-0 mt-0.5" /> : dir === 'down' ? <ArrowDown size={13} className="text-amber-300 flex-shrink-0 mt-0.5" /> : <Minus size={13} className="text-orange-300 flex-shrink-0 mt-0.5" />;
const dirText = (dir: Advice['dir']) => (dir === 'up' ? 'text-emerald-300 font-semibold' : dir === 'down' ? 'text-amber-300 font-semibold' : 'text-orange-200');
/** The range to land in; the top stretches while he is repping out before a jump that is too big to make yet. */
const repRange = (l: Lift, a: Advice) => `${l.lo}-${Math.max(l.hi, a.reps, ...(a.perSet ?? []))}`;
const arrow = (dir: Advice['dir']) => (dir === 'up' ? ' ↑' : dir === 'down' ? ' ↓' : '');

function Row({ l, hist, bw, onAdd, onDel }: { l: Lift; hist: Entry[]; bw: number; onAdd: (e: Entry) => void; onDel: (i: number) => void }) {
  const [open, setOpen] = useState(false);
  const sorted = [...hist].sort((a, b) => b.d.localeCompare(a.d));
  const last = sorted[0];
  const a = advise(l, sorted, bw);
  const status = liftStatus(l, hist, bw);
  const [rows, setRows] = useState<{ kg: string; reps: string }[]>(() => blankRows(l));
  // Best, gain and goal compare only sets in the current range (see oldRange).
  const cur = sorted.filter(e => !oldRange(l, e));
  const first = cur[cur.length - 1];
  const goalPct = last && l.goal ? Math.min(100, Math.round((e1rm(l, last, bw) / e1rm(l, { kg: l.goal[0], reps: l.goal[1] }, bw)) * 100)) : 0;
  const gain = cur[0] && first && cur[0] !== first ? Math.round((e1rm(l, cur[0], bw) - e1rm(l, first, bw)) * 10) / 10 : 0;
  // A new best = the latest session beats every earlier one. Worth banking in the evidence log.
  const newBest = cur.length > 1 && cur[0] === last && e1rm(l, last, bw) > Math.max(...cur.slice(1).map(e => e1rm(l, e, bw))) + 0.01;

  const setRow = (i: number, k: 'kg' | 'reps', v: string) => setRows(r => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const submit = () => {
    const fallbackKg = a?.kg ?? last?.kg;
    const sets: Set[] = [];
    let prevKg: number | undefined;
    for (const r of rows) {
      const reps = parseInt(r.reps, 10);
      if (isNaN(reps)) continue;
      const kg = r.kg.trim() === '' ? (prevKg ?? fallbackKg) : parseFloat(r.kg);
      if (kg === undefined || isNaN(kg) || kg < 0 || reps < 1 || reps > 50) return;
      sets.push({ kg, reps });
      prevKg = kg;
    }
    if (!sets.length) return;
    const best = sets.reduce((b, s) => (e1rm(l, s, bw) > e1rm(l, b, bw) ? s : b));
    onAdd({ d: today(), kg: best.kg, reps: best.reps, sets });
    setRows(blankRows(l));
  };
  const input = 'w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-2 text-sm text-gray-100 outline-none focus:border-orange-400/50';

  return (
    <div className={`rounded-xl border ${status === 'stalled' ? 'border-amber-400/35 bg-amber-500/[0.04]' : 'border-white/8 bg-black/25'}`} data-lift={l.id}>
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center gap-3 px-3 py-2.5 text-left">
        <span className="text-[10px] font-black text-orange-400 w-9 flex-shrink-0">{SESSION_SHORT[LIFT_SESSION[l.id]]}</span>
        <span className="flex-1 min-w-0">
          <span className="block text-[13px] font-semibold text-gray-100 truncate">{l.name}{heavy(l) && <span className="ml-1.5 text-[9px] font-black uppercase tracking-wider text-red-300/80">Heavy</span>}</span>
          <span className="block text-[11px] text-gray-500">
            {last ? <>Last {setsOf(last).map(s => `${fmt(s.kg)}×${s.reps}`).join(', ')}{newBest && <span className="text-emerald-300 font-semibold"> · ★ new best</span>}</> : <>{l.lo}-{l.hi} reps · not logged yet</>}
            {a && <> · <span className={dirText(a.dir)}>Next {fmt(a.kg)}kg × {repRange(l, a)}{arrow(a.dir)}</span></>}
          </span>
        </span>
        {status === 'stalled' && <AlertTriangle size={14} className="text-amber-300 flex-shrink-0" aria-label="Stalled" />}
        {status === 'moving' && <TrendingUp size={14} className="text-emerald-300 flex-shrink-0" aria-label="Moving" />}
        <ChevronDown size={14} className={`text-gray-500 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-3 pb-3 space-y-2.5">
          {a && (
            <div className={`flex gap-2 rounded-lg px-2.5 py-2 text-xs leading-relaxed ${a.dir === 'up' ? 'bg-emerald-500/10 text-emerald-100' : a.dir === 'down' ? 'bg-amber-500/10 text-amber-100' : 'bg-orange-500/10 text-orange-100'}`} data-testid="advice">
              <DirIcon dir={a.dir} /><span><span className="font-bold">Next session: </span>{a.msg}</span>
            </div>
          )}
          <p className="text-[11px] text-gray-500 leading-relaxed">
            {l.lo}-{l.hi} reps · {l.unit}.{' '}
            {heavy(l)
              ? 'Heavy lift: stop each set with 1-2 reps left — failure on a heavy press, pull-up or trap bar is where people get hurt. 3 min rest.'
              : `Size lift: the plan's ${planSets(l)} sets — lower slowly, squeeze at the top, last set to failure. Two sets total is half the plan.`}
          </p>
          {l.goal && (
            <div>
              <div className="flex justify-between text-[11px]"><span className="text-gray-400">Hemsworth standard: <span className="text-orange-200 font-semibold">{fmt(l.goal[0])} × {l.goal[1]}</span></span><span className="text-gray-500">{last ? `${goalPct}%` : '—'}</span></div>
              <div className="h-1.5 rounded-full bg-white/5 mt-1 overflow-hidden"><div className="h-full rounded-full bg-orange-400/80" style={{ width: `${goalPct}%` }} /></div>
            </div>
          )}
          <div className="space-y-1.5">
            {rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[2.6rem_1fr_1fr] gap-2 items-center">
                <span className="text-[11px] font-bold text-gray-500">Set {i + 1}</span>
                <input inputMode="decimal" value={r.kg} onChange={e => setRow(i, 'kg', e.target.value)}
                  placeholder={i > 0 && rows[0].kg ? rows[0].kg : a ? `${fmt(a.kg)} kg` : 'kg'} className={input} aria-label={`${l.name} set ${i + 1} weight`} />
                <input inputMode="numeric" value={r.reps} onChange={e => setRow(i, 'reps', e.target.value)} onKeyDown={e => e.key === 'Enter' && i === rows.length - 1 && submit()}
                  placeholder={a ? `${a.perSet?.[i] ?? a.reps} reps` : 'reps'} className={input} aria-label={`${l.name} set ${i + 1} reps`} />
              </div>
            ))}
            <div className="flex gap-2">
              {rows.length < 6 && <button onClick={() => setRows(r => [...r, { kg: '', reps: '' }])} className="flex-1 rounded-lg py-2 text-[11px] font-semibold border border-white/10 text-gray-400">+ Set</button>}
              {rows.length > 1 && <button onClick={() => setRows(r => r.slice(0, -1))} className="rounded-lg px-3 py-2 text-[11px] font-semibold border border-white/10 text-gray-500">− Set</button>}
              <button onClick={submit} className="flex-[2] rounded-lg py-2 text-xs font-hud font-bold uppercase tracking-wider border border-orange-300/40 text-orange-100 bg-orange-400/10 inline-flex items-center justify-center gap-1"><Plus size={12} /> Log session</button>
            </div>
            <p className="text-[10px] text-gray-600">Blank weight = same as the set above (or the target). Empty sets are skipped. Logging again today replaces today's entry.</p>
          </div>
          {status === 'stalled' && (
            <p className="text-xs text-amber-100/90 leading-relaxed border-l-2 border-amber-400/50 pl-2.5">
              No new best in 3 sessions over 2+ weeks. Work through these in order: check the bodyweight trend below and add 200 kcal a day if it is flat · sleep 8h+ the night before this session · still stuck after 2 more weeks? Drop 10% and build back up over 3 weeks, or swap to a close variation.
            </p>
          )}
          {sorted.length > 0 && (
            <div className="space-y-1">
              {gain !== 0 && <p className={`text-[11px] font-semibold ${gain > 0 ? 'text-emerald-300' : 'text-red-300'}`}>Estimated max {gain > 0 ? '+' : ''}{fmt(gain)}kg since {first.d.slice(5)}</p>}
              {sorted.slice(0, 6).map(e => (
                <div key={e.d + e.kg + e.reps} className="flex items-center justify-between text-xs text-gray-400">
                  <span>{e.d.slice(5)} · {setsOf(e).map(s => `${fmt(s.kg)}×${s.reps}`).join(', ')}{oldRange(l, e) && <span className="text-gray-600"> · old range</span>}</span>
                  <button onClick={() => onDel(hist.indexOf(e))} className="text-gray-600 hover:text-red-300 p-1" aria-label="Delete entry"><Trash2 size={12} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function LiftTracker() {
  const [log, setLog] = useState<Log>(() => { try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch { return {}; } });
  const bw = latestBodyweight() ?? 80;
  const persist = (next: Log) => { setLog(next); try { localStorage.setItem(K, JSON.stringify(next)); } catch { /* quota */ } };

  const add = (id: string, e: Entry) => {
    // One entry per lift per day — a re-log today replaces it.
    const hist = (log[id] ?? []).filter(x => x.d !== e.d);
    persist({ ...log, [id]: [...hist, e].slice(-60) });
  };
  const del = (id: string, i: number) => persist({ ...log, [id]: (log[id] ?? []).filter((_, j) => j !== i) });

  const statuses = LIFTS.map(l => liftStatus(l, log[l.id] ?? [], bw));
  const moving = statuses.filter(s => s === 'moving').length;
  const stalled = statuses.filter(s => s === 'stalled').length;
  const logged = LIFTS.filter(l => (log[l.id] ?? []).length > 0).length;
  const next = nextSession();
  const upNext = next.doneToday ?? next.sess;
  const todays = LIFTS.filter(l => LIFT_SESSION[l.id] === upNext);
  const sortedOf = (id: string) => [...(log[id] ?? [])].sort((a, b) => b.d.localeCompare(a.d));

  return (
    <div className="bg-[#111] border border-orange-500/30 rounded-2xl p-4 space-y-3" data-testid="lift-tracker">
      <div>
        <h3 className="font-black text-orange-300 flex items-center gap-2"><TrendingUp size={16} /> Lift tracker</h3>
        <p className="text-xs text-gray-500 mt-0.5">Log every working set — weight and reps — and it tells you exactly what to do next session: add weight, beat a rep, or drop back. It flags any lift that stops moving.</p>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[['Logged', `${logged}/${LIFTS.length}`, 'text-gray-200'], ['Moving', String(moving), 'text-emerald-300'], ['Stalled', String(stalled), stalled ? 'text-amber-300' : 'text-gray-500']].map(([k, v, c]) => (
          <div key={k} className="rounded-lg bg-black/30 py-2">
            <p className={`font-hud text-lg font-bold ${c}`}>{v}</p>
            <p className="text-[10px] uppercase tracking-wider text-gray-500">{k}</p>
          </div>
        ))}
      </div>
      {todays.length > 0 && (
        <div className="rounded-xl border border-orange-400/30 bg-orange-500/[0.06] px-3 py-2.5" data-testid="today-targets">
          <p className="text-[10px] font-black uppercase tracking-[0.15em] text-orange-300/90 mb-1">{next.doneToday ? 'Today' : 'Next session'} · {SESSION_NAME[upNext]}</p>
          {todays.map(l => {
            const a = advise(l, sortedOf(l.id), bw);
            return (
              <p key={l.id} className="text-xs text-gray-300 flex justify-between gap-3 py-0.5">
                <span>{l.name}</span>
                <span className={a ? dirText(a.dir) : 'text-gray-500'}>{a ? `${fmt(a.kg)}kg × ${repRange(l, a)}${arrow(a.dir)}` : `log it · ${l.lo}-${l.hi} reps`}</span>
              </p>
            );
          })}
        </div>
      )}
      <div className="space-y-1.5">
        {LIFTS.map(l => <Row key={l.id} l={l} hist={log[l.id] ?? []} bw={bw} onAdd={e => add(l.id, e)} onDel={i => del(l.id, i)} />)}
      </div>
      <p className="text-[11px] text-gray-600">How it decides: every set hits the top of the range (stopping 1-2 reps short) → add weight. Otherwise same weight, one more rep on your lowest set. Two sessions under the range at the same weight with no rep added → drop 10%. It goes by the weight you used for most of your sets, eases you back in after 3+ weeks off, and moves you to a lighter weight at once if set 1 is nowhere near the range. A lift needs 4 logged sessions before it can show as moving or stalled. The estimated max uses the Epley formula and includes your bodyweight on dips and pull-ups. Sets from before a rep-range change stay in the history but are not compared.</p>
    </div>
  );
}
