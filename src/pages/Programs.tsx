import { useState, useEffect, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Dumbbell, RotateCw, Play, Trophy, Flame, Check } from 'lucide-react';
import { dailyTarget, targetMacros, eatenToday, eatNow, dayFraction } from '../lib/intake';
import LiftTracker, { LIFTS, latestBodyweight } from '../components/LiftTracker';
import WorkoutSession from '../components/WorkoutSession';
import WorkoutHistory from '../components/WorkoutHistory';
import { loadActive, saveActive, clearActive, finishWorkout, loadHistory, suggest, setsText, targetText, volume, duration, mmss, workoutsThisWeek, type ActiveWorkout, type SavedWorkout } from '../lib/workouts';
import BulkCheck from '../components/BulkCheck';
import BulkMealPlan from '../components/BulkMealPlan';
import Plan from './Plan';
import FoodLog from './FoodLog';
import Physique from './Physique';
import BottomNav from '../components/BottomNav';
import { SectionHeader, TabBar, OneThing } from '../components/Hud';
import { BatHero, SkinBackdrop, skinsOn } from '../components/Skins';
import { skin, summit } from '../lib/themes';
import Rotation from '../components/Rotation';
import Body, { VIEW } from '../components/Body';
import { sessionSets } from '../lib/planCheck';
import { SESSIONS, EXTRAS, isExtra, RULES, TRAINING, BEFORE_TRAINING, THE_GAME, PROGRESSION_EXAMPLE, SETS_BY_GOAL, HOW_REPS, WARMUP_SETS, ADJUSTING_FOOD, PLAYBOOK, focusOf, plannedSets, sessionById, supersetOf, itemNumbers, ALL_EXERCISES, type Ex, type Session, type SessId } from '../data/gymPlan';
import { nextSession, upcoming, onKbBreak, SESSION_NAME, sessName, localDay, kickboxingDays, kickboxingType, DOW_NAMES, SPLIT, CYCLE, type Next, type Sess } from '../lib/cycle';
import KickboxingDays from '../components/KickboxingDays';
import WeekPlan from '../components/WeekPlan';
import HomeClassCard from '../components/HomeClassCard';
import Videos from '../components/Video';
import { EX_VIDEOS } from '../data/videos';
import { currentClass, setClass, rateClass, HOME_CLASSES, type ClassRate } from '../data/homeClass';
import StrengthTargets from '../components/StrengthTargets';
import BodyScan from '../components/BodyScan';
import { deloadDay, deloadDue, startDeload, endDeload, skipDeload, deloadSets, DELOAD_DAYS } from '../lib/deload';

/*
 * Gym, condensed (2026-12): four tabs. ★ Plan is the rotation — Push → Pull →
 * Shoulders → Legs → rest → Chest, Back & Arms → rest, legs once — with one card per session (tap an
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

// The mode tag as a small chip on each row: speed work, the strength lift, size work or prehab.
const MODE_CHIP: Record<string, [string, string]> = {
  explode: ['Explode', 'text-orange-200 bg-orange-500/15'],
  throw: ['Throw', 'text-orange-200 bg-orange-500/15'],
  heavy: ['Heavy', 'text-red-200 bg-red-500/15'],
  squeeze: ['Squeeze', 'text-cyan-200 bg-cyan-500/10'],
  prehab: ['Prehab', 'text-gray-300 bg-white/8'],
};

function ExRow({ e, num, ss, bw }: { e: Ex; num: number; ss?: string; bw: number }) {
  const [open, setOpen] = useState(false);
  // The weight the app will pre-fill next time — visible before you press Start (double progression only).
  const a = suggest(e, bw);
  const chip = e.mode ? MODE_CHIP[e.mode] : null;
  return (
    <div className={`px-3.5 py-3 ${e.heavy ? 'bg-red-500/[0.04]' : ''}`}>
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="w-full text-left flex items-center gap-3">
        <span className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-[11px] font-black tabular-nums ${ss ? 'bg-orange-500/20 text-orange-200' : e.heavy ? 'bg-red-500/20 text-red-200' : 'bg-white/[0.06] text-gray-400'}`} data-testid={ss ? 'ss-label' : undefined}>{ss ?? num}</span>
        <span className="flex-1 min-w-0">
          <span className="block text-[14px] font-semibold text-gray-100 leading-snug">{e.name}</span>
          <span className="flex items-center gap-1.5 mt-0.5 text-[10px] text-gray-500">
            {chip && <span className={`font-bold rounded px-1.5 py-px ${chip[1]}`}>{chip[0]}</span>}
            {e.rest ? <span className="tabular-nums">rest {mmss(e.rest)}</span> : ss?.endsWith('1') ? <span>straight into {ss[0]}2</span> : null}
          </span>
        </span>
        <span className="text-right flex-shrink-0 max-w-[42%]">
          <span className="block text-[13px] font-black text-white tabular-nums leading-tight">{e.sets}</span>
          {a && (
            <span className={`block text-[11px] font-semibold tabular-nums mt-0.5 ${a.dir === 'up' ? 'text-emerald-300' : a.dir === 'down' ? 'text-amber-300' : 'text-orange-300/90'}`} data-testid="ex-next">
              {targetText(e, a).full}{a.dir === 'up' ? ' ↑' : a.dir === 'down' ? ' ↓' : ''}
            </span>
          )}
        </span>
      </button>
      {open && (
        <div className="mt-2.5 space-y-1.5 rounded-xl bg-black/25 px-3 py-2.5">
          <Videos set={EX_VIDEOS[e.id]} />
          <p className="text-xs text-gray-400 leading-relaxed"><span className="text-emerald-300/80 font-semibold">How: </span>{e.how}</p>
          {a && <p className="text-xs text-gray-400 leading-relaxed"><span className="text-orange-300/80 font-semibold">Next time: </span>{a.msg}</p>}
          {(() => { const f = focusOf(e); return f ? <p className="text-xs text-gray-400 leading-relaxed">{f.label && <span className="text-orange-300/80 font-semibold">{f.label}: </span>}{f.text}{f.cue ? `${f.text ? ' ' : ''}Form: ${f.cue}` : ''}</p> : null; })()}
          <p className="text-xs text-gray-500 leading-relaxed"><span className="text-orange-300/80 font-semibold">Why: </span>{e.why}</p>
        </div>
      )}
    </div>
  );
}

/** A plain list heading between groups of cards. */
function Label({ children }: { children: ReactNode }) {
  return <h2 className="text-[17px] font-bold text-white pt-3 px-0.5">{children}</h2>;
}

function SessionCard({ s, idx, isNext, today, onStart }: { s: Session<SessId>; idx?: number; isNext: boolean; today?: boolean; onStart: () => void }) {
  const [open, setOpen] = useState(false);
  const bw = latestBodyweight() ?? 80;
  const nums = itemNumbers(s);
  const extra = isExtra(s.id);
  const work = s.exercises.filter(e => e.progression !== 'none');
  const sets = work.reduce((t, e) => t + plannedSets(e), 0);
  const heavy = s.exercises.find(e => e.heavy);
  const fig = summit() && !extra ? VIEW[s.id as Sess] : null;
  // Rows grouped so a superset sits in one bracket: [head exercise, partner?].
  const groups: Ex[][] = [];
  for (const e of s.exercises) {
    const ss = supersetOf(s, e);
    if (ss?.pos === 2 && groups.length && groups[groups.length - 1][0].superset === e.superset) groups[groups.length - 1].push(e);
    else groups.push([e]);
  }
  return (
    <div className={`rounded-[1.25rem] border overflow-hidden ${isNext
      ? 'bg-gradient-to-br from-orange-500/[0.16] via-[#15161d]/90 to-[#111218]/90 border-orange-400/45 shadow-[0_14px_36px_-16px_rgb(var(--g-500)/0.45)]'
      : 'bg-[#16171f]/75 border-white/[0.07] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]'}`} data-session={s.id}>
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left">
        {fig ? <span className={`smt-thumb ${isNext ? 'w-[92px] h-[92px]' : 'w-14 h-14'}`}><Body side={fig.side} crop={fig.crop} sets={sessionSets(s.id as Sess)} /></span> : <span className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 text-2xl font-black font-hud ${isNext ? 'bg-orange-400 text-black' : extra ? 'bg-amber-500/15 text-amber-200' : 'bg-white/[0.06] text-gray-300'}`}>{extra ? '+' : idx}</span>}
        <span className="min-w-0 flex-1">
          <span className="flex items-center flex-wrap gap-x-2 gap-y-1">
            <span className="session-name font-black text-[17px] text-white leading-tight">{s.name}</span>
            {extra && <span className="text-[10px] font-black uppercase tracking-wider text-amber-200 bg-amber-500/15 rounded-full px-2 py-0.5">Optional · home</span>}
            {isNext && <span className="text-[10px] font-black uppercase tracking-wider text-black bg-orange-300 rounded-full px-2 py-0.5">{today ? 'Today' : 'Next'}</span>}
          </span>
          <span className="block text-[12px] text-gray-400 mt-0.5 leading-snug">{s.focus}</span>
          <span className="block text-[11px] text-gray-500 mt-1 tabular-nums" data-testid="session-meta">
            {extra ? `${s.exercises.length} items` : `${work.length} exercises · ${sets} sets`}{heavy && open ? <> · <span className="text-red-300/90 font-semibold">{heavy.name}</span></> : null}
          </span>
        </span>
        <ChevronDown size={16} className={`text-gray-500 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {!open && <p className="mx-4 mb-3 -mt-1 text-[13px] text-gray-500 leading-relaxed line-clamp-2" data-testid="session-preview">{s.exercises.filter(e => e.progression !== 'none' || extra).map(e => e.name.replace(/ \(.*\)$/, '')).join(', ')}</p>}
      {(open || isNext) && (
          <div className="px-4 pb-3">
            <button onClick={onStart} className={`w-full rounded-2xl py-3 text-[15px] font-black inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98] ${isNext ? 'bg-orange-400 text-black shadow-[0_8px_24px_-8px_rgb(var(--g-400)/0.7)]' : 'bg-white/[0.07] text-gray-100 border border-white/10'}`} data-start={s.id}>
              <Play size={15} fill="currentColor" /> {isNext ? 'Start workout' : `Start ${s.name}`}
            </button>
            {open && <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">{s.note}{extra ? ' Tap an item for how and why.' : ' The coloured weight is what the app will pre-fill. Tap an exercise for how and why.'}</p>}
            {open && s.id === 'bag' && <div className="mt-2.5"><HomeClassCard /></div>}
          </div>
      )}
      {open && (
          <div className="px-2 pb-2 space-y-1">
            {groups.map(g => {
              const head = g[0];
              const ss = supersetOf(s, head);
              if (g.length === 1) return <div key={head.id} className="rounded-xl overflow-hidden"><ExRow e={head} num={nums[head.id]} ss={ss?.tag} bw={bw} /></div>;
              return (
                <div key={head.id} className="rounded-xl border border-orange-400/25 bg-orange-500/[0.05] overflow-hidden">
                  <p className="px-3.5 pt-2.5 text-[10px] font-black uppercase tracking-wider text-orange-300/90 flex items-center gap-1.5" data-testid="superset-head">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-300" />
                    {nums[head.id]} · Superset — {head.rest ? `alternate: one set of each, ${mmss(head.rest)} rest after each` : `one set of ${head.superset}1, straight into ${head.superset}2, rest ${mmss(g[1].rest)}, repeat`}
                  </p>
                  <div className="divide-y divide-orange-400/10">
                    {g.map(e => <ExRow key={e.id} e={e} num={nums[e.id]} ss={supersetOf(s, e)?.tag} bw={bw} />)}
                  </div>
                </div>
              );
            })}
          </div>
      )}
    </div>
  );
}

/** Top of the Gym: today's calories and macros, what's eaten so far (if logged), and what to eat now. */
function EatToday({ setTab }: { setTab: (t: Tab) => void }) {
  const t = dailyTarget();
  const m = targetMacros();
  const eaten = eatenToday();
  const now = eatNow();
  const f = dayFraction();
  const behind = eaten ? Math.round(t.kcal * f - eaten.kcal) : 0;
  // Ring: eaten so far when the fuel log has today, else the time-of-day pace.
  const share = eaten ? Math.min(1, eaten.kcal / t.kcal) : f;
  const R = 34, C = 2 * Math.PI * R;
  return (
    <div className="rounded-[1.25rem] border border-orange-400/30 bg-gradient-to-br from-orange-500/[0.12] via-[#15161d]/90 to-[#111218]/90 p-4 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]" data-testid="eat-today">
      <div className="flex items-center gap-4">
        <div className="relative w-[84px] h-[84px] flex-shrink-0">
          <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90" aria-hidden="true">
            <circle cx="42" cy="42" r={R} fill="none" strokeWidth="7" style={{ stroke: 'rgb(255 255 255 / 0.07)' }} />
            <circle cx="42" cy="42" r={R} fill="none" strokeWidth="7" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - share)} style={{ stroke: 'rgb(var(--g-400))' }} />
          </svg>
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <Flame size={18} className="text-orange-300" />
            <span className="text-[10px] font-bold text-gray-400 mt-0.5 tabular-nums">{Math.round(share * 100)}%</span>
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black uppercase tracking-wider text-orange-300/90">Eat today</p>
          <p className="font-hud font-black text-white text-[34px] leading-none tabular-nums mt-1">{t.kcal.toLocaleString()}<span className="text-[13px] font-bold text-gray-400 ml-1.5">kcal</span></p>
          <p className="text-[11px] text-gray-500 mt-1">{eaten ? `${eaten.kcal.toLocaleString()} eaten · ${eaten.protein}g protein` : 'Ring = how far through the eating day (7am-10pm)'}</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1.5 mt-3.5">
        {([['Protein', `${t.protein}-200g`], ['Carbs', `~${m.carbs}g`], ['Fat', `${m.fat}g`]] as const).map(([k, v]) => (
          <div key={k} className="rounded-xl bg-black/25 px-2 py-2 text-center">
            <p className="text-[15px] font-black text-white tabular-nums">{v}</p>
            <p className="text-[10px] font-semibold text-gray-500 mt-0.5">{k}</p>
          </div>
        ))}
      </div>
      {t.notes.length > 0 && <p className="text-[11px] text-orange-200/80 mt-2">{t.notes.join(' · ')}</p>}
      {eaten && <p className={`text-[11px] mt-2 ${behind > 400 ? 'text-amber-300' : 'text-gray-500'}`}>{behind > 400 ? `About ${behind.toLocaleString()} kcal behind for this time of day — have a snack.` : behind < -400 ? 'Ahead of pace — fine on a training day.' : 'On pace for this time of day.'}</p>}
      <div className="mt-3 rounded-xl bg-orange-500/[0.1] border border-orange-400/15 px-3 py-2.5">
        <p className="text-[12px] font-bold text-orange-100">{now.title}</p>
        <p className="text-[12px] text-gray-300 leading-relaxed">{now.text}</p>
      </div>
      <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">Recomp: estimated ~250-350 under maintenance. Maintenance is an estimate; the 14-day weight trend decides (Track → Recomp check).</p>
      <div className="flex gap-2 mt-2.5 text-[12px]">
        <button onClick={() => setTab('food')} className="rounded-full bg-orange-400 text-black font-bold px-3.5 py-1.5">{eaten ? 'Update fuel log' : 'Log food'}</button>
        <button onClick={() => setTab('meals')} className="rounded-full border border-white/10 text-gray-300 font-semibold px-3.5 py-1.5">Meal plan</button>
      </div>
    </div>
  );
}

const SHORT: Record<Sess, string> = { push: 'Push', pull: 'Pull', legs: 'Legs', chestback: 'C·B·A', shoulders: 'Shldr' };

/** His 7-day rotation as seven tiles (done · today/next · to come · rest) and the next 7 days as a strip. */
function CycleCard({ next, finishedToday, onKb }: { next: Next; finishedToday: boolean; onKb: () => void }) {
  const [kbOpen, setKbOpen] = useState(false);
  const kb = kickboxingDays();
  const head = next.doneToday ? (finishedToday ? `Done today: ${SESSION_NAME[next.doneToday]} ✓` : `Today: ${SESSION_NAME[next.doneToday]} — logging`) : next.rest ? `Rest today · then ${SESSION_NAME[next.sess]}` : `Next: ${SESSION_NAME[next.sess]}`;
  const onSlot = next.doneToday && !finishedToday && next.todaySlot !== undefined ? next.todaySlot : next.slot;
  const days = upcoming(7);
  return (
    <div className="rounded-[1.25rem] border border-white/[0.08] bg-[#16171f]/80 p-4 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]" data-testid="cycle">
      <div className="flex items-center justify-between gap-3">
        <p className="font-black text-orange-300 flex items-center gap-2"><RotateCw size={15} /> Your rotation</p>
        <p className="text-[11px] text-gray-500 tabular-nums">{next.doneSlots.length} of {SPLIT.filter(x => x !== 'rest').length} done this round</p>
      </div>
      {summit() ? <Rotation next={next} onSlot={onSlot} finishedToday={finishedToday} /> : <ol className="grid grid-cols-7 gap-1 mt-3" aria-label="Day 1 Push, Day 2 Pull, Day 3 Shoulders, Day 4 Legs, Day 5 rest, Day 6 Chest, Back and Arms, Day 7 rest">
        {SPLIT.map((c, i) => {
          const done = next.doneSlots.includes(i);
          const on = i === onSlot;
          return (
            <li key={i} className={`relative rounded-xl px-1 pt-1.5 pb-2 text-center border ${on ? 'bg-orange-400 border-orange-300 text-black' : done ? 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200' : c === 'rest' ? 'bg-transparent border-dashed border-white/[0.1] text-gray-500' : 'bg-white/[0.04] border-white/[0.07] text-gray-300'}`} data-step={i}>
              <span className="block text-[10px] font-black leading-none uppercase tracking-wide whitespace-nowrap">Day {i + 1}</span>
              <span className={`block text-[11px] font-bold mt-1.5 leading-tight ${on ? 'text-black' : ''}`}>{c === 'rest' ? 'Rest' : SHORT[c]}</span>
              {done && !on && <Check size={13} strokeWidth={3} className="mx-auto mt-0.5" />}
              {on && <span className="block text-[9px] font-black uppercase tracking-wider mt-0.5 text-black/70">{next.doneToday && !finishedToday ? 'Today' : next.rest ? (next.doneToday ? 'Tmrw' : 'Today') : 'Next'}</span>}
            </li>
          );
        })}
      </ol>}
      <p className="text-[11px] text-gray-500 mt-1.5">Not tied to weekdays: each day you train moves you one step on. Missed a day? Nothing is skipped — the rotation waits. A rest day is skipped if you already had a day off.{next.owedLegs ? ' Legs comes on the first day it fits.' : ''}</p>

      <div className="mt-3 rounded-xl bg-black/25 px-3 py-2.5" data-testid="next-up">
        <p className="text-[14px] font-black text-orange-100">{head}</p>
        {next.doneToday && <p className="text-[12px] text-orange-200/80">{next.rest ? `Tomorrow: rest · then ${SESSION_NAME[next.sess]}` : `Next time: ${SESSION_NAME[next.sess]}`}</p>}
        <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">{next.why}</p>
      </div>

      <p className="text-[10px] font-black uppercase tracking-wider text-gray-500 mt-3.5 mb-1.5">Next 7 days, if every day goes to plan</p>
      <div className="grid grid-cols-7 gap-1" data-testid="week-strip">
        {days.map((x, i) => {
          const dow = new Date(x.d + 'T12:00:00').getDay();
          const label = x.s === 'kb' ? `KB ${kickboxingType(dow) === 'sparring' ? 'spar' : 'tech'}` : x.s === 'rest' ? 'Rest' : SHORT[x.s];
          return (
            <div key={x.d} className={`rounded-lg px-1 py-1.5 text-center border ${i === 0 ? 'border-orange-400/50 bg-orange-500/[0.08]' : 'border-white/[0.06] bg-white/[0.02]'}`}>
              <p className={`text-[10px] font-bold ${i === 0 ? 'text-orange-200' : 'text-gray-500'}`}>{i === 0 ? 'Today' : DOW_NAMES[dow]}</p>
              <p className={`text-[11px] font-bold leading-tight mt-0.5 ${x.s === 'kb' ? 'text-red-300' : x.s === 'rest' ? 'text-gray-500' : 'text-gray-100'}`}>{label}</p>
            </div>
          );
        })}
      </div>
      <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
        Five sessions in 7 days — about an hour each, Legs about 85 min — with a rest day after Legs and after Chest, Back & Arms. Legs once a round, never on or the day before kickboxing —
        then the next session goes first and Legs comes on the first day it fits. Rest days: the 8-min neck routine at home, plus 20-30 min easy cardio on Day 7. Bag class optional, max 2 a week.
        Kickboxing: {kb.length ? kb.map(d => `${DOW_NAMES[d]} (${kickboxingType(d)})`).join(' + ') : onKbBreak() ? 'on a break — Tuesdays (technique) from 20 January' : 'on a break'}.
      </p>
      <button onClick={() => setKbOpen(o => !o)} className="mt-2 text-[12px] font-semibold text-orange-300 flex items-center gap-1" aria-expanded={kbOpen}>
        Kickboxing days <ChevronDown size={13} className={`transition-transform ${kbOpen ? 'rotate-180' : ''}`} />
      </button>
      {kbOpen && <div className="mt-2"><KickboxingDays onChange={onKb} /></div>}
    </div>
  );
}

/** Collapsed by default — the detail behind a rule list, one tap away. */
/** Deload week: offered when due (deload.ts), then shown for its 7 days. */
function DeloadCard({ onChange }: { onChange: () => void }) {
  const day = deloadDay();
  const due = day ? null : deloadDue();
  if (!day && !due) return null;
  if (day) return (
    <div className="rounded-2xl border border-sky-400/35 bg-sky-500/10 p-4" data-testid="deload-card">
      <p className="font-black text-sky-100">Deload week — day {day} of {DELOAD_DAYS}</p>
      <p className="text-[12px] text-sky-100/80 leading-relaxed mt-1">Train your normal sessions with half the sets, last time&apos;s weights, every set 4+ reps short of failure. Start sets it up for you. No home bag class this week. Next week the weights carry on where they were — usually a little stronger.</p>
      <button onClick={() => { if (window.confirm('End the deload week now?')) { endDeload(); onChange(); } }} className="mt-2 text-[11px] font-bold text-sky-200">End it early</button>
    </div>
  );
  return (
    <div className="rounded-2xl border border-sky-400/35 bg-sky-500/10 p-4" data-testid="deload-card">
      <p className="font-black text-sky-100">Deload week due</p>
      <p className="text-[12px] text-sky-100/80 leading-relaxed mt-1">{due!.why}{due!.lifts.length ? ` (${due!.lifts.join(', ')})` : ''}. One easy week — half the sets, same weights, 4+ reps short — clears the fatigue so the next weeks go up again. Joints aching? Same answer.</p>
      <div className="flex gap-2 mt-2.5">
        <button onClick={() => { startDeload(); onChange(); }} className="rounded-xl bg-sky-400 text-black text-xs font-black px-3 py-2" data-testid="deload-start">Start the deload week</button>
        <button onClick={() => { skipDeload(); onChange(); }} className="rounded-xl border border-sky-300/30 text-sky-200 text-xs font-bold px-3 py-2">Not now (ask in 2 weeks)</button>
      </div>
    </div>
  );
}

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
  const [params, setParams] = useSearchParams();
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
  const [rated, setRated] = useState<ClassRate | null>(null);
  const [, tick] = useState(0);
  // Recompute the time-of-day food advice and "next" whenever the app comes back to the foreground.
  useEffect(() => {
    const on = () => { if (document.visibilityState === 'visible') tick(x => x + 1); };
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  const update = (w: ActiveWorkout) => { setActive(w); saveActive(w); };
  const start = (sess: SessId) => {
    if (active && !window.confirm(`Discard the ${sessName(active.sess)} workout in progress and start ${sessName(sess)}?`)) return;
    const s = sessionById(sess)!;
    // Deload week: half the sets on gym sessions (ticks like the warm-up stay whole). Extras are skipped in a deload anyway.
    const deload = !isExtra(sess) && deloadDay() !== null;
    const n = (e: Ex) => (deload && e.log !== 'tick' ? deloadSets(plannedSets(e)) : plannedSets(e));
    update({ sess, start: Date.now(), ex: s.exercises.map(e => ({ id: e.id, sets: Array.from({ length: n(e) }, () => ({ kg: '', reps: '', done: false })) })), ...(sess === 'bag' ? { cls: currentClass() } : {}), ...(deload ? { deload: true } : {}) });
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
    // A finished home class brings up the next of the four.
    if (active.sess === 'bag' && result.ex.length) setClass((active.cls ?? currentClass()) + 1);
    setSaved(result.ex.length ? result : null); setRated(null);
    setActive(null); window.scrollTo(0, 0);
  };
  // Home's Start button: /programs?tab=plan&start=push. Used once, then dropped from the address so Back or a refresh never restarts it.
  const wanted = params.get('start');
  useEffect(() => {
    if (!wanted) return;
    setParams({ tab: 'plan' }, { replace: true });
    if (!loadActive() && sessionById(wanted as SessId)) start(wanted as SessId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);
  const inWorkout = !!active && !hidden && tab === 'plan';
  // A workout finished today means today is done: point at the next session. Lifts logged by hand in the
  // tracker (no finished workout) keep today's session highlighted, since you may still be mid-session.
  const finishedToday = loadHistory().some(x => x.d === localDay() && !isExtra(x.sess));
  const focus = next.doneToday && !finishedToday ? next.doneToday : next.sess;

  return (
    <main data-skin={skin('bat')} className={`min-h-screen bg-transparent text-white pb-24 ${bat ? '' : 'bg-gradient-to-b from-orange-950/30 via-transparent to-transparent'}`}>
      {bat && <SkinBackdrop kind="bat" />}
      <div className={`max-w-2xl mx-auto px-5 ${bat || inWorkout ? '' : 'pt-6'}`}>
        {/* A workout takes the whole screen: no header, tabs or tab bar until Hide or Finish. */}
        {inWorkout ? null : bat
          ? <BatHero title="GYM" subtitle="Push · Pull · Shoulders · Legs · rest · Chest, Back & Arms · rest." />
          : <SectionHeader icon={Dumbbell} title="Gym"  />}

        {!inWorkout && <TabBar tabs={GROUPS} active={group.id} onChange={g => setTab(lastSub[g] ?? GROUPS.find(x => x.id === g)!.subs[0].id)} />}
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
                {saved.sess === 'bag' && saved.cls !== undefined && (
                  <div className="mt-2 rounded-lg bg-black/25 px-3 py-2" data-testid="rate-class">
                    <p className="text-[10px] font-black uppercase tracking-wider text-emerald-300/80 mb-1.5">How was class {saved.cls + 1}? Be honest — technique, not effort</p>
                    {rated
                      ? <p className="text-xs text-gray-300">{rated === 'sloppy' ? `Class ${saved.cls + 1} comes up again next time — same combos until they're clean.` : `Next time: class ${(saved.cls + 1) % HOME_CLASSES.length + 1}, ${HOME_CLASSES[(saved.cls + 1) % HOME_CLASSES.length].name}.`}</p>
                      : <div className="grid grid-cols-3 gap-1.5">
                          {([['sharp', 'Sharp', 'Combos clean, faults fixed'], ['ok', 'OK', 'Mostly there'], ['sloppy', 'Sloppy', 'Repeat this class']] as const).map(([k, l, d]) => (
                            <button key={k} onClick={() => { rateClass(saved.d, saved.cls!, k); setRated(k); }} data-rate={k}
                              className={`rounded-lg px-2 py-1.5 text-left border ${k === 'sloppy' ? 'border-amber-400/30 bg-amber-500/10' : 'border-emerald-400/30 bg-emerald-500/10'}`}>
                              <span className="block text-xs font-bold text-gray-100">{l}</span><span className="block text-[10px] text-gray-400">{d}</span>
                            </button>
                          ))}
                        </div>}
                  </div>
                )}
                {saved.prs.map(p => <p key={p} className="text-xs text-amber-200 mt-1 flex items-center gap-1.5"><Trophy size={12} /> New best — {p}</p>)}
                {!isExtra(saved.sess) && <div className="mt-2 rounded-lg bg-black/25 px-3 py-2" data-testid="next-weights">
                  <p className="text-[10px] font-black uppercase tracking-wider text-emerald-300/80 mb-1">Next {sessName(saved.sess)}: weight and reps</p>
                  {saved.ex.map(x => {
                    const def = ALL_EXERCISES.find(e => e.id === x.id);
                    const a = def ? suggest(def, latestBodyweight() ?? 80) : null;
                    if (!a) return null;
                    return (
                      <div key={x.id} className="py-1.5 border-t border-white/5 first:border-0">
                        <p className="text-[13px] font-semibold text-gray-100">{x.name}</p>
                        <p className="text-xs flex justify-between gap-3 tabular-nums">
                          <span className="text-gray-500 min-w-0">{setsText(x.sets, def!)}</span>
                          <span className={`flex-shrink-0 font-bold ${a.dir === 'up' ? 'text-emerald-300' : a.dir === 'down' ? 'text-amber-300' : 'text-orange-200'}`}>→ {targetText(def!, a).full}{a.dir === 'up' ? ' ↑' : a.dir === 'down' ? ' ↓' : ''}</span>
                        </p>
                      </div>
                    );
                  })}
                </div>}
                <p className="text-[11px] text-gray-400 mt-1.5">These are pre-filled next time. Next session: {SESSION_NAME[next.sess]}.</p>
                <button onClick={() => setSaved(null)} className="mt-2 text-xs font-bold text-emerald-200">OK</button>
              </div>
            )}
            <DeloadCard onChange={() => tick(x => x + 1)} />
            <Label>{next.doneToday && !finishedToday ? 'Today' : next.rest ? (next.doneToday ? 'Done today. Rest tomorrow, then' : 'Rest day. Next workout') : finishedToday ? 'Done today. Next workout' : 'Next workout'}</Label>
            <SessionCard key={`next-${focus}`} s={sessionById(focus)! as Session<SessId>} idx={CYCLE.indexOf(focus) + 1} isNext today={focus === next.doneToday} onStart={() => start(focus)} />
            <EatToday setTab={setTab} />
            <CycleCard next={next} finishedToday={finishedToday} onKb={() => tick(x => x + 1)} />
            <WeekPlan />

            <Label>All workouts</Label>
            {SESSIONS.map((s, i) => s.id !== focus && <SessionCard key={s.id} s={s} idx={i + 1} isNext={false} onStart={() => start(s.id)} />)}
            {EXTRAS.map(s => <SessionCard key={s.id} s={s} isNext={false} onStart={() => start(s.id)} />)}

            <Label>Guides</Label>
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

            <FoldLines testid="playbook-fold" title="Abs, fat loss, muscle and strength — the playbook" tag="The abs routine, how the recomp works, what builds muscle and strength, realistic targets" items={PLAYBOOK} />
            <FoldLines testid="reps-fold" title="Sets, reps and how to do them" tag="By goal — explosive, strength, muscle, abs, prehab — and what each tag means" items={[...SETS_BY_GOAL, ...HOW_REPS]} />
            <FoldLines testid="warmup-fold" title="Warm-up sets" tag="The ramp before a heavy lift, feeder sets, throws and sprints" items={WARMUP_SETS} />
            <FoldLines testid="before-fold" title="Before you train — pre-workout food" tag="What to eat 1-2 hours and 30 minutes before, caffeine, creatine, water" items={BEFORE_TRAINING} />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-4" data-testid="progression">
              <h3 className="font-bold text-orange-300">How your weights go up</h3>
              <p className="text-[13px] text-gray-400 leading-relaxed mt-1">
                Every exercise has a rep range. Keep the weight until <span className="text-gray-100 font-semibold">every set hits the top</span> of the
                range, still 1-2 reps short of failure — then add the smallest jump (2.5kg on dumbbells, 2.5-5kg on a stack or bar) and start again at the bottom. Until then, add one rep to your lowest set each time. If that jump is big for the weight, the app first asks for a rep or two past the top, so you land in the range instead of under it.
              </p>
              <p className="text-[13px] text-gray-400 leading-relaxed mt-1.5">
                Type what you <span className="text-gray-100 font-semibold">actually</span> lifted, because the next session is built from it. If a set shows the weight is well off, the app moves your next set too. Three weeks away from a lift and it eases you back in. If your gym's jumps are different, set them under ⓘ on the exercise. Typed something wrong? Track → History → Fix a number.
              </p>
              <div className="mt-2.5 rounded-lg bg-black/25 divide-y divide-white/5">
                <p className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-gray-500">Example — your incline, 4-6 reps</p>
                {PROGRESSION_EXAMPLE.map(([w, sets, verdict]) => (
                  <div key={w} className="px-3 py-1.5 grid grid-cols-[3.2rem_1fr] gap-2 text-[12px]">
                    <span className="text-gray-500 font-semibold">{w}</span>
                    <span><span className="text-gray-200 tabular-nums">{sets}</span><span className="block text-[11px] text-orange-200/90">{verdict}</span></span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">Pull-ups and the trap bar work the same way at 3-5. After a jump you may land under the range — keep the weight and add a rep each time; it only drops 10% if a session adds no reps. You never have to work this out — the grey numbers in a workout already do it. Throws, sprints and jumps don't use this: keep the implement the same and chase speed.</p>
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
            <StrengthTargets />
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
              Hard sets per muscle per 7-day round (a helper muscle counts half): biceps 16.5, triceps 16, lats 15, mid back 14.5, rear delts 13.5, chest 13,
              side delts 14, abs 13.5, hamstrings 10, quads 10, glutes 8, front delts 9 (all from pressing), calves 3; traps 8 from the T-bar row, carries and the trap bar. Doing 2 sets of everything halves all of it.
            </p>
          </div>
        )}
        {tab === 'history' && <div className="fade-up"><WorkoutHistory /></div>}
        {tab === 'physique' && <div className="fade-up"><BodyScan /><Physique embedded /></div>}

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
      {!inWorkout && <BottomNav onResume={() => { setHidden(false); setTab('plan'); window.scrollTo(0, 0); }} />}
    </main>
  );
}
