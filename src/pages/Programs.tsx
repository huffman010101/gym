import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Dumbbell, RotateCw, Play, Trophy, Flame } from 'lucide-react';
import { dailyTarget, eatenToday, eatNow, dayFraction } from '../lib/intake';
import LiftTracker, { LIFTS, latestBodyweight } from '../components/LiftTracker';
import WorkoutSession from '../components/WorkoutSession';
import WorkoutHistory from '../components/WorkoutHistory';
import { loadActive, saveActive, clearActive, finishWorkout, loadHistory, suggest, volume, duration, mmss, workoutsThisWeek, type ActiveWorkout, type SavedWorkout } from '../lib/workouts';
import BulkCheck from '../components/BulkCheck';
import BulkMealPlan from '../components/BulkMealPlan';
import Plan from './Plan';
import FoodLog from './FoodLog';
import Physique from './Physique';
import BottomNav from '../components/BottomNav';
import { SectionHeader, TabBar, OneThing } from '../components/Hud';
import { BatHero, SkinBackdrop, skinsOn } from '../components/Skins';
import { skin } from '../lib/themes';
import { SESSIONS, EXTRAS, isExtra, RULES, TRAINING, BEFORE_TRAINING, THE_GAME, PROGRESSION_EXAMPLE, SETS_BY_GOAL, HOW_REPS, WARMUP_SETS, ADJUSTING_FOOD, focusOf, plannedSets, sessionById, supersetOf, itemNumbers, ALL_EXERCISES, type Ex, type Session, type SessId } from '../data/gymPlan';
import { nextSession, SESSION_NAME, sessName, localDay, kickboxingDays, kickboxingType, DOW_NAMES } from '../lib/cycle';
import KickboxingDays from '../components/KickboxingDays';

/*
 * Gym, condensed (2026-12): four tabs. ★ Plan is the cycle — Push → Pull →
 * Legs → Shoulders & Arms, legs once a week — with one card per session (tap an
 * exercise for how and why) and the rules, each stated once. Track holds the
 * lift tracker, weigh-ins and physique; Food the meal plan, fuel log and AI
 * calorie plan; Routine the daily posture + mobility routine.
 */
type Tab = 'plan' | 'bulk' | 'history' | 'physique' | 'meals' | 'food' | 'ai' | 'posture';
type Group = 'plan' | 'track' | 'eat' | 'routine';
const GROUPS: { id: Group; label: string; subs: { id: Tab; label: string }[] }[] = [
  { id: 'plan', label: '★ Plan', subs: [{ id: 'plan', label: 'Plan' }] },
  { id: 'track', label: 'Track', subs: [{ id: 'bulk', label: 'Lifts & weight' }, { id: 'history', label: 'History' }, { id: 'physique', label: 'Physique' }] },
  { id: 'eat', label: 'Food', subs: [{ id: 'meals', label: 'Meal plan' }, { id: 'food', label: 'Fuel log' }, { id: 'ai', label: 'Calories (AI)' }] },
  { id: 'routine', label: 'Daily routine', subs: [{ id: 'posture', label: 'Daily routine' }] },
];
const TAB_IDS = GROUPS.flatMap(g => g.subs.map(x => x.id));
// Pages that were merged or cut in the condense still land somewhere sensible.
const ALIAS: Record<string, Tab> = { push: 'plan', pull: 'plan', legs: 'plan', core: 'plan', rules: 'plan', recovery: 'plan', mobility: 'posture' };
function resolveTab(t: string | null): Tab | null {
  if (!t) return null;
  if (ALIAS[t]) return ALIAS[t];
  return (TAB_IDS as string[]).includes(t) ? (t as Tab) : null;
}
const groupOf = (t: Tab) => GROUPS.find(g => g.subs.some(x => x.id === t))!;

function ExRow({ e, num, ss, bw }: { e: Ex; num: number; ss?: string; bw: number }) {
  const [open, setOpen] = useState(false);
  // The weight the app will pre-fill next time — visible before you press Start (double progression only).
  const a = suggest(e, bw);
  return (
    <button onClick={() => setOpen(o => !o)} className={`w-full text-left px-4 py-2.5 block ${ss ? 'bg-orange-500/[0.04]' : ''}`}>
      <div className="flex items-baseline gap-3">
        <span className={`font-black text-[11px] w-5 flex-shrink-0 ${ss ? 'text-orange-300' : 'text-orange-500/70'}`} data-testid={ss ? 'ss-label' : undefined}>{ss ?? num}</span>
        <span className="flex-1 min-w-0 text-[13px] text-gray-200">
          {e.name}
          {e.heavy && <span className="ml-1.5 text-[9px] font-black uppercase tracking-wider text-red-300/90 bg-red-500/10 rounded px-1 py-0.5">heavy</span>}
        </span>
        <span className="text-right flex-shrink-0">
          <span className="block text-[11px] font-bold text-orange-400/90">{e.sets}</span>
          {a && (
            <span className={`block text-[10px] font-semibold tabular-nums ${a.dir === 'up' ? 'text-emerald-300' : a.dir === 'down' ? 'text-amber-300' : 'text-gray-400'}`} data-testid="ex-next">
              {e.bw ? '+' : ''}{a.kg}kg × {a.reps}{e.unit === 'm' ? 'm' : ''}{a.dir === 'up' ? ' ↑' : a.dir === 'down' ? ' ↓' : ''}
            </span>
          )}
        </span>
      </div>
      {open && (
        <div className="pl-7 pt-1.5 space-y-1">
          <p className="text-xs text-gray-400 leading-relaxed"><span className="text-emerald-300/80 font-semibold">How: </span>{e.how}</p>
          {a && <p className="text-xs text-gray-400 leading-relaxed"><span className="text-orange-300/80 font-semibold">Next time: </span>{a.msg}</p>}
          {(() => { const f = focusOf(e); return f ? <p className="text-xs text-gray-400 leading-relaxed">{f.label && <span className="text-orange-300/80 font-semibold">{f.label}: </span>}{f.text}{f.cue ? `${f.text ? ' ' : ''}Form: ${f.cue}` : ''}</p> : null; })()}
          <p className="text-xs text-gray-500 leading-relaxed"><span className="text-orange-300/80 font-semibold">Rest: </span>{e.rest ? mmss(e.rest) : '—'}</p>
          <p className="text-xs text-gray-500 leading-relaxed"><span className="text-orange-300/80 font-semibold">Why: </span>{e.why}</p>
        </div>
      )}
    </button>
  );
}

function SessionCard({ s, isNext, today, onStart }: { s: Session<SessId>; isNext: boolean; today?: boolean; onStart: () => void }) {
  const [open, setOpen] = useState(isNext);
  const bw = latestBodyweight() ?? 80;
  const nums = itemNumbers(s);
  const extra = isExtra(s.id);
  return (
    <div className={`bg-[#111] border rounded-2xl overflow-hidden ${isNext ? 'border-orange-400/45' : 'border-white/8'}`} data-session={s.id}>
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left">
        <span className="min-w-0">
          <span className="block font-black text-gray-100">
            {s.name}{extra && <span className="ml-2 text-[10px] font-black uppercase tracking-wider text-amber-200 bg-amber-500/15 rounded-full px-2 py-0.5 align-middle">optional · home</span>}{isNext && <span className="ml-2 text-[10px] font-black uppercase tracking-wider text-orange-300 bg-orange-500/15 rounded-full px-2 py-0.5 align-middle">{today ? 'today' : 'next'}</span>}
          </span>
          <span className="block text-[11px] text-gray-500 mt-0.5">{s.focus}</span>
        </span>
        <ChevronDown size={16} className={`text-gray-500 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <>
          <div className="px-4 pb-2.5">
            <button onClick={onStart} className={`w-full rounded-xl py-2.5 text-sm font-black inline-flex items-center justify-center gap-2 ${isNext ? 'bg-orange-500 text-black' : 'bg-white/8 text-gray-200 border border-white/10'}`} data-start={s.id}>
              <Play size={14} fill="currentColor" /> Start {s.name}
            </button>
            <p className="text-[11px] text-gray-500 mt-2">{s.note}{extra ? ' Tap an item for how and why.' : ' The weight under each set count is what the app will pre-fill. Tap an exercise for how and why.'}</p>
          </div>
          <div className="divide-y divide-white/5 border-t border-white/5">
            {s.exercises.map(e => {
              const ss = supersetOf(s, e);
              return (
                <div key={e.id}>
                  {ss?.pos === 1 && (
                    <p className="px-4 pt-2 text-[10px] font-black uppercase tracking-wider text-orange-300/90" data-testid="superset-head">
                      {nums[e.id]} · Superset — {e.rest ? `alternate: one set of each, ${mmss(e.rest)} rest after each` : `one set of ${e.superset}1, straight into ${e.superset}2, rest ${mmss(ss.partner.rest)}, repeat`}
                    </p>
                  )}
                  <ExRow e={e} num={nums[e.id]} ss={ss?.tag} bw={bw} />
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/** Top of the Gym: today's calories and protein, what's eaten so far (if logged), and what to eat now. */
function EatToday({ setTab }: { setTab: (t: Tab) => void }) {
  const t = dailyTarget();
  const eaten = eatenToday();
  const now = eatNow();
  const f = dayFraction();
  const behind = eaten ? Math.round(t.kcal * f - eaten.kcal) : 0;
  const bar = (v: number, max: number) => <div className="h-1.5 rounded-full bg-white/8 overflow-hidden"><div className="h-full rounded-full bg-orange-400" style={{ width: `${Math.min(100, (v / max) * 100)}%` }} /></div>;
  return (
    <div className="bg-[#111] border border-orange-500/30 rounded-2xl p-4" data-testid="eat-today">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-black text-white flex items-center gap-2"><Flame size={15} className="text-orange-400" /> Eat today</p>
        <p className="text-sm font-black text-orange-200 tabular-nums">{t.kcal.toLocaleString()} kcal · {t.protein}g protein</p>
      </div>
      {t.notes.length > 0 && <p className="text-[11px] text-gray-500 text-right mt-0.5">{t.notes.join(' · ')}</p>}
      <p className="text-[11px] text-gray-500 mt-1">Recomp: estimated ~250-350 under maintenance. Maintenance is an estimate; the 14-day weight trend decides (Track → Recomp check).</p>
      {eaten ? (
        <div className="mt-2.5 space-y-1.5">
          <div className="flex justify-between text-[11px] text-gray-400"><span>{eaten.kcal.toLocaleString()} / {t.kcal.toLocaleString()} kcal</span><span>{eaten.protein} / {t.protein}g protein</span></div>
          {bar(eaten.kcal, t.kcal)}
          <p className={`text-[11px] ${behind > 400 ? 'text-amber-300' : 'text-gray-500'}`}>{behind > 400 ? `About ${behind.toLocaleString()} kcal behind for this time of day — have a snack.` : behind < -400 ? 'Ahead of pace — fine on a training day.' : 'On pace for this time of day.'}</p>
        </div>
      ) : null}
      <div className="mt-2.5 rounded-lg bg-orange-500/[0.08] px-3 py-2">
        <p className="text-[12px] font-bold text-orange-100">{now.title}</p>
        <p className="text-[12px] text-gray-300 leading-relaxed">{now.text}</p>
      </div>
      <div className="flex gap-3 mt-2 text-[11px]">
        <button onClick={() => setTab('food')} className="text-orange-300 font-semibold">{eaten ? 'Update fuel log' : 'Log food'} →</button>
        <button onClick={() => setTab('meals')} className="text-gray-400">Meal plan →</button>
      </div>
    </div>
  );
}

/** Collapsed by default — the detail behind a rule list, one tap away. */
function FoldLines({ title, tag, items, testid = 'training-fold' }: { title: string; tag: string; items: [string, string][]; testid?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-[#111] border border-white/8 rounded-2xl overflow-hidden" data-testid={testid}>
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left">
        <span className="min-w-0">
          <span className="block font-bold text-orange-300">{title}</span>
          <span className="block text-[11px] text-gray-500 mt-0.5">{tag}</span>
        </span>
        <ChevronDown size={16} className={`text-gray-500 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-2">
          {items.map(([t, d]) => (
            <p key={t} className="text-[13px] text-gray-400 leading-relaxed"><span className="font-semibold text-gray-200">{t}. </span>{d}</p>
          ))}
        </div>
      )}
    </div>
  );
}

function Lines({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div className="bg-[#111] border border-white/8 rounded-2xl p-4">
      <h3 className="font-bold text-orange-300 mb-2">{title}</h3>
      <div className="space-y-2">
        {items.map(([t, d]) => (
          <p key={t} className="text-[13px] text-gray-400 leading-relaxed"><span className="font-semibold text-gray-200">{t}{/[?!.]$/.test(t) ? ' ' : '. '}</span>{d}</p>
        ))}
      </div>
    </div>
  );
}

const ROUTINE: [string, string, boolean, string][] = [
  ['Chin tucks', '2 × 10, 5s holds', true, 'Lying on your back, slide the back of your head along the floor into a double chin. Then seated, then against a wall. Fixes the forward head.'],
  ['Upper-back extension + open books', '10 reps + 10/side', true, 'Over a foam roller or rolled towel across the mid back, lean back and breathe out. Then on your side, open the top arm across like a book.'],
  ['90/90 hip switches', '10/side', false, 'Both knees at 90°, rotate them to the other side without hands. Hip rotation for kicks and the hip turn behind a punch.'],
  ['Adductor rock-backs', '10/side', false, 'On all fours, one leg out to the side, rock the hips back. Groin range for kicking.'],
  ['Couch stretch', '45-60s/side', true, 'Back knee against a sofa, squeeze that glute, tuck the hips under. Undoes sitting and opens the hip for kicks.'],
  ['Glute bridge', '2 × 12', false, 'Hips up, ribs down, squeeze hard at the top.'],
  ['Deep squat hold', '60s', false, 'Heels down, elbows pushing the knees out, chest up. Hold a door frame if your heels lift.'],
  ['Doorway chest stretch', '2 × 30s', true, 'Forearms on the frame at shoulder height, step through. Opens the chest that pressing and phones tighten.'],
  ['Wall slides', '2 × 10', true, 'Back, elbows and wrists on the wall, slide up and down without the lower back arching.'],
  ['Towel + sleeper stretch', '30s each way, each side', false, 'Towel behind your back, pull up then down; then on your side, gently press the forearm down. Shoulder rotation.'],
  ['Dead hang', '30-60s', false, 'Any bar. Decompresses the spine and opens the shoulders. No bar: band pull-aparts 2 × 15.'],
];

export default function Programs() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => resolveTab(params.get('tab')) ?? 'plan');
  // Follow ?tab= changes while already on this page (links between its own tabs).
  useEffect(() => {
    const t = resolveTab(params.get('tab'));
    if (t) setTab(t);
  }, [params]);

  const bat = skinsOn();
  const group = groupOf(tab);
  const [lastSub, setLastSub] = useState<Partial<Record<Group, Tab>>>({});
  useEffect(() => { setLastSub(m => ({ ...m, [groupOf(tab).id]: tab })); }, [tab]);
  const next = nextSession();

  // Workout mode: the in-progress workout lives in gymforge_workout_active and is saved on every change.
  const [active, setActive] = useState<ActiveWorkout | null>(() => {
    // Line an in-progress workout up with the current plan: keep sets for exercises still in the session,
    // add new ones blank, drop ones the plan no longer has (a plan change mid-workout).
    const a = loadActive();
    const s = a && sessionById(a.sess);
    if (!a || !s) return null;
    return { ...a, ex: s.exercises.map(e => a.ex.find(x => x.id === e.id) ?? { id: e.id, sets: Array.from({ length: plannedSets(e) }, () => ({ kg: '', reps: '', done: false })) }) };
  });
  const [hidden, setHidden] = useState(false);
  const [saved, setSaved] = useState<SavedWorkout | null>(null);
  const [, tick] = useState(0);
  // Recompute the time-of-day food advice and "next" whenever the app comes back to the foreground.
  useEffect(() => {
    const on = () => { if (document.visibilityState === 'visible') tick(x => x + 1); };
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  useEffect(() => { if (!active || !hidden) return; const t = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(t); }, [active, hidden]);
  const update = (w: ActiveWorkout) => { setActive(w); saveActive(w); };
  const start = (sess: SessId) => {
    if (active && !window.confirm(`Discard the ${sessName(active.sess)} workout in progress and start ${sessName(sess)}?`)) return;
    const s = sessionById(sess)!;
    update({ sess, start: Date.now(), ex: s.exercises.map(e => ({ id: e.id, sets: Array.from({ length: plannedSets(e) }, () => ({ kg: '', reps: '', done: false })) })) });
    setHidden(false); setSaved(null); setTab('plan'); window.scrollTo(0, 0);
  };
  const discard = () => { if (window.confirm('Discard this workout? Nothing from it will be saved.')) { clearActive(); setActive(null); } };
  const finish = () => {
    if (!active) return;
    const done = active.ex.reduce((t, x) => t + x.sets.filter(s => s.done).length, 0);
    const left = active.ex.reduce((t, x) => t + x.sets.filter(s => !s.done).length, 0);
    if (!done) { if (window.confirm('Nothing ticked yet — discard this workout?')) { clearActive(); setActive(null); } return; }
    if (left && !window.confirm(`${left} set${left > 1 ? 's are' : ' is'} not ticked and won't be saved. Finish anyway?`)) return;
    const s = sessionById(active.sess)!;
    // pr: only double-progression lifts counted in reps can set a "new best" (not throws, holds or carries).
    const meta = Object.fromEntries(s.exercises.map(e => [e.id, { name: e.name, log: e.log, unit: e.unit, pr: e.progression === 'double' && e.unit !== 'm' }]));
    const tracked = Object.fromEntries(LIFTS.map(l => [l.id, { bw: l.bw }]));
    const result = finishWorkout(active, meta, tracked, latestBodyweight() ?? 80);
    setSaved(result.ex.length ? result : null);
    setActive(null); window.scrollTo(0, 0);
  };
  const inWorkout = !!active && !hidden && tab === 'plan';
  // A workout finished today means today is done: point at the next session. Lifts logged by hand in the
  // tracker (no finished workout) keep today's session highlighted, since you may still be mid-session.
  const finishedToday = loadHistory().some(x => x.d === localDay() && !isExtra(x.sess));
  const focus = next.doneToday && !finishedToday ? next.doneToday : next.sess;

  return (
    <main data-skin={skin('bat')} className={`min-h-screen bg-transparent text-white pb-24 ${bat ? '' : 'bg-gradient-to-b from-orange-950/30 via-transparent to-transparent'}`}>
      {bat && <SkinBackdrop kind="bat" />}
      <div className={`max-w-2xl mx-auto px-5 ${bat ? '' : 'pt-6'}`}>
        {bat
          ? <BatHero title="GYM" subtitle="Push → Pull → Legs → Shoulders, on repeat." />
          : <SectionHeader icon={Dumbbell} title="Gym" subtitle="Push → Pull → Legs → Shoulders, on repeat" />}

        <TabBar tabs={GROUPS} active={group.id} onChange={g => setTab(lastSub[g] ?? GROUPS.find(x => x.id === g)!.subs[0].id)} />
        {group.subs.length > 1 && (
          <div className="flex gap-1.5 -mt-2 mb-5 overflow-x-auto scrollbar-hide" role="tablist">
            {group.subs.map(x => (
              <button key={x.id} role="tab" aria-selected={tab === x.id} onClick={() => setTab(x.id)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all ${tab === x.id
                  ? 'bg-orange-400/15 border-orange-300/50 text-orange-100'
                  : 'bg-transparent border-white/10 text-gray-500 hover:text-gray-300'}`}>
                {x.label}
              </button>
            ))}
          </div>
        )}

        {active && (hidden || tab !== 'plan') && (
          <button onClick={() => { setHidden(false); setTab('plan'); }} className="w-full mb-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 flex items-center justify-between text-left" data-testid="resume">
            <span className="text-sm font-bold text-emerald-200">Workout in progress · {sessName(active.sess)}</span>
            <span className="text-xs text-emerald-300 tabular-nums">{mmss((Date.now() - active.start) / 1000)} · Resume</span>
          </button>
        )}

        {inWorkout && active && <WorkoutSession w={active} update={update} onFinish={finish} onDiscard={discard} onMinimise={() => setHidden(true)} />}

        {/* ===== THE PLAN ===== */}
        {tab === 'plan' && !inWorkout && (
          <div className="fade-up space-y-3" data-testid="gym-plan">
            {saved && (
              <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4" data-testid="summary">
                <p className="font-black text-emerald-200">Workout saved — {sessName(saved.sess)}</p>
                <p className="text-[11px] text-emerald-300/80 mt-0.5" data-testid="week-count">{isExtra(saved.sess) ? `${sessName(saved.sess)} done — it does not move the gym cycle on.` : (() => { const n = workoutsThisWeek(); return `Workout ${n} this week${n >= 4 ? ' — full cycle pace' : ''}`; })()}</p>
                <div className="grid grid-cols-4 gap-1.5 mt-2.5" data-testid="summary-tiles">
                  {[
                    ['Time', duration(saved.end - saved.start)],
                    ['Kg lifted', Math.round(volume(saved)).toLocaleString()],
                    ['Sets', String(saved.ex.reduce((t, e) => t + e.sets.length, 0))],
                    ['Bests', String(saved.prs.length)],
                  ].map(([k, v]) => (
                    <div key={k} className={`rounded-xl px-2 py-2 text-center ${k === 'Bests' && saved.prs.length ? 'bg-amber-500/15' : 'bg-black/25'}`}>
                      <p className={`text-sm font-black tabular-nums truncate ${k === 'Bests' && saved.prs.length ? 'text-amber-200' : 'text-white'}`}>{v}</p>
                      <p className="text-[9px] font-black uppercase tracking-wider text-gray-500 mt-0.5">{k}</p>
                    </div>
                  ))}
                </div>
                {saved.prs.map(p => <p key={p} className="text-xs text-amber-200 mt-1 flex items-center gap-1.5"><Trophy size={12} /> New best — {p}</p>)}
                {!isExtra(saved.sess) && <div className="mt-2 rounded-lg bg-black/25 px-3 py-2" data-testid="next-weights">
                  <p className="text-[10px] font-black uppercase tracking-wider text-emerald-300/80 mb-1">Next {sessName(saved.sess)} — lift this</p>
                  {saved.ex.map(x => {
                    const def = ALL_EXERCISES.find(e => e.id === x.id);
                    const a = def ? suggest(def, latestBodyweight() ?? 80) : null;
                    if (!a) return null;
                    return (
                      <p key={x.id} className="text-xs text-gray-300 flex justify-between gap-3 py-0.5">
                        <span className="truncate">{x.name}</span>
                        <span className={`flex-shrink-0 font-semibold ${a.dir === 'up' ? 'text-emerald-300' : a.dir === 'down' ? 'text-amber-300' : 'text-orange-200'}`}>{a.kg}{def?.bw ? 'kg added' : 'kg'} × {a.reps}{def?.unit === 'm' ? 'm' : ''}{a.dir === 'up' ? ' ↑' : a.dir === 'down' ? ' ↓' : ''}</span>
                      </p>
                    );
                  })}
                </div>}
                <p className="text-[11px] text-gray-400 mt-1.5">These are pre-filled next time. Next session: {SESSION_NAME[next.sess]}.</p>
                <button onClick={() => setSaved(null)} className="mt-2 text-xs font-bold text-emerald-200">OK</button>
              </div>
            )}
            <EatToday setTab={setTab} />
            <div className="bg-[#111] border border-white/10 rounded-2xl p-4" data-testid="the-game">
              <p className="font-black text-white">The whole game</p>
              <ol className="mt-2 space-y-2">
                {THE_GAME.map(([t, d], i) => (
                  <li key={t} className="flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-orange-500 text-black text-xs font-black flex items-center justify-center flex-shrink-0">{i + 1}</span>
                    <p className="text-[13px] text-gray-400 leading-relaxed"><span className="font-bold text-gray-100">{t}. </span>{d}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="bg-gradient-to-br from-orange-500/15 to-[#111] border border-orange-500/35 rounded-2xl p-4" data-testid="cycle">
              <p className="font-black text-orange-300 flex items-center gap-2"><RotateCw size={15} /> The cycle</p>
              <p className="text-lg font-black text-white mt-1">Push → Pull → Legs → Shoulders &amp; Arms → repeat</p>
              <p className="text-[13px] text-gray-400 leading-relaxed mt-1.5">
                Whenever you train, do the next one — a missed day comes back, nothing is skipped. Legs once a week, never on or the
                day before kickboxing. Shoulders &amp; Arms never the day after Push or Pull (shared shoulders, triceps, biceps): when a
                missed day would do that, the app picks the next one that fits. Usual week: Mon Push · Tue Pull · Wed Legs ·
                Thu Shoulders &amp; Arms · Fri catch-up or rest · Sat the home bag session (below, optional, max 2 a week) · Sun rest · kickboxing {kickboxingDays().length ? kickboxingDays().map(d => `${DOW_NAMES[d]} (${kickboxingType(d)})`).join(' + ') : 'on a break'}.
              </p>
              <div className="mt-2.5"><KickboxingDays onChange={() => tick(x => x + 1)} /></div>
              <p className="text-[13px] text-orange-100 mt-2.5 bg-black/25 rounded-lg px-3 py-2" data-testid="next-up">
                <span className="font-bold">{next.doneToday ? (finishedToday ? `Done today: ${SESSION_NAME[next.doneToday]} ✓` : `Today: ${SESSION_NAME[next.doneToday]} — logging`) : next.rest ? `Rest today · then ${SESSION_NAME[next.sess]}` : `Next: ${SESSION_NAME[next.sess]}`}</span>
                {next.doneToday && <span className="block text-[12px] text-orange-200/80">{next.rest ? `Tomorrow: rest · then ${SESSION_NAME[next.sess]}` : `Next time: ${SESSION_NAME[next.sess]}`}</span>}
                <span className="block text-[11px] text-gray-400 mt-0.5">{next.why}</span>
              </p>
            </div>

            <FoldLines testid="reps-fold" title="Sets, reps and how to do them" tag="By goal — explosive, strength, muscle, abs, prehab — and what each tag means" items={[...SETS_BY_GOAL, ...HOW_REPS]} />
            <FoldLines testid="warmup-fold" title="Warm-up sets" tag="The ramp before a heavy lift, feeder sets, throws and sprints" items={WARMUP_SETS} />
            <FoldLines testid="before-fold" title="Before you train — pre-workout food" tag="What to eat 1-2 hours and 30 minutes before, caffeine, creatine, water" items={BEFORE_TRAINING} />
            {SESSIONS.map(s => <SessionCard key={s.id} s={s} isNext={s.id === focus} today={focus === next.doneToday} onStart={() => start(s.id)} />)}
            {EXTRAS.map(s => <SessionCard key={s.id} s={s} isNext={false} onStart={() => start(s.id)} />)}

            <div className="bg-[#111] border border-white/8 rounded-2xl p-4" data-testid="progression">
              <h3 className="font-bold text-orange-300">How your weights go up</h3>
              <p className="text-[13px] text-gray-400 leading-relaxed mt-1">
                Every exercise has a rep range. Keep the weight until <span className="text-gray-100 font-semibold">every set hits the top</span> of the
                range, still 1-2 reps short of failure — then add the smallest jump (2.5kg on dumbbells, 2.5-5kg on a stack or bar) and start again at the bottom. Until then, add one rep to your lowest set each time. If that jump is big for the weight, the app first asks for a rep or two past the top, so you land in the range instead of under it.
              </p>
              <div className="mt-2.5 rounded-lg bg-black/25 divide-y divide-white/5">
                <p className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-gray-500">Example — your incline, 6-8 reps</p>
                {PROGRESSION_EXAMPLE.map(([w, sets, verdict]) => (
                  <div key={w} className="px-3 py-1.5 grid grid-cols-[3.2rem_1fr] gap-2 text-[12px]">
                    <span className="text-gray-500 font-semibold">{w}</span>
                    <span><span className="text-gray-200 tabular-nums">{sets}</span><span className="block text-[11px] text-orange-200/90">{verdict}</span></span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">Heavy lifts work the same way with 3-5. After a jump you may land under the range — keep the weight and add a rep each time; it only drops 10% if a session adds no reps. You never have to work this out — the grey numbers in a workout already do it. Throws, sprints and jumps don't use this: keep the implement the same and chase speed.</p>
            </div>
            <Lines title="How to run it" items={RULES} />
            <FoldLines testid="food-fold" title="Adjusting food" tag="Recomp: flat to −0.25kg a week — when to add or take off 150 kcal" items={ADJUSTING_FOOD} />
            <FoldLines title="How to train for muscle — the evidence" tag="Effort, reps, sets a week, how often, rest, supersets, the stretch, fight transfer" items={TRAINING} />
            <p className="text-[11px] text-gray-500 px-1 leading-relaxed">
              Kickboxing is your conditioning — set your class days in the cycle card. Technique for every punch and kick: Combat → Striking.
            </p>
          </div>
        )}

        {/* ===== TRACK ===== */}
        {tab === 'bulk' && (
          <div className="fade-up space-y-3">
            <OneThing points={[
              'Log every working set — the tracker tells you next session\'s weight and keeps the cycle in order.',
              'Weigh in every morning and log your waist weekly. Weight flat to −0.25kg a week, waist down, lifts holding = the recomp is working.',
            ]} />
            <LiftTracker />
            <BulkCheck />
            <Lines title="The recomp, short" items={[
              ['What it is', 'Recomp: gain muscle while losing fat (slow). Both happen, each slower than doing one at a time.'],
              ['Target', 'The Hemsworth build: about 92-98kg lean, 84-88cm waist, 41-43cm arms at 6ft 4. Years, not months — tall frames take longer to fill.'],
              ['Rate', 'Weekly average weight flat to −0.25kg a week, waist going down, lifts holding or rising. Faster loss than 0.35kg a week costs muscle — the app adds 150 kcal.'],
              ['Eat for the day', 'The Eat-today card on the Plan gives the number: 3,100 kcal and 180-200g protein (4 meals of 40-50g), +300 on a kickboxing or home bag day, moved by 150 at a time by your check-ins (never below 2,800). Food → Meal plan has the week.'],
              ['Daily', '8-10k steps, 7-9 hours of sleep, creatine 3-5g a day.'],
              ['Stuck lifts', 'Food first, then sleep, then effort. Lifts going backwards 2 weeks running → the +150 button above.'],
              ['Rock hard when you tense', 'Muscle size + being lean (12-14%) + practising the squeeze: squeeze at the top of size reps and flex the muscle 10-20s after the set.'],
              ['Abs — the honest bit', 'Abs show at about 10-12% body fat. A recomp is slower than a dedicated cut for abs. If abs are not showing after 16 weeks and lifts are fine, switch to an 8-week cut.'],
            ]} />
            <p className="text-[11px] text-gray-500 px-1 leading-relaxed">
              Hard sets per muscle per week (a helper muscle counts half): biceps 17, triceps 14, side delts 12, rear delts 11, chest 10,
              lats 10, quads 10, hamstrings 10, mid back 9.5, glutes 8, front delts 7.5, abs 7.5, calves 3; traps from carries and the trap bar. Doing 2 sets of everything halves all of it.
            </p>
          </div>
        )}
        {tab === 'history' && <div className="fade-up"><WorkoutHistory /></div>}
        {tab === 'physique' && <div className="fade-up"><Physique embedded /></div>}

        {/* ===== FOOD ===== */}
        {tab === 'meals' && <div className="fade-up"><BulkMealPlan /></div>}
        {tab === 'food' && <div className="fade-up"><FoodLog embedded /></div>}
        {tab === 'ai' && <div className="fade-up"><Plan embedded /></div>}

        {/* ===== DAILY ROUTINE ===== */}
        {tab === 'posture' && (
          <div className="fade-up space-y-3">
            <div className="bg-[#111] border border-white/8 rounded-2xl p-4" data-testid="daily-routine">
              <h3 className="font-bold text-orange-300">Posture + mobility — about 15 minutes, every day</h3>
              <p className="text-[11px] text-gray-500 leading-relaxed mt-1 mb-3">Floor first, then standing. Busy day? Do the five ★ moves — five minutes. A strong stretch is fine; sharp or pinching pain is not.</p>
              <ol className="space-y-2.5">
                {ROUTINE.map(([name, dose, star, cue], i) => (
                  <li key={name} className="flex gap-3">
                    <span className="font-orbitron text-orange-300 text-sm w-5 flex-shrink-0 mt-0.5">{i + 1}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-100">
                        {star && <span className="text-orange-300 mr-1" aria-label="In the 5-minute version">★</span>}{name} <span className="text-orange-300 font-normal text-xs">· {dose}</span>
                      </p>
                      <p className="text-xs text-gray-500 leading-relaxed">{cue}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </main>
  );
}
