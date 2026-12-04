import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Dumbbell, RotateCw, Play, Trophy } from 'lucide-react';
import LiftTracker, { LIFTS, latestBodyweight } from '../components/LiftTracker';
import WorkoutSession from '../components/WorkoutSession';
import WorkoutHistory from '../components/WorkoutHistory';
import { loadActive, saveActive, clearActive, finishWorkout, loadHistory, volume, duration, mmss, type ActiveWorkout, type SavedWorkout } from '../lib/workouts';
import BulkCheck from '../components/BulkCheck';
import BulkMealPlan from '../components/BulkMealPlan';
import Plan from './Plan';
import FoodLog from './FoodLog';
import Physique from './Physique';
import BottomNav from '../components/BottomNav';
import { SectionHeader, TabBar, OneThing } from '../components/Hud';
import { BatHero, SkinBackdrop, skinsOn } from '../components/Skins';
import { skin } from '../lib/themes';
import { SESSIONS, RULES, plannedSets, type Ex, type Session } from '../data/gymPlan';
import { nextSession, SESSION_NAME, localDay, type Sess } from '../lib/cycle';

/*
 * Gym, condensed (2026-12): four tabs. ★ Plan is the cycle — Push → Pull →
 * Shoulders & Arms → Legs, legs once a week — with one card per session (tap an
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

function ExRow({ e, i }: { e: Ex; i: number }) {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(o => !o)} className="w-full text-left px-4 py-2.5 block">
      <div className="flex items-baseline gap-3">
        <span className="text-orange-500/70 font-black text-[11px] w-4 flex-shrink-0">{i + 1}</span>
        <span className="flex-1 min-w-0 text-[13px] text-gray-200">
          {e.name}
          {e.heavy && <span className="ml-1.5 text-[9px] font-black uppercase tracking-wider text-red-300/90 bg-red-500/10 rounded px-1 py-0.5">heavy</span>}
        </span>
        <span className="text-[11px] font-bold text-orange-400/90 flex-shrink-0">{e.sets}</span>
      </div>
      {open && (
        <div className="pl-7 pt-1.5 space-y-1">
          <p className="text-xs text-gray-400 leading-relaxed"><span className="text-emerald-300/80 font-semibold">How: </span>{e.how}</p>
          <p className="text-xs text-gray-500 leading-relaxed"><span className="text-orange-300/80 font-semibold">Why: </span>{e.why}</p>
        </div>
      )}
    </button>
  );
}

function SessionCard({ s, isNext, today, onStart }: { s: Session; isNext: boolean; today?: boolean; onStart: () => void }) {
  const [open, setOpen] = useState(isNext);
  return (
    <div className={`bg-[#111] border rounded-2xl overflow-hidden ${isNext ? 'border-orange-400/45' : 'border-white/8'}`} data-session={s.id}>
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left">
        <span className="min-w-0">
          <span className="block font-black text-gray-100">
            {s.name}{isNext && <span className="ml-2 text-[10px] font-black uppercase tracking-wider text-orange-300 bg-orange-500/15 rounded-full px-2 py-0.5 align-middle">{today ? 'today' : 'next'}</span>}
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
            <p className="text-[11px] text-gray-500 mt-2">{s.note} Tap an exercise for how and why.</p>
          </div>
          <div className="divide-y divide-white/5 border-t border-white/5">
            {s.exercises.map((e, i) => <ExRow key={e.name} e={e} i={i} />)}
          </div>
        </>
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
  const [active, setActive] = useState<ActiveWorkout | null>(loadActive);
  const [hidden, setHidden] = useState(false);
  const [saved, setSaved] = useState<SavedWorkout | null>(null);
  const [, tick] = useState(0);
  useEffect(() => { if (!active || !hidden) return; const t = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(t); }, [active, hidden]);
  const update = (w: ActiveWorkout) => { setActive(w); saveActive(w); };
  const start = (sess: Sess) => {
    if (active && !window.confirm(`Discard the ${SESSION_NAME[active.sess]} workout in progress and start ${SESSION_NAME[sess]}?`)) return;
    const s = SESSIONS.find(x => x.id === sess)!;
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
    const s = SESSIONS.find(x => x.id === active.sess)!;
    const meta = Object.fromEntries(s.exercises.map(e => [e.id, { name: e.name, log: e.log, unit: e.unit }]));
    const tracked = Object.fromEntries(LIFTS.map(l => [l.id, { bw: l.bw }]));
    setSaved(finishWorkout(active, meta, tracked, latestBodyweight() ?? 80));
    setActive(null); window.scrollTo(0, 0);
  };
  const inWorkout = !!active && !hidden && tab === 'plan';
  // A workout finished today means today is done: point at the next session. Lifts logged by hand in the
  // tracker (no finished workout) keep today's session highlighted, since you may still be mid-session.
  const finishedToday = loadHistory().some(x => x.d === localDay());
  const focus = next.doneToday && !finishedToday ? next.doneToday : next.sess;

  return (
    <main data-skin={skin('bat')} className={`min-h-screen bg-transparent text-white pb-24 ${bat ? '' : 'bg-gradient-to-b from-orange-950/30 via-transparent to-transparent'}`}>
      {bat && <SkinBackdrop kind="bat" />}
      <div className={`max-w-2xl mx-auto px-5 ${bat ? '' : 'pt-6'}`}>
        {bat
          ? <BatHero title="GYM" subtitle="Push → Pull → Shoulders → Legs, on repeat." />
          : <SectionHeader icon={Dumbbell} title="Gym" subtitle="Push → Pull → Shoulders → Legs, on repeat" />}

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
            <span className="text-sm font-bold text-emerald-200">Workout in progress · {SESSION_NAME[active.sess]}</span>
            <span className="text-xs text-emerald-300 tabular-nums">{mmss((Date.now() - active.start) / 1000)} · Resume</span>
          </button>
        )}

        {inWorkout && active && <WorkoutSession w={active} update={update} onFinish={finish} onDiscard={discard} onMinimise={() => setHidden(true)} />}

        {/* ===== THE PLAN ===== */}
        {tab === 'plan' && !inWorkout && (
          <div className="fade-up space-y-3" data-testid="gym-plan">
            {saved && (
              <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4" data-testid="summary">
                <p className="font-black text-emerald-200">Workout saved — {SESSION_NAME[saved.sess]}</p>
                <p className="text-xs text-gray-300 mt-1">{duration(saved.end - saved.start)} · {Math.round(volume(saved)).toLocaleString()} kg lifted · {saved.ex.reduce((t, e) => t + e.sets.length, 0)} sets</p>
                {saved.prs.map(p => <p key={p} className="text-xs text-amber-200 mt-1 flex items-center gap-1.5"><Trophy size={12} /> New best — {p}</p>)}
                <p className="text-[11px] text-gray-400 mt-1.5">Main lifts are in the tracker, with next session&apos;s weights. Next time: {SESSION_NAME[next.sess]}.</p>
                <button onClick={() => setSaved(null)} className="mt-2 text-xs font-bold text-emerald-200">OK</button>
              </div>
            )}
            <div className="bg-gradient-to-br from-orange-500/15 to-[#111] border border-orange-500/35 rounded-2xl p-4" data-testid="cycle">
              <p className="font-black text-orange-300 flex items-center gap-2"><RotateCw size={15} /> The cycle</p>
              <p className="text-lg font-black text-white mt-1">Push → Pull → Shoulders &amp; Arms → Legs → repeat</p>
              <p className="text-[13px] text-gray-400 leading-relaxed mt-1.5">
                Whenever you train, do the next one. Legs only once a week and never the day before kickboxing — if it comes
                round early, skip to Push. Usual week: Mon Push · Tue kickboxing · Wed Pull · Thu Shoulders · Fri Legs ·
                Sat bag rounds or catch-up (optional) · Sun rest.
              </p>
              <p className="text-[13px] text-orange-100 mt-2.5 bg-black/25 rounded-lg px-3 py-2" data-testid="next-up">
                <span className="font-bold">{next.doneToday ? (finishedToday ? `Done today: ${SESSION_NAME[next.doneToday]} ✓` : `Today: ${SESSION_NAME[next.doneToday]} — logging`) : `Next: ${SESSION_NAME[next.sess]}`}</span>
                {next.doneToday && <span className="block text-[12px] text-orange-200/80">Next time: {SESSION_NAME[next.sess]}</span>}
                <span className="block text-[11px] text-gray-400 mt-0.5">{next.why}</span>
              </p>
            </div>

            {SESSIONS.map(s => <SessionCard key={s.id} s={s} isNext={s.id === focus} today={focus === next.doneToday} onStart={() => start(s.id)} />)}

            <Lines title="How to run it" items={RULES} />
            <p className="text-[11px] text-gray-500 px-1 leading-relaxed">
              Kickboxing on Tuesday is your conditioning. Technique for every punch and kick: Combat → Striking.
            </p>
          </div>
        )}

        {/* ===== TRACK ===== */}
        {tab === 'bulk' && (
          <div className="fade-up space-y-3">
            <OneThing points={[
              'Log every working set — the tracker tells you next session\'s weight and keeps the cycle in order.',
              'Weigh in 3-4 mornings a week. Not gaining = not growing: eat more before changing anything else.',
            ]} />
            <LiftTracker />
            <BulkCheck />
            <Lines title="The bulk in six lines" items={[
              ['Target', 'The Hemsworth build: about 92-98kg lean, 84-88cm waist, 41-43cm arms at 6ft 4. Years, not months — tall frames take longer to fill.'],
              ['Rate', 'Gain 0.1-0.35kg a week. Faster is mostly fat, and it shows on your face first.'],
              ['Eat for the day', 'Protein 1.6-2.2g per kg every day. Kickboxing +500-800 kcal; a big night out, a proper protein meal before you go. Food → Meal plan has the 3,400 kcal week.'],
              ['Stuck lifts', 'Almost always food first, then sleep, then effort. The tracker flags any lift that stops moving.'],
              ['Rock hard when you tense', 'Muscle size + being lean (12-14%) + practising the squeeze: squeeze at the top of size reps and flex the muscle 10-20s after the set.'],
              ['Keep your jawline', 'If it softens, do a 4-6 week mini-cut 400-500 kcal under maintenance with the same lifting, then bulk again.'],
            ]} />
            <p className="text-[11px] text-gray-500 px-1 leading-relaxed">
              Sets per muscle per week, as written: chest 10, quads & glutes 9, back 8, side delts 7, front delts 7, rear delts 6,
              biceps 6, triceps 6 — plus everything the compounds add. Doing 2 sets of everything halves all of it.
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
