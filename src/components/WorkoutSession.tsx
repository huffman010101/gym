import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus, Minus, X, Timer, Trophy, ChevronDown, Play } from 'lucide-react';
import { sessionById, plannedReps, focusOf, warmupSets, feederSet, supersetOf, isExtra, stepOf, setStep, type Ex } from '../data/gymPlan';
import { roundScript, roundLabel, currentClass, strikesIn, STRIKE_TECH, type ClassRound } from '../data/homeClass';
import HomeClassCard, { RoundScript } from './HomeClassCard';
import Videos from './Video';
import { EX_VIDEOS } from '../data/videos';
import { sessName } from '../lib/cycle';
import { latestBodyweight } from './LiftTracker';
import { previousSets, guide, mmss, priorBest, epley, nextSet, looksWrong, num, setsText, targetText, weightChange, type ActiveWorkout, type DoneSet, type Guide } from '../lib/workouts';

/*
 * Gym → ★ Plan → Start workout. One table per exercise — SET · PREVIOUS · KG · REPS · ✓ —
 * pre-filled with last time and the tracker's target. Ticking a set starts the rest timer
 * (3 min on heavy lifts). Everything is saved as you go (gymforge_workout_active), so
 * leaving the page or refreshing loses nothing. Finish → Programs saves it via finishWorkout().
 */

const fmt = (n?: number) => (n === undefined ? '' : Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));
const unitOf = (e: Ex) => (e.unit === 'm' ? 'm' : e.unit === 's' ? 's' : '');
const prevText = (e: Ex, s?: DoneSet) => !s ? '—' : e.log === 'kg' ? `${fmt(s.kg)} × ${fmt(s.reps)}${unitOf(e)}` : e.log === 'reps' ? `${fmt(s.reps)}${unitOf(e)}` : '✓';
/** Epley bests only mean something on double-progression lifts counted in reps (not throws, holds or carries). */
const countsForBest = (e: Ex) => e.log === 'kg' && e.progression === 'double' && e.unit !== 'm';
/** The jumps gyms really have; the plan's own step is the default. */
const STEP_CHOICES = [1, 1.25, 2, 2.5, 5, 7.5, 10];
const lowerReps = (e: Ex) => { const m = plannedReps(e).match(/^\d+/); return m ? m[0] : ''; };

/*
 * Rest-end signal. iPhone Safari has no navigator.vibrate, so a short two-tone beep plays as well. Browsers only
 * allow sound after a tap, so the AudioContext is created/resumed on every set tick (a tap) and reused at rest end.
 * On iPhone the ring/silent switch still mutes it — the big green "Go" bar is the fallback.
 */
let audio: AudioContext | null = null;
function unlockAudio() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    audio ??= new AC();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch { /* no audio */ }
}
function beep(single = false) {
  try {
    if (!audio || audio.state !== 'running') return;
    const t = audio.currentTime;
    (single ? [[0, 660]] : [[0, 880], [0.22, 1175]]).forEach(([d, f]) => {
      const o = audio!.createOscillator(); const g = audio!.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.3, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.18);
      o.connect(g); g.connect(audio!.destination);
      o.start(t + d); o.stop(t + d + 0.2);
    });
  } catch { /* no audio */ }
}
const buzz = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* not supported */ } };

/** The rest timer — and, for bag work, the round timer: one beep at 10 seconds left, the bell at the end. */
function Rest({ w, update, onRoundEnd, roundName, script }: { w: ActiveWorkout; update: (w: ActiveWorkout) => void; onRoundEnd: () => void; roundName?: string; script?: ClassRound | null }) {
  const left = w.restEnd ? Math.ceil((w.restEnd - Date.now()) / 1000) : -999;
  const buzzed = useRef<number | undefined>(undefined);
  const warned = useRef<number | undefined>(undefined);
  const work = w.phase === 'work';
  useEffect(() => {
    if (work && w.restEnd) {
      if (left === 10 && warned.current !== w.restEnd) { warned.current = w.restEnd; buzz(80); beep(true); }
      if (left <= 0 && buzzed.current !== w.restEnd) {
        buzzed.current = w.restEnd;
        if (left > -4) { buzz([300, 100, 300]); beep(); }
        onRoundEnd(); // ticks the round and starts its rest, even if the round ended while the app was hidden
      }
      return;
    }
    // Only when it actually runs out on screen — not when an old, long-finished rest is reloaded.
    if (w.restEnd && left <= 0 && left > -4 && buzzed.current !== w.restEnd) {
      buzzed.current = w.restEnd;
      buzz([200, 100, 200]);
      beep();
    }
  }, [left, w.restEnd]);
  if (!w.restEnd || left < -4 || (work && left <= 0)) return null;
  if (work) {
    const pct = w.restFor ? Math.max(0, Math.min(100, (left / w.restFor) * 100)) : 0;
    return (
      <div className="timer-dock fixed left-0 right-0 z-50 px-3 pointer-events-none" data-testid="round-timer">
        <div className="max-w-2xl mx-auto pointer-events-auto rounded-2xl border shadow-2xl overflow-hidden bg-red-950/95 border-red-400/50 backdrop-blur">
          <div className="h-1 bg-white/5"><div className="h-full bg-red-400 motion-safe:transition-all motion-safe:duration-1000 ease-linear" style={{ width: `${pct}%` }} /></div>
          <div className="flex items-center gap-2 px-3 py-2">
            <Timer size={16} className="text-red-300" />
            <span className="flex-1 min-w-0">
              <span className="block text-[10px] font-black uppercase tracking-wider text-red-200/80 truncate">{roundName} · round {(w.workSet ?? 0) + 1}</span>
              <span className={`font-hud text-xl font-bold tabular-nums ${left <= 10 ? 'text-amber-200' : 'text-white'}`}>{mmss(left)}</span>
            </span>
            <button onClick={onRoundEnd} className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs font-bold text-gray-100">End round</button>
          </div>
          {script && (
            <div className="px-3 pb-2.5 -mt-0.5" data-testid="timer-script">
              <p className="text-[11px] font-bold text-red-100">{script.title}</p>
              <p className="text-[13px] font-semibold text-white leading-snug">{script.combos.join('  ·  ')}</p>
              <p className="text-[11px] text-red-100/80 leading-snug mt-0.5">{script.cue}</p>
              {strikesIn(script).map(k => <p key={k} className="text-[10.5px] text-red-50/75 leading-snug"><span className="font-bold text-red-50">{STRIKE_TECH[k].name.replace(/ \(.*\)$/, '')}:</span> {STRIKE_TECH[k].key}</p>)}
            </div>
          )}
        </div>
      </div>
    );
  }
  const done = left <= 0;
  const pct = w.restFor ? Math.max(0, Math.min(100, (left / w.restFor) * 100)) : 0;
  const shift = (s: number) => update({ ...w, restEnd: (w.restEnd ?? Date.now()) + s * 1000, restFor: Math.max(1, (w.restFor ?? 0) + s) });
  return (
    <div className="timer-dock fixed left-0 right-0 z-50 px-3 pointer-events-none" data-testid="rest-timer">
      <div className={`max-w-2xl mx-auto pointer-events-auto rounded-2xl border shadow-2xl overflow-hidden ${done ? 'bg-emerald-950/95 border-emerald-400/50' : 'bg-[#121417]/95 border-orange-400/40'} backdrop-blur`}>
        <div className="h-1 bg-white/5"><div className="h-full bg-orange-400 motion-safe:transition-all motion-safe:duration-1000 ease-linear" style={{ width: `${pct}%` }} /></div>
        <div className="flex items-center gap-2 px-3 py-2">
          <Timer size={16} className={done ? 'text-emerald-300' : 'text-orange-300'} />
          <span className={`font-hud text-xl font-bold tabular-nums flex-1 ${done ? 'text-emerald-200' : 'text-white'}`}>{done ? 'Go — next set' : mmss(left)}</span>
          {!done && <>
            <button onClick={() => shift(-15)} className="px-2.5 py-1.5 rounded-lg border border-white/10 text-xs text-gray-300">−15</button>
            <button onClick={() => shift(15)} className="px-2.5 py-1.5 rounded-lg border border-white/10 text-xs text-gray-300">+15</button>
          </>}
          <button onClick={() => update({ ...w, restEnd: undefined, restFor: undefined })} className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs font-bold text-gray-100">{done ? 'OK' : 'Skip'}</button>
        </div>
      </div>
    </div>
  );
}

export default function WorkoutSession({ w, update, onFinish, onDiscard, onMinimise }: {
  w: ActiveWorkout; update: (w: ActiveWorkout) => void; onFinish: () => void; onDiscard: () => void; onMinimise: () => void;
}) {
  const session = sessionById(w.sess)!;
  const cls = w.cls ?? currentClass();
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(t); }, []);
  const [howOpen, setHowOpen] = useState<string | null>(null);
  const [missing, setMissing] = useState<string | null>(null);
  // A number that looks like a slip (400 for 40): asked about once, a second tap on ✓ accepts it.
  const [check, setCheck] = useState<{ at: string; msg: string } | null>(null);
  const [steps, setSteps] = useState(0); // bumped when a weight jump is changed, so targets are worked out again
  // Finished exercises fold to one line so the next one is on screen; tapping one reopens it.
  const [reopened, setReopened] = useState<string[]>([]);

  // Keep the screen awake while training, where the browser allows it.
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request('screen').then(l => { lock = l; }).catch(() => {});
    return () => { lock?.release().catch(() => {}); };
  }, []);

  // Last time's sets, and each exercise's target from its progression — worked out once per workout.
  const bw = latestBodyweight() ?? 80;
  const info = useMemo(() => {
    const out: Record<string, { prev: DoneSet[]; best: number; target?: Guide }> = {};
    for (const e of session.exercises) {
      const prev = previousSets(e.id);
      let target = guide(e, bw) ?? undefined;
      // Deload week: last time's working weight, the bottom of the range, 4+ reps left — never a progression step.
      if (w.deload && e.log === 'kg' && e.progression === 'double' && prev.some(p => p.kg !== undefined)) {
        const kg = Math.max(...prev.map(p => p.kg ?? 0));
        const reps = parseInt(lowerReps(e), 10) || undefined;
        target = { kg, reps, dir: 'keep', msg: `Deload: same ${fmt(kg)}kg as last time${reps ? `, ${reps}${unitOf(e)} a set` : ''}, at least 4 reps left in the tank. Half the sets. This session doesn't count toward next time's weights.` };
      } else if (w.deload && target) {
        target = { ...target, msg: `Deload week: half the sets, easy. ${target.msg}` };
      }
      out[e.id] = { prev, best: countsForBest(e) ? priorBest(e.id, e.bw ? bw : 0) : 0, target };
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w.sess, w.start, steps]);

  const exOf = (id: string) => session.exercises.find(e => e.id === id)!;
  /** A set that beats every earlier set of this exercise (estimated max; bodyweight counted on pull-ups). */
  const isBest = (e: Ex, kg: string, reps: string) => {
    const best = info[e.id]?.best ?? 0;
    const k = num(kg), r = parseInt(reps, 10);
    return !w.deload && countsForBest(e) && best > 0 && k !== null && r > 0 && epley(k + (e.bw ? bw : 0), r) > best + 0.01;
  };
  const fill = (e: Ex, i: number) => {
    const { prev, target } = info[e.id] ?? { prev: [] };
    const p = prev[i] ?? prev[prev.length - 1];
    // Today's own sets come first: a changed weight carries down, and a set that was far off moves the next one.
    const live = nextSet(e, target, w.ex.find(x => x.id === e.id)?.sets ?? [], i, bw, !w.deload);
    if (live) return { kg: fmt(live.kg), reps: String(live.reps ?? target?.perSet?.[i] ?? target?.reps ?? lowerReps(e)), note: live.note };
    return {
      note: undefined as string | undefined,
      kg: target?.kg !== undefined ? fmt(target.kg) : fmt(p?.kg),
      reps: target?.perSet?.[i] !== undefined ? String(target.perSet[i]) : target?.reps !== undefined ? String(target.reps) : p?.reps !== undefined ? fmt(p.reps) : lowerReps(e),
    };
  };

  const setEx = (exId: string, fn: (sets: ActiveWorkout['ex'][number]['sets']) => ActiveWorkout['ex'][number]['sets'], extra: Partial<ActiveWorkout> = {}) =>
    update({ ...w, ...extra, ex: w.ex.map(x => (x.id === exId ? { ...x, sets: fn(x.sets) } : x)) });

  const toggle = (exId: string, i: number) => {
    const e = exOf(exId);
    const cur = w.ex.find(x => x.id === exId)!.sets[i];
    unlockAudio();
    if (cur.done) { setEx(exId, s => s.map((x, j) => (j === i ? { ...x, done: false } : x))); return; }
    // Bag rounds: the tap starts the round timer; the round ticks itself when the bell goes.
    if (e.round) {
      if (w.phase === 'work' && w.workEx === exId && w.workSet === i) return;
      buzz(15);
      update({ ...w, restEnd: Date.now() + e.round * 1000, restFor: e.round, phase: 'work', workEx: exId, workSet: i });
      return;
    }
    const f = fill(e, i);
    const kg = cur.kg.trim() ? (num(cur.kg) === null ? '' : fmt(num(cur.kg)!)) : f.kg;
    const reps = cur.reps.trim() ? (parseInt(cur.reps, 10) > 0 ? String(parseInt(cur.reps, 10)) : '') : f.reps;
    const at = `${exId}:${i}`;
    const { prev, target } = info[exId] ?? { prev: [] };
    const odd = (cur.kg || cur.reps) && check?.at !== at ? looksWrong(e, kg, reps, target?.kg ?? prev[0]?.kg) : null;
    if (odd) { setCheck({ at, msg: odd }); return; }
    setCheck(null);
    if ((e.log === 'kg' && (kg === '' || reps === '')) || (e.log === 'reps' && reps === '')) { setMissing(`${exId}:${i}`); return; }
    setMissing(null);
    buzz(isBest(e, kg, reps) ? [30, 50, 30, 50, 60] : 15);
    // Each exercise's own rest runs after its set. In a superset, A1 usually has none (straight into A2).
    const rest = e.rest > 0 ? { restEnd: Date.now() + e.rest * 1000, restFor: e.rest } : {};
    setEx(exId, s => s.map((x, j) => (j === i ? { kg: e.log === 'kg' ? kg : '', reps: e.log === 'tick' ? '' : reps, done: true } : x)), rest);
  };

  /** The bell: tick the round that was running and start its rest. */
  const endRound = () => {
    if (w.phase !== 'work' || !w.workEx) return;
    const e = exOf(w.workEx), i = w.workSet ?? 0;
    const rest = e?.rest ? { restEnd: Date.now() + e.rest * 1000, restFor: e.rest } : { restEnd: undefined, restFor: undefined };
    update({ ...w, ...rest, phase: undefined, workEx: undefined, workSet: undefined,
      ex: w.ex.map(x => (x.id === w.workEx ? { ...x, sets: x.sets.map((y, j) => (j === i ? { kg: '', reps: '', done: true } : y)) } : x)) });
  };

  const elapsed = Math.floor((Date.now() - w.start) / 1000);
  const doneSets = w.ex.reduce((t, x) => t + x.sets.filter(s => s.done).length, 0);
  const totalSets = w.ex.reduce((t, x) => t + x.sets.length, 0);
  const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;
  const bests = w.ex.filter(x => { const e = exOf(x.id); return e && x.sets.some(s => s.done && isBest(e, s.kg, s.reps)); }).length;
  const input = 'w-full min-w-0 bg-black/40 border rounded-lg px-1.5 py-1.5 text-base text-center text-gray-100 outline-none focus:border-orange-400/60 tabular-nums';

  return (
    <div className="space-y-3 pb-28" data-testid="workout">
      <div className="sticky top-0 z-30 -mx-5 bg-[#06080b]/95 backdrop-blur border-b border-white/8">
        <div className="px-4 py-2.5 flex items-center gap-2" style={{ paddingTop: 'calc(0.625rem + env(safe-area-inset-top))' }}>
          <button onClick={onMinimise} aria-label="Hide workout" className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-gray-300"><ChevronDown size={24} /></button>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-[17px] text-white truncate">{sessName(w.sess)}</p>
            <p className="text-[11px] text-gray-500 tabular-nums">
              {mmss(elapsed)} · {doneSets}/{totalSets} sets
              {bests > 0 && <span className="ml-1.5 text-amber-300 font-semibold" data-testid="bests-count"><Trophy size={10} className="inline -mt-0.5" /> {bests} new best{bests > 1 ? 's' : ''}</span>}
            </p>
          </div>
          <button onClick={onFinish} className="rounded-xl px-4 py-2 text-sm font-black bg-emerald-500 text-black" data-testid="finish">Finish</button>
        </div>
        <div className="h-1 bg-white/5" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Sets done" data-testid="progress">
          <div className="h-full bg-gradient-to-r from-orange-500 to-emerald-400 motion-safe:transition-all motion-safe:duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <p className="text-[11px] text-gray-400 leading-relaxed px-1" data-testid="before-start">
        {w.sess === 'bag'
          ? 'Run it like a class, top to bottom. Wraps and gloves on before the shadow rounds. Tap a round\'s ▶ to start it — the round\'s combos show on the timer, one beep at 10 seconds left, the bell at the end, then the rest timer. Keep the screen on. This session does not move the gym cycle on.'
          : isExtra(w.sess)
          ? 'Slow and controlled — tick each set. This routine does not move the gym cycle on.'
          : 'Before you start: the Warm-up tick below, and the warm-up sets shown on the heavy lift. Not eaten for 3+ hours? A banana or a bagel with honey now.'}
      </p>
      {w.deload && (
        <p className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-[12px] text-sky-100 leading-relaxed" data-testid="deload-note">
          <span className="font-bold">Deload week.</span> Half the sets, last time's weights, every set stopped with 4+ reps left. No failure sets, no bests. The cycle moves on as normal, and next time's weights ignore this session.
        </p>
      )}
      {w.sess === 'bag' && <HomeClassCard cls={cls} locked />}
      {w.ex.map(x => {
        const e = exOf(x.id);
        if (!e) return null;
        const { prev, target } = info[e.id] ?? { prev: [] };
        const cols = e.log === 'kg' ? 'grid-cols-[1.6rem_1fr_4.2rem_3.6rem_2.4rem]' : e.log === 'reps' ? 'grid-cols-[1.6rem_1fr_3.6rem_2.4rem]' : 'grid-cols-[1.6rem_1fr_2.4rem]';
        const allDone = x.sets.every(s => s.done);
        if (allDone && !reopened.includes(x.id)) {
          const shown = x.sets.map(s => (e.log === 'kg' ? `${s.kg}×${s.reps}${unitOf(e)}` : e.log === 'reps' ? `${s.reps}${unitOf(e)}` : '')).filter(Boolean).join(' · ');
          const pr = x.sets.some(s => isBest(e, s.kg, s.reps));
          return (
            <button key={x.id} onClick={() => setReopened(r => [...r, x.id])} data-ex={x.id} data-collapsed="1"
              className="w-full bg-[#111] border border-emerald-500/30 rounded-2xl px-3 py-2.5 flex items-center gap-2.5 text-left">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-black flex items-center justify-center flex-shrink-0"><Check size={13} strokeWidth={3} /></span>
              <span className="flex-1 min-w-0">
                <span className="block text-[13px] font-bold text-gray-200 truncate">{e.name}</span>
                <span className="block text-[11px] text-gray-500 truncate tabular-nums">{shown || `${x.sets.length} done`}</span>
              </span>
              {pr && <span className="text-[10px] font-black uppercase tracking-wider text-amber-200 bg-amber-500/15 rounded px-1.5 py-0.5 inline-flex items-center gap-1"><Trophy size={10} /> best</span>}
              <ChevronDown size={15} className="text-gray-600 flex-shrink-0" />
            </button>
          );
        }
        const ss = supersetOf(session, e);
        const tUnit = unitOf(e) || (e.log === 'reps' ? ' reps' : '');
        return (
          <div key={x.id} className={`bg-[#111] border rounded-2xl overflow-hidden ${allDone ? 'border-emerald-500/30' : 'border-white/8'} ${ss ? 'border-l-2 border-l-orange-400/60' : ''}`} data-ex={x.id}>
            <div className="px-3 pt-3 pb-1.5">
              <div className="flex items-start gap-2">
                <p className="flex-1 min-w-0 font-bold text-[17px] leading-snug text-orange-300">
                  {ss && <span className="mr-1.5 text-[10px] font-black text-black bg-orange-400 rounded px-1 py-0.5 align-middle" data-testid="ss-tag">{ss.tag}</span>}
                  {e.name}
                </p>
                <button onClick={() => setHowOpen(howOpen === e.id ? null : e.id)} aria-label="How" aria-expanded={howOpen === e.id} className="text-gray-300 bg-white/[0.07] rounded-lg h-8 px-2.5 -mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold flex-shrink-0"><Play size={11} fill="currentColor" /> How</button>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {e.sets}{ss && !e.rest ? ` · then straight to ${ss.partner.name}` : e.rest ? ` · rest ${mmss(e.rest)}${ss ? `, then ${ss.partner.name}` : ''}` : ''}
              </p>
              {target && target.reps !== undefined && (() => {
                const t = targetText(e, target);
                const ch = weightChange(e, target, prev);
                const tone = target.dir === 'up' || target.dir === 'variant' ? 'text-emerald-300' : target.dir === 'down' ? 'text-amber-300' : 'text-orange-200';
                return (
                  <div className="mt-2 grid grid-cols-2 gap-2" data-testid="target-card">
                    <div className="rounded-xl bg-black/30 px-3 py-2 min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">Last time</p>
                      <p className="text-[13px] font-semibold text-gray-300 tabular-nums leading-snug mt-0.5">{prev.length ? (e.log === 'kg' ? setsText(prev, e) : prev.map(s => s.reps).join(' / ') + tUnit) : 'First time'}</p>
                    </div>
                    <div className={`rounded-xl px-3 py-2 min-w-0 border ${target.dir === 'up' ? 'bg-emerald-500/10 border-emerald-400/30' : target.dir === 'down' ? 'bg-amber-500/10 border-amber-400/30' : 'bg-orange-500/10 border-orange-400/25'}`}>
                      <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">Today{ch ? <span className={tone}> · {ch > 0 ? '+' : '−'}{fmt(Math.abs(ch))}kg {ch > 0 ? '↑' : '↓'}</span> : target.dir === 'variant' ? <span className={tone}> · harder variant</span> : null}</p>
                      <p className={`text-[15px] font-black tabular-nums leading-snug mt-0.5 ${tone}`} data-testid="target">{t.full}{e.log === 'reps' ? tUnit : ''}</p>
                      <p className="text-[11px] text-gray-400 tabular-nums">aim {t.aims}</p>
                    </div>
                  </div>
                );
              })()}
              {(() => {
                const f = focusOf(e);
                const tone = f?.label === 'Explode' || f?.label === 'Throw' ? 'bg-sky-500/15 text-sky-200' : f?.label === 'Heavy' ? 'bg-red-500/15 text-red-200' : f?.label === 'Prehab' ? 'bg-amber-500/15 text-amber-200' : 'bg-emerald-500/15 text-emerald-200';
                const feeder = feederSet(e, target?.kg ?? prev[0]?.kg);
                return (
                  <div className="mt-1.5 space-y-1" data-testid="ex-guide">
                    {e.heavy && (
                      <p className="text-[11px] leading-relaxed text-gray-300" data-testid="warmup-sets">
                        <span className="font-bold text-gray-100">Warm-up sets (not logged): </span>
                        {warmupSets(e, target?.kg ?? prev[0]?.kg)}
                      </p>
                    )}
                    {feeder && (
                      <p className="text-[11px] leading-relaxed text-gray-300" data-testid="feeder-set">
                        <span className="font-bold text-gray-100">Warm-up (not logged): </span>{feeder}
                      </p>
                    )}
                    {/* Same weight again: the Last time / Today boxes say it all, so the reason waits behind ⓘ. */}
                    {(target ? !(target.dir === 'keep' || target.msg.startsWith('Same ')) || !prev.length || w.deload || target.reps === undefined || howOpen === e.id : e.log === 'kg' && e.progression === 'double') && (
                      <p className="text-[11px] leading-relaxed text-gray-300" data-testid="this-time">
                        <span className="font-bold text-gray-100">This time: </span>
                        {target ? target.msg : e.unit === 'm'
                          ? `First time — pick the heaviest dumbbells you can carry ${plannedReps(e).split('-')[0]}m+ with a tall chest. From next time the app sets it.`
                          : `First time — pick a weight you can do for ${plannedReps(e).split('-')[0]} reps with 1-2 left in the tank. From next time the app sets it.`}
                      </p>
                    )}
                    {f && (
                      <p className="text-[11px] leading-relaxed text-gray-400">
                        {f.label && <span className={`mr-1.5 inline-block rounded px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${tone}`} data-testid="mode-tag">{f.label}</span>}
                        {f.cue ? <span className="text-gray-300">{f.cue}</span> : f.text}
                      </p>
                    )}
                  </div>
                );
              })()}
              {howOpen === e.id && (
                <div className="mt-1.5 bg-white/[0.03] rounded-lg px-2.5 py-2">
                  <div className="mb-2"><Videos set={EX_VIDEOS[e.id]} /></div>
                  <p className="text-xs text-gray-400 leading-relaxed">{e.how}</p>
                  {(() => { const f = focusOf(e); return f?.cue && f.text ? <p className="text-xs text-gray-400 leading-relaxed mt-1.5">{f.label && <span className="font-semibold text-gray-200">{f.label}: </span>}{f.text}</p> : null; })()}
                  {e.log === 'kg' && e.progression === 'double' && (
                    <div className="mt-2" data-testid="step-picker">
                      <p className="text-[11px] text-gray-400">Smallest weight jump on this at your gym. Every target uses it.</p>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {STEP_CHOICES.map(s => (
                          <button key={s} onClick={() => { setStep(e.id, s); setSteps(x => x + 1); }} aria-pressed={stepOf(e) === s}
                            className={`rounded-lg px-3 py-2 text-xs font-bold tabular-nums border ${stepOf(e) === s ? 'bg-orange-400/20 border-orange-300/60 text-orange-100' : 'border-white/10 text-gray-400'}`}>{s}kg</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {w.sess === 'bag' && e.round && (
                <div className="mt-2 space-y-1.5">
                  {x.sets.map((s, i) => { const r = roundScript(cls, e.id, i); return r && !s.done ? <RoundScript key={i} label={roundLabel(e.id, i)} r={r} active={w.phase === 'work' && w.workEx === e.id && w.workSet === i} /> : null; })}
                </div>
              )}
            </div>
            <div className={`grid ${cols} gap-1.5 px-3 pb-1 text-[10px] font-black uppercase tracking-wider text-gray-600`}>
              <span>Set</span><span>Previous</span>
              {e.log === 'kg' && <span className="text-center">{e.bw ? '+ kg' : 'Kg'}</span>}
              {e.log !== 'tick' && <span className="text-center">{e.unit === 'm' ? 'm' : e.unit === 's' ? 'Sec' : 'Reps'}</span>}
              <span />
            </div>
            {x.sets.map((s, i) => {
              const f = fill(e, i);
              const miss = missing === `${x.id}:${i}`;
              const ask = check?.at === `${x.id}:${i}` ? check.msg : null;
              // The live note sits on the next set to do, once.
              const note = !s.done && !s.kg && x.sets.findIndex(y => !y.done) === i ? f.note : undefined;
              return (
                <div key={i}>
                {note && <p className="mx-3 mt-1 rounded-lg bg-sky-500/10 border border-sky-400/30 px-2.5 py-1.5 text-[12px] text-sky-100 leading-snug" data-testid="live-note" aria-live="polite">{note}</p>}
                <div className={`grid ${cols} gap-1.5 items-center px-3 py-1 ${s.done ? 'bg-emerald-500/[0.09]' : ''}`} data-set={i}>
                  {s.done && isBest(e, s.kg, s.reps)
                    ? <span className="text-amber-300" title="New best" data-testid="set-best"><Trophy size={13} /></span>
                    : <span className="text-xs font-black text-gray-400">{i + 1}</span>}
                  <span className="text-xs text-gray-500 truncate tabular-nums">{e.log === 'tick' ? (i === 0 ? e.sets : '') : prevText(e, prev[i])}</span>
                  {e.log === 'kg' && (
                    <input inputMode="decimal" value={s.kg} placeholder={f.kg} aria-label={`${e.name} set ${i + 1} kg`}
                      onChange={ev => { setCheck(null); setEx(x.id, ss => ss.map((y, j) => (j === i ? { ...y, kg: ev.target.value } : y))); }}
                      className={`${input} ${miss ? 'border-red-400/70' : 'border-white/10'}`} />
                  )}
                  {e.log !== 'tick' && (
                    <input inputMode="numeric" value={s.reps} placeholder={f.reps} aria-label={`${e.name} set ${i + 1} reps`}
                      onChange={ev => { setCheck(null); setEx(x.id, ss => ss.map((y, j) => (j === i ? { ...y, reps: ev.target.value } : y))); }}
                      className={`${input} ${miss ? 'border-red-400/70' : 'border-white/10'}`} />
                  )}
                  {e.round && !s.done
                    ? <button onClick={() => toggle(x.id, i)} aria-label={`Start round ${i + 1}`}
                        className={`h-9 rounded-lg flex items-center justify-center border ${w.phase === 'work' && w.workEx === x.id && w.workSet === i ? 'bg-red-500 border-red-400 text-black motion-safe:animate-pulse' : 'bg-red-500/15 border-red-400/40 text-red-200'}`}>
                        <Play size={15} fill="currentColor" />
                      </button>
                    : <button onClick={() => toggle(x.id, i)} aria-label={`Set ${i + 1} done`} aria-pressed={s.done}
                        className={`h-9 rounded-lg flex items-center justify-center border ${s.done ? 'bg-emerald-500 border-emerald-400 text-black' : 'bg-white/5 border-white/10 text-gray-500'}`}>
                        <Check size={16} strokeWidth={3} />
                      </button>}
                </div>
                {ask && <p className="mx-3 mb-1 rounded-lg bg-amber-500/10 border border-amber-400/40 px-2.5 py-1.5 text-[12px] text-amber-100 leading-snug" data-testid="ask" role="alert">{ask} Fix it, or tap ✓ again if it's right.</p>}
                </div>
              );
            })}
            <div className="flex gap-2 px-3 pt-1.5 pb-3">
              <button onClick={() => setEx(x.id, ss => [...ss, { kg: '', reps: '', done: false }])}
                className="flex-1 rounded-lg py-1.5 text-[11px] font-semibold bg-white/5 text-gray-300 inline-flex items-center justify-center gap-1"><Plus size={12} /> Add set</button>
              {x.sets.length > 1 && !x.sets[x.sets.length - 1].done && (
                <button onClick={() => setEx(x.id, ss => ss.slice(0, -1))} aria-label="Remove last set" className="rounded-lg px-3 py-1.5 text-[11px] bg-white/5 text-gray-500"><Minus size={12} /></button>
              )}
            </div>
          </div>
        );
      })}

      <button onClick={onDiscard} className="w-full rounded-xl py-2.5 text-xs font-semibold border border-red-500/30 text-red-300 inline-flex items-center justify-center gap-1.5"><X size={13} /> Discard workout</button>
      <p className="text-[11px] text-gray-600 text-center">Type what you actually lifted: next time's weight comes from it. Empty boxes save the grey numbers when you tick. Saved as you go.</p>
      <Rest w={w} update={update} onRoundEnd={endRound} roundName={w.workEx ? exOf(w.workEx)?.name : undefined} script={w.sess === 'bag' && w.workEx ? roundScript(cls, w.workEx, w.workSet ?? 0) : null} />
    </div>
  );
}
