import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Shield, Swords, Hand, AlertTriangle, Target, Users, Zap, ChevronDown } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import { SectionHeader, TabBar, OneThing } from '../components/Hud';
import { STRIKING, COMBAT_POWER, STREET_ESCAPES } from '../data/docNotes';
import { STRIKE_FIX, STRIKE_POWER_LEAKS, STRIKE_GUARD, PUNCHES, KICKS, KNEE_QUESTION, HOOK_WRIST, SPEED, RESEARCH, STRIKE_PLAN, HIP_ROTATION, HIP_DRILLS, MOVEMENT, POWER_SPEED_DRILLS, TWO_SESSIONS, FROM_THE_GREATS, ELBOWS, DEFENCE, REACH, HIP_FLEX, STRIKER_TAKEDOWNS } from '../data/strikeManual';
import KickboxingDays from '../components/KickboxingDays';
import FightFocus from '../components/FightFocus';
import Videos from '../components/Video';
import { MANUAL_VIDEOS, SHIN_VIDEOS, type VidSet } from '../data/videos';
import { HIT_COURSE, SHIN_WEEKS, SHIN_RULES } from '../data/hitHarder';

type Tab = 'focus' | 'manual' | 'fundamentals' | 'striking' | 'hips' | 'takedowns' | 'ground' | 'chokes' | 'drills' | 'strategy' | 'gym' | 'tough';

// Twelve pages in six tabs: a group with several pages shows a second pill
// switch. ?tab= still takes the page id, so old links land exactly.
type Group = 'focus' | 'stand' | 'grapple' | 'drills' | 'iq' | 'body';
const GROUPS: { id: Group; label: string; subs: { id: Tab; label: string }[] }[] = [
  { id: 'focus', label: '★ This Session', subs: [{ id: 'focus', label: 'This Session' }] },
  { id: 'stand', label: 'Striking', subs: [{ id: 'manual', label: 'Every strike' }, { id: 'fundamentals', label: 'Stance & basics' }, { id: 'striking', label: 'Striking' }, { id: 'hips', label: 'Hips & power' }] },
  { id: 'grapple', label: 'Grappling', subs: [{ id: 'takedowns', label: 'Takedowns' }, { id: 'ground', label: 'Ground' }, { id: 'chokes', label: 'Submissions' }] },
  { id: 'drills', label: 'Drills', subs: [{ id: 'drills', label: 'Drills' }] },
  { id: 'iq', label: 'Fight IQ', subs: [{ id: 'strategy', label: 'Strategy' }] },
  { id: 'body', label: 'Body', subs: [{ id: 'gym', label: 'Strength & Power' }, { id: 'tough', label: 'Toughness' }] },
];
const TAB_IDS = GROUPS.flatMap(g => g.subs.map(x => x.id));
const groupOf = (t: Tab) => GROUPS.find(g => g.subs.some(x => x.id === t))!;
// The Arts page was cut; old links land on Strategy.
const resolveTab = (t: string | null): Tab | null => (t === 'arts' ? 'strategy' : t && (TAB_IDS as string[]).includes(t) ? (t as Tab) : null);


function Tldr({ points }: { points: string[] }) {
  return <OneThing points={points} />;
}

function Step({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-full bg-red-500/10 border border-red-500/25 flex items-center justify-center flex-shrink-0 text-red-400 font-bold text-xs mt-0.5">
        {n}
      </div>
      <div>
        <p className="font-semibold text-sm text-gray-200">{title}</p>
        <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function Technique({ name, tag, steps, keyDetail }: {
  name: string; tag: string; steps: { title: string; desc: string }[]; keyDetail: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-[#111] border border-white/8 rounded-2xl overflow-hidden press">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-5 py-4 text-left">
        <div>
          <p className="font-bold text-gray-100">{name}</p>
          <p className="text-xs text-red-400/70 mt-0.5">{tag}</p>
        </div>
        <ChevronDown size={18} className={`text-gray-600 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`collapse-wrap ${open ? 'open' : ''}`}>
        <div className="collapse-inner">
          <div className="collapse-content px-5 pb-5 space-y-3">
            {steps.map((s, i) => <Step key={i} n={i + 1} title={s.title} desc={s.desc} />)}
            <div className="bg-red-500/5 border border-red-500/15 rounded-xl px-4 py-3 mt-2">
              <p className="text-xs text-red-300/90"><span className="font-bold">Key detail:</span> {keyDetail}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Block({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div className="bg-[#111] border border-white/8 rounded-2xl p-5">
      <h3 className="font-bold text-gray-100 mb-3">{title}</h3>
      <div className="space-y-3">
        {items.map(([t, d]) => (
          <div key={t}>
            <p className="font-semibold text-sm text-gray-200">{t}</p>
            <p className="text-gray-500 text-sm leading-relaxed">{d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Fold({ title, tag, items, vids }: { title: string; tag: string; items: [string, string][]; vids?: VidSet }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-[#111] border border-white/8 rounded-2xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-5 py-4 text-left">
        <div>
          <p className="font-bold text-gray-100">{title}</p>
          <p className="text-xs text-red-400/70 mt-0.5">{tag}</p>
        </div>
        <ChevronDown size={18} className={`text-gray-600 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`collapse-wrap ${open ? 'open' : ''}`}>
        <div className="collapse-inner">
          <div className="collapse-content px-5 pb-5 space-y-3">
            {open && <Videos set={vids} mirror />}
            {items.map(([t, d]) => (
              <div key={t}>
                <p className="font-semibold text-sm text-gray-200">{t}</p>
                <p className="text-gray-500 text-sm leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The order to learn hard strikes in: one lesson at a time, a coach first, then the reps. */
function HitHarder() {
  const [open, setOpen] = useState(0);
  return (
    <div className="bg-[#111] border border-red-500/30 rounded-2xl p-4" data-testid="hit-harder">
      <h3 className="font-black text-white text-lg">Hit harder: learn it in this order</h3>
      <p className="text-[13px] text-gray-400 leading-snug mt-1 mb-3">One lesson a week. Watch it, do the reps, move on when you pass the test.</p>
      <div className="space-y-1.5">
        {HIT_COURSE.map((l, i) => (
          <div key={l.title} className="rounded-xl bg-white/[0.04]">
            <button onClick={() => setOpen(o => (o === i ? -1 : i))} aria-expanded={open === i} className="w-full flex items-center gap-3 px-3 py-3 text-left">
              <span className="w-7 h-7 rounded-full bg-red-500/20 text-red-200 flex items-center justify-center text-[13px] font-black flex-shrink-0">{i + 1}</span>
              <span className="flex-1 min-w-0 text-[14px] font-bold text-gray-100 leading-snug">{l.title}</span>
              <ChevronDown size={16} className={`text-gray-500 flex-shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && (
              <div className="px-3 pb-3 space-y-2">
                <Videos set={l.vids} mirror={i > 0} />
                {([['Feel', l.feel], ['Reps', l.reps], ['Pass', l.pass]] as const).map(([k, v]) => (
                  <p key={k} className="text-[13px] text-gray-300 leading-relaxed"><span className="font-bold text-white">{k}: </span>{v}</p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The week-by-week shin build on his freestanding bag. */
function ShinPlan() {
  return (
    <div className="bg-[#111] border border-red-500/30 rounded-2xl p-4" data-testid="shin-plan">
      <h3 className="font-black text-white text-lg">Your 12-week shin plan</h3>
      <p className="text-[13px] text-gray-400 leading-snug mt-1 mb-3">Two sessions a week on your bag, at least 48 hours apart. Kicks in the home class or at kickboxing count towards the number.</p>
      <Videos set={SHIN_VIDEOS} />
      <div className="mt-3 divide-y divide-white/[0.07]">
        {SHIN_WEEKS.map(([w, n, how]) => (
          <div key={w} className="py-2.5 flex gap-3">
            <span className="w-[88px] flex-shrink-0 text-[13px] font-bold text-white">{w}</span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-red-200">{n}</span>
              <span className="block text-[13px] text-gray-400 leading-snug">{how}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 space-y-1.5">
        {SHIN_RULES.map(([t, d]) => <p key={t} className="text-[13px] text-gray-400 leading-relaxed"><span className="font-semibold text-gray-100">{t}: </span>{d}</p>)}
      </div>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, sub }: { icon: typeof Shield; title: string; sub?: string }) {
  return (
    <div className="mb-4 mt-8 first:mt-0">
      <div className="flex items-center gap-2">
        <Icon size={18} className="text-red-400" />
        <h2 className="text-lg font-black">{title}</h2>
      </div>
      {sub && <p className="text-gray-500 text-sm mt-1">{sub}</p>}
    </div>
  );
}

export default function Combat() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => resolveTab(params.get('tab')) ?? 'focus');
  // Follow ?tab= changes while already on this page (links between its own
  // tabs), not just on first mount.
  useEffect(() => {
    const t = resolveTab(params.get('tab'));
    if (t) setTab(t);
  }, [params]);
  const group = groupOf(tab);
  // Reopening a group returns to the page you last had open in it.
  const [lastSub, setLastSub] = useState<Partial<Record<Group, Tab>>>({});
  useEffect(() => { setLastSub(m => ({ ...m, [groupOf(tab).id]: tab })); }, [tab]);

  return (
    <main className="min-h-screen bg-transparent bg-gradient-to-b from-red-950/40 via-transparent to-transparent text-white pb-24">
      <div className="max-w-2xl mx-auto px-5 pt-6">
        <SectionHeader icon={Swords} title="Combat" subtitle="One focus per session · striking · grappling · fight IQ" />

        <TabBar tabs={GROUPS} active={group.id} onChange={g => setTab(lastSub[g] ?? GROUPS.find(x => x.id === g)!.subs[0].id)} />
        {group.subs.length > 1 && (
          <div className="flex gap-1.5 -mt-2 mb-5 overflow-x-auto scrollbar-hide" role="tablist">
            {group.subs.map(x => (
              <button key={x.id} role="tab" aria-selected={tab === x.id} onClick={() => setTab(x.id)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all ${tab === x.id
                  ? 'bg-red-400/15 border-red-300/50 text-red-100'
                  : 'bg-transparent border-white/10 text-gray-500 hover:text-gray-300'}`}>
                {x.label}
              </button>
            ))}
          </div>
        )}

        {/* ============ THIS SESSION ============ */}
        {tab === 'focus' && (
          <div className="fade-up space-y-3">
            <OneThing points={[
              'One thing per session. Say it before every round, check it after, and log it here. Nailed it moves you on; anything else repeats it.',
              'Seventeen focuses in order — defence first, then offence, then fight IQ. One a week through kickboxing is about four months.',
            ]} />
            <FightFocus />
            <p className="flex items-start gap-2 text-[11px] text-amber-200/70 leading-relaxed px-1">
              <AlertTriangle size={12} className="text-amber-400 flex-shrink-0 mt-0.5" />
              Learn the techniques in this section live with a coach and willing partners. Drill chokes slowly and tap early. Outside the gym, walking away is always the win.
            </p>
          </div>
        )}

        {/* ============ FUNDAMENTALS ============ */}
        {tab === 'fundamentals' && (
          <div className="fade-up stagger space-y-3">
            <OneThing points={["Stance and base first: feet shoulder-width, weight on the balls, chin down, hands up.", "Everything else in fighting is built on not being off-balance."]} />
            <SectionTitle icon={Shield} title="Stance & Base" sub="Everything in fighting is built on stance. Get this wrong and nothing else works." />
            <Technique name="Fighting Stance" tag="The foundation of striking and takedown defence"
              steps={[
                { title: 'Feet shoulder-width, staggered', desc: 'Lead foot pointing at opponent, rear foot at ~45°. Weight 50/50 on the balls of your feet — never flat-footed, never crossing your feet when you move.' },
                { title: 'Knees soft, hips under you', desc: 'A slight bend loads your legs like springs. Standing tall = easy to knock over and slow to react.' },
                { title: 'Hands up, elbows in', desc: 'Rear hand glued to your cheek, lead hand at eyebrow height. Elbows tucked to protect the body. Chin down — look through your eyebrows.' },
                { title: 'Move in steps, not jumps', desc: 'Push off the foot opposite your direction: going forward = push rear foot, lead foot steps first. Feet never come together.' },
              ]}
              keyDetail="Chin down + hands up is 80% of not getting knocked out. Film yourself shadowboxing — everyone drops their hands when they get tired without noticing." />
            <button onClick={() => setTab('manual')} className="w-full text-left bg-[#111] border border-red-500/30 rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
              <span>
                <span className="block text-sm font-bold text-red-300">Every punch and kick — for power and speed</span>
                <span className="block text-[11px] text-gray-500 mt-0.5">Jab to head kick, step by step: the sequence, the power, the speed, the fault and the drill. Plus hook wrist pain and the knee-raise question.</span>
              </span>
              <ChevronDown size={16} className="text-red-300 -rotate-90 flex-shrink-0" />
            </button>
            <Technique name="Defence: Blocking, Slipping, Frames" tag="Getting hit less is a skill you drill"
              steps={[
                { title: 'Block', desc: 'Tight guard, forearms take the shot, eyes stay open on the target. Don\'t reach for punches — that opens the door.' },
                { title: 'Slip', desc: 'Small bend of knees + rotation moves your head off the centre line. Slip outside their jab (to your lead side) so you\'re safe from the cross.' },
                { title: 'Frame & clinch', desc: 'When overwhelmed, step IN with forearm frames to their neck/biceps and tie up. Being chest to chest kills their punching power.' },
                { title: 'Circle out, never straight back', desc: 'Backing up in a straight line is how people get finished. Angle off after defending.' },
              ]}
              keyDetail="After every combination you throw, expect a counter — hands come back before you admire your work." />
            <SectionTitle icon={Zap} title="The Clinch" sub="Where striking becomes wrestling. Control the head and the arms and you control the fight." />
            <Technique name="Collar Tie & Underhooks" tag="Clinch control basics"
              steps={[
                { title: 'Collar tie', desc: 'Cup the back of their head (not the neck) with your hand, elbow heavy on their chest/collarbone. Snap their head down — where the head goes, the body follows.' },
                { title: 'Underhook', desc: 'Slide your arm under theirs and lift, hand on their back/shoulder blade. One underhook = takedowns and knees. Double underhooks = you own their hips.' },
                { title: 'Fight for inside position', desc: 'Whoever has hands/arms inside wins the clinch. Swim your arms in — pummel — instead of pulling from outside.' },
                { title: 'Head position', desc: 'Your forehead on their temple or chin over their shoulder — your head is a third hand. Never let your head hang low and loose in front of them.' },
              ]}
              keyDetail="If they get double underhooks on you: drop your hips back, get your own overhooks tight (whizzer), and fight your hips away from theirs immediately." />
          </div>
        )}

        {/* ============ TAKEDOWNS ============ */}
        {tab === 'takedowns' && (
          <div className="fade-up stagger space-y-3">
            <OneThing points={["Level change, penetrate, finish through them — not at them.", "Sprawl and whizzer are the two defences to own first."]} />
            <SectionTitle icon={Target} title="Takedowns" sub="Level change → penetration step → finish through them, not into them." />
            <Technique name="Double Leg" tag="The highest-percentage takedown in MMA"
              steps={[
                { title: 'Set it up', desc: 'Never shoot from far away with no setup. Jab or feint high so their hands rise, or shoot as THEY punch (their hips are square and their mind is elsewhere).' },
                { title: 'Level change', desc: 'Bend your KNEES, not your back — drop your hips so your head is at their chest height. Back stays straight, eyes up.' },
                { title: 'Penetration step', desc: 'Deep step with your lead foot between their feet. Your head goes to the OUTSIDE of their body (head on the wrong side = guillotine).' },
                { title: 'Hands behind the knees', desc: 'Wrap both hands behind their knees/thighs, chest tight to their thighs, pull their legs toward you as you drive.' },
                { title: 'Drive at an angle', desc: 'Run through them at 45° — turn the corner as you drive. Straight-forward pushing gets sprawled on; angles put them down.' },
              ]}
              keyDetail="Posture at the moment of contact decides everything: straight back, head up, hips underneath you. If your head is down and your butt is up, you get guillotined or flattened." />
            <Technique name="Single Leg" tag="More available, works great against taller opponents"
              steps={[
                { title: 'Snatch the lead leg', desc: 'Level change and shoot to their LEAD leg — both hands clasped behind their knee, head tight to their ribs on the inside or outside.' },
                { title: 'Stand up with it', desc: 'Lift their leg and trap it between your thighs or hold it high on your hip. Their balance is now on one leg.' },
                { title: 'Finish 1 — Run the pipe', desc: 'Head pressure into their chest/ribs, big circular steps toward their trapped-leg side, drive down at 45°. They fall because they can\'t hop and post.' },
                { title: 'Finish 2 — Lift and turn', desc: 'Elevate the leg high, sweep their standing leg with your foot, or turn the corner and trip them backwards.' },
              ]}
              keyDetail="Never stay static holding a single — every second you hold without finishing they're attacking your neck. Move your feet the moment you have the leg." />
            <Technique name="Body Lock Takedown" tag="Best option against bigger, stronger opponents"
              steps={[
                { title: 'Get chest to chest', desc: 'From the clinch, pummel for double underhooks and clasp your hands behind their back (palm-to-palm grip).' },
                { title: 'Hips in, squeeze', desc: 'Pull their hips onto yours and squeeze the lock tight so there\'s zero space. Your head on the side you\'ll trip toward.' },
                { title: 'Trip', desc: 'Step your leg outside behind their leg (outside trip) and drive over it, or block their foot and turn them over your hip.' },
                { title: 'Land on top', desc: 'Follow them down chest-first into side control — don\'t launch them and let go.' },
              ]}
              keyDetail="This beats bigger people because it's leverage, not strength: their leg is blocked so their size becomes the reason they fall harder." />
            <Technique name="Foot Sweeps & Trips" tag="Low-effort takedowns off the clinch"
              steps={[
                { title: 'Inside trip', desc: 'From a collar tie + underhook, step your foot INSIDE behind their lead leg, hook their calf, and drive forward with your whole body.' },
                { title: 'Outside foot sweep', desc: 'As they step, sweep their foot in the direction it\'s already moving with the sole of your foot — timing beats power.' },
                { title: 'Snap down', desc: 'Not a trip but a gift: violently snap their head down with the collar tie as they push into you — many people face-plant or give up the front headlock.' },
              ]}
              keyDetail="All sweeps work off THEIR movement. Push them so they push back, then sweep into the direction of their push." />
            <Fold title="Takedowns for a striker" tag="Rules, catch-and-sweep, clinch dumps, strike-to-shot, takedowns for a tall fighter" items={STRIKER_TAKEDOWNS} />
            <SectionTitle icon={Shield} title="Takedown Defence" sub="You can't strike if you can't stay standing." />
            <Technique name="The Sprawl" tag="The answer to every shot"
              steps={[
                { title: 'Feet back, hips down', desc: 'The instant they change level, throw BOTH legs back and drop your hips heavy onto their shoulders/head.' },
                { title: 'Head control', desc: 'Force their head down and crossface (forearm across their face) so they can\'t see or drive.' },
                { title: 'Circle behind', desc: 'Keep hips heavy, circle to their back, and either take the back or disengage and stand up.' },
              ]}
              keyDetail="Sprawl on their FIRST movement, not when their hands touch your legs — by then it's late. Distance and a stiff jab prevent most shots before they start." />
          </div>
        )}

        {/* ============ GROUND ============ */}
        {tab === 'ground' && (
          <div className="fade-up stagger space-y-3">
            <OneThing points={["Position before submission: back, mount, side control, guard — in that order of value.", "Escape first, then attack. Hip escapes are the most important movement on the ground."]} />
            <SectionTitle icon={Users} title="Positional Hierarchy" sub="Ground fighting is a ladder. Position before submission — always." />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-5">
              <div className="space-y-2 text-sm">
                {[
                  ['Back control', 'Best position in fighting. Hooks in, chest glued to their back, seatbelt grip.'],
                  ['Mount', 'Sitting on their torso, knees pinched. Huge strikes and arm attacks.'],
                  ['Side control', 'Chest on chest, past their legs. Heavy pressure, sets up mount.'],
                  ['Half guard (top)', 'One leg trapped. Flatten them, free the leg, pass.'],
                  ['Guard (their legs around you)', 'Neutral-ish. They can attack; posture up and pass.'],
                  ['Bottom of everything', 'Bad. Frame, make space, get to your feet or recover guard.'],
                ].map(([pos, note], i) => (
                  <div key={pos} className="flex items-start gap-3">
                    <span className="text-red-400 font-black text-xs mt-1">{i + 1}</span>
                    <div><span className="font-bold text-gray-200">{pos}</span> <span className="text-gray-500">— {note}</span></div>
                  </div>
                ))}
              </div>
            </div>
            <Technique name="Passing the Guard" tag="Getting past their legs"
              steps={[
                { title: 'Posture first', desc: 'In their closed guard: back straight, head up, hands on their hips/chest. Broken posture = you\'re in triangle/armbar range.' },
                { title: 'Open the guard', desc: 'Stand up inside their guard (knee wedged under their tailbone) and push their knee off to break the ankles open.' },
                { title: 'Knee cut', desc: 'Slice your knee across their thigh to the mat while pinning their other leg, chest heavy, and slide through to side control.' },
                { title: 'Or pressure pass', desc: 'Stack their knees to their chest, walk around the legs with your hips low and heavy. Slow, crushing, works on everyone.' },
              ]}
              keyDetail="Control their hips OR their shoulders at all times while passing — if both are free they just re-guard." />
            <Technique name="Escaping Bad Positions" tag="Frames, hips, and patience"
              steps={[
                { title: 'Under mount — trap and roll', desc: 'Trap their arm (grab wrist and pin it), trap their foot on the same side with yours, bridge HARD over that shoulder and roll into their guard.' },
                { title: 'Under mount — elbow escape', desc: 'Frame on their hips, bridge to make space, shrimp your hips out and drag your knee through to recover guard.' },
                { title: 'Under side control', desc: 'Forearm frame across their neck, other frame on their hip. Bridge, shrimp away, insert your knee between you.' },
                { title: 'Standing back up', desc: 'Technical stand-up: post on one hand and the opposite foot, kick the free leg back through, stand in stance with hands up. Never turn your back to crawl away.' },
              ]}
              keyDetail="Escapes run on bridging and shrimping (hip escapes). Drill 50 shrimps as a warm-up every session — hips win ground fights, not arms." />
            <Technique name="Ground Striking (Top)" tag="Ground and pound with control"
              steps={[
                { title: 'Base before punches', desc: 'Every strike you throw loosens your control — keep your hips heavy and legs wide. If you feel them escaping, stop hitting and re-pin.' },
                { title: 'Short and sharp', desc: 'From mount/side control: short elbows and hammer fists beat wild swings. Pin one of their arms, hit the open side.' },
                { title: 'Posture snaps', desc: 'In their guard, don\'t brawl — posture up out of their grip first, pin their hips, then strike. Punching with broken posture gets you submitted.' },
              ]}
              keyDetail="The threat of strikes makes people give up their arms and neck — hit to make them defend, then take the submission they hand you." />
          </div>
        )}

        {/* ============ CHOKES/SUBS ============ */}
        {tab === 'chokes' && (
          <div className="fade-up stagger space-y-3">
            <OneThing points={["Drill slowly with a willing partner and tap early — chokes can cause real injury.", "Rear naked choke and guillotine first. Learn the escapes as you learn the attack."]} />
            <div className="bg-red-500/5 border border-red-500/20 rounded-xl px-4 py-3 flex items-start gap-2.5">
              <AlertTriangle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-200/80 leading-relaxed">
                Blood chokes cause unconsciousness in seconds and can cause real harm. Only drill with a trained partner who taps,
                release INSTANTLY on the tap, and never hold a choke on someone who's out. This is gym knowledge, not a party trick.
              </p>
            </div>
            <SectionTitle icon={Hand} title="Chokes" sub="Blood chokes close the carotid arteries at the sides of the neck — squeeze the sides, not the windpipe." />
            <Technique name="Rear Naked Choke (RNC)" tag="The king of submissions — from back control"
              steps={[
                { title: 'Get the back properly', desc: 'Chest glued to their back, both feet hooked inside their thighs (or body triangle). Seatbelt grip: one arm over their shoulder, one under their armpit, hands clasped at their chest.' },
                { title: 'Slide the choking arm', desc: 'Your top arm slides across their neck until your ELBOW lines up with their chin — their trachea sits in the crook of your elbow, your forearm and bicep on the carotids.' },
                { title: 'Lock it', desc: 'Choking hand grabs your other bicep; that free hand slides behind their head (palm on their skull, not grabbing hair).' },
                { title: 'Finish', desc: 'Squeeze elbows together, expand your chest, pull them back into you. Pressure comes from the squeeze of the whole arm loop — not from yanking backwards on the throat.' },
              ]}
              keyDetail="Fight the HANDS before the neck: control their wrists so they can't peel your grip. The choke is finished before your arms move — it's finished when your chest is glued to their back." />
            <Technique name="Guillotine" tag="Punishes bad takedowns and low heads"
              steps={[
                { title: 'Catch the head', desc: 'When their head ducks (during their shot, or off your snap-down), wrap your arm around their neck — blade of the wrist under the chin, tight to the throat.' },
                { title: 'Lock the grip', desc: 'Clasp your hands (high-elbow/arm-in variations exist; start with the basic ten-finger grip), their head trapped against your ribs.' },
                { title: 'Hips in, or guard closed', desc: 'Standing: push your hips forward and arch. On the ground: close your guard around their torso, stretch them out and lift your wrist into the neck as your elbows drop.' },
              ]}
              keyDetail="Squeeze up and in toward your own chest with the wrist blade — pulling their head down just stacks them safely. If they jump to the opposite side, let go and take top position." />
            <Technique name="Triangle Choke" tag="Choking with your legs from guard"
              steps={[
                { title: 'One arm in, one arm out', desc: 'The setup: their right arm is inside your legs, their left is out (or vice versa). Break their posture down.' },
                { title: 'Leg over the shoulder', desc: 'Shoot your leg over the shoulder of their OUT-arm side, lock your ankle under your other knee (figure four around their neck + their trapped arm).' },
                { title: 'Adjust the angle', desc: 'Cut your body to 45° (grab your shin, swing your hips), pull their trapped arm across their own neck.' },
                { title: 'Finish', desc: 'Pull the head down, squeeze knees together, lift hips. Their own shoulder closes one artery; your thigh closes the other.' },
              ]}
              keyDetail="No angle, no choke. If you're square-on to them it just feels tight but never finishes — cut the angle first, then squeeze." />
            <SectionTitle icon={Hand} title="Joint Locks" sub="Slower and more controllable than chokes — apply gradually, always." />
            <Technique name="Armbar from Mount/Guard" tag="Hyperextends the elbow — tap early"
              steps={[
                { title: 'Isolate one arm', desc: 'From mount: they push you off their chest — hug that arm to YOUR chest, thumb pointing up.' },
                { title: 'Swing the leg over', desc: 'Turn perpendicular, knees pinched around the arm, swing your leg over their face, and sit back close to their shoulder.' },
                { title: 'Finish', desc: 'Knees squeezed, their thumb up, lift your hips into the elbow gently. It takes tiny movements — this is why control matters.' },
              ]}
              keyDetail="Butt close to their shoulder and knees pinched tight — the space between your hips and their shoulder is exactly the space they'll use to escape." />
            <Technique name="Kimura" tag="Shoulder lock from everywhere"
              steps={[
                { title: 'Grab the wrist', desc: 'Grab their wrist with your same-side hand (e.g., your left on their right wrist).' },
                { title: 'Figure four', desc: 'Your other arm threads over their arm and under, grabbing YOUR OWN wrist. Their arm is now bent at 90°.' },
                { title: 'Rotate', desc: 'Pin their wrist toward their back like turning a steering wheel behind them, keeping their elbow tight to your chest.' },
              ]}
              keyDetail="Works from guard, side control, north-south and against single-leg attempts. Keep their arm bent at 90° — a straight arm becomes a different (weaker) attack." />
          </div>
        )}

        {/* ============ STRATEGY ============ */}
        {/* ============ STRIKING — mechanics, defence, footwork, home sessions ============ */}
        {tab === 'manual' && (
          <div className="fade-up stagger space-y-3" data-testid="strike-manual">
            <OneThing points={STRIKE_FIX} />
            <div className="bg-[#111] border border-red-500/30 rounded-2xl p-4 space-y-3" data-testid="two-sessions">
              <KickboxingDays />
            </div>
            <Fold title="1-to-1 + group each week — how to grow fastest" tag="Learn in the 1-to-1, rep it in group, 15 minutes at home between" items={TWO_SESSIONS} />
            <HitHarder />
            <Block title="Why the power is not there — most likely first" items={STRIKE_POWER_LEAKS} />
            <Fold title="How to actually rotate your hips" tag="The engine behind every punch and kick — step by step" items={HIP_ROTATION} vids={MANUAL_VIDEOS['Hip rotation']} />
            <Fold title="Hip rotation drills — 5 minutes" tag="Do them before every session and at home" items={HIP_DRILLS} />
            <Fold title="The guard — hands high and why they drop" tag="Rear hand on the cheek, elbows on the ribs, chin down" items={STRIKE_GUARD} />
            <Fold title="Movement — footwork that puts you in range" tag="Step-drag, in and out, angles, kicking range" items={MOVEMENT} vids={MANUAL_VIDEOS.Movement} />
            <Fold title="Use your reach — the how (195cm)" tag="Your range, punching long, the long guard, the pull counter" items={REACH} />
            <SectionTitle icon={Hand} title="Punches" sub="Orthodox stance (left foot forward). Southpaw: mirror everything." />
            {PUNCHES.map(g => <Fold key={g.title} title={g.title} tag={g.tag} items={g.items} vids={MANUAL_VIDEOS[g.title]} />)}
            <Fold title="Hook hurting your wrist? The fix" tag="It is the wrist bending at impact — eight things that stop it" items={HOOK_WRIST} vids={MANUAL_VIDEOS.Wraps} />
            <SectionTitle icon={Zap} title="Kicks, knees and elbows" sub="The hip turns over; the leg just follows it." />
            <Fold title="Lift the knee first? The answer, kick by kick" tag="No on the roundhouse; yes on the teep, knees and head kick" items={KNEE_QUESTION} />
            {KICKS.map(g => <Fold key={g.title} title={g.title} tag={g.tag} items={g.items} vids={MANUAL_VIDEOS[g.title]} />)}
            {ELBOWS.map(g => <Fold key={g.title} title={g.title} tag={g.tag} items={g.items} vids={MANUAL_VIDEOS[g.title]} />)}
            <SectionTitle icon={Shield} title="Defence" sub="Every attack and its answer — then how to drill it." />
            {DEFENCE.map(g => <Fold key={g.title} title={g.title} tag={g.tag} items={g.items} vids={MANUAL_VIDEOS[g.title]} />)}
            <Fold title="Tips from the greats — Bas Rutten and co." tag="Liver shot, breathing, call-outs, Dutch combos, angles — written for a southpaw" items={FROM_THE_GREATS} />
            <SectionTitle icon={Target} title="Speed, the research, and putting it into class" />
            <Fold title="Power and speed drills" tag="Singles, speed bursts, snap rounds, kick drills" items={POWER_SPEED_DRILLS} />
            <Fold title="How to get faster" tag="Relaxed, no telegraph, snap back, read the chest" items={SPEED} />
            <Fold title="What the research says" tag="Power comes from the ground up — and relaxing makes you faster" items={RESEARCH} />
            <Block title="Putting it into class" items={STRIKE_PLAN} />
            <p className="text-[11px] text-gray-500 px-1">The gym side — throws, jumps and the heavy lifts that raise your power ceiling — is in Body → Strength &amp; Power and your Gym plan.</p>
          </div>
        )}

        {tab === 'striking' && (
          <div className="fade-up stagger space-y-3">
            <OneThing points={[
              'Power is relaxed rotation from the floor up: feet grip, hips start, shoulder follows, arm stays loose until the snap.',
              'Hands back to the cheek and chin tucked after every shot. Look at their chest, not their hands.',
              'Footwork rule: push off the foot opposite to the direction you are going. One foot at a time, never cross.',
            ]} />
            {STRIKING.map(g => <Fold key={g.title} title={g.title} tag={g.tag} items={g.items} />)}
          </div>
        )}

        {tab === 'hips' && (
          <div className="fade-up stagger space-y-3">
            <OneThing points={["Punches start at the rear hip. Turn it and the power arrives; arm-only shots are weak.", "On the ground, your hips are the lever: escape with them, pressure with them."]} />
            <SectionTitle icon={Zap} title="Using your hips" sub="The one thing that separates people who look like they know what they're doing from people who don't." />

            <div className="bg-gradient-to-br from-red-500/12 to-[#111] border border-red-500/25 rounded-2xl p-5">
              <h3 className="font-black text-red-300 mb-2">One principle, two completely different jobs</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                In striking, your hips are an <span className="text-gray-200 font-semibold">engine</span> — they rotate to
                generate speed that travels out through your fist or shin. In grappling, your hips are a
                <span className="text-gray-200 font-semibold"> lever and a wedge</span> — they create space, deny space,
                and act as the fulcrum you throw or sweep someone around. Same joint, opposite instructions. People who
                are strong but feel ineffective are almost always doing one of these with their arms instead.
              </p>
            </div>

            <SectionTitle icon={Target} title="Boxing and striking — the hip as an engine" />

            <button onClick={() => setTab('manual')} className="w-full text-left bg-[#111] border border-red-500/30 rounded-2xl px-4 py-3">
              <span className="block text-sm font-bold text-red-300">How to rotate your hips for punches and kicks →</span>
              <span className="block text-[11px] text-gray-500 mt-0.5">Step by step, per strike, with drills — in Striking → Every strike.</span>
            </button>

            <Fold title="Hips in defence and movement" tag="Where most people forget the hips exist entirely" items={[
              ['Slipping is a hip movement', 'A slip is a small hip rotation that moves your head off the centre line, not a lean or a duck with the neck. Rotating from the hips keeps your feet under you and — crucially — leaves you loaded to counter. Leaning takes you off balance and gives you nothing back.'],
              ['Rolling under hooks', 'Bend the knees, rotate the hips, and travel in a U-shape under the punch, coming up on the other side already turned into your counter. If the movement happens above the waist, you end up dipping your head forward into knees and uppercuts.'],
              ['Pivoting off the line', 'Every pivot is driven by the hips turning the whole body around the lead foot. This is how you create angles rather than backing straight up — and backing straight up is how people get walked down and hit.'],
              ['Level changes come from the hips and knees', 'Drop by bending the knees and sitting the hips, keeping the chest tall. Bending at the waist to change level puts your head down in front of you, which is a guillotine or a knee waiting to happen.'],
              ['Absorbing body shots', 'Turning the hip slightly into an incoming body shot lets you take it on a braced oblique instead of an exposed liver. Small rotation, big difference.'],
            ]} />

            <SectionTitle icon={Users} title="Grappling — the hip as a lever, a wedge and a weapon" />

            <Fold title="Hip escapes — the single most important movement in grappling" tag="Shrimping, and why it is the answer to being on the bottom" items={[
              ['What it actually is', 'On your side, frame against them, post a foot, push off the floor and drive your HIPS away from them — not your shoulders. Almost every escape from bottom (mount, side control, knee-on-belly) is this movement plus a detail.'],
              ['Hips move first, shoulders follow', 'The most common error is pushing with the arms and dragging the hips along. Arms are a frame that creates the gap; hips are what travel through it. If your shoulders move and your hips do not, you have gone nowhere and burnt energy.'],
              ['Get on your side, always', 'You cannot move flat on your back — a flat person is a pinned person. Turning onto your side is the precondition for every escape, and it is the position you should return to by default any time you are underneath.'],
              ['Small repeated escapes beat one giant one', 'A few inches at a time, taken repeatedly, beats an explosive bridge-and-scramble that gasses you. Grappling from bottom is patient inch-work.'],
              ['Drill it daily', 'Ten minutes of shrimps, bridges and technical stand-ups on your floor at home compounds faster than almost anything else you can do without a partner. The full solo routine is in the Drills tab.'],
            ]} />

            <Fold title="Bridging and hip heists — generating force from your back" tag="How a smaller person moves a bigger one" items={[
              ['The bridge (upa)', 'Feet planted close to your hips, drive through the HEELS and throw your hips as high as possible, turning toward one shoulder. Your hips and legs are the strongest thing you own — this is why a bridge can move someone far heavier than a bench press ever could.'],
              ['Bridge into space, not into them', 'A bridge straight up just lifts them and sets them back down. A bridge angled toward a direction where they have no post is what takes them over. Trap their arm and leg on that side first, or you are just doing hip thrusts under a person.'],
              ['The hip heist', 'From bottom, post on one hand and the opposite foot, then whip your hips through underneath you to turn onto your knees or come to your feet. The movement that gets you up without giving up your back.'],
              ['Combine, do not repeat', 'Bridge to make them post their weight one way, then shrimp the other way. Attacking twice in the same direction is how you get flattened; the bridge creates the reaction that makes the shrimp work.'],
              ['Train the bridge in the gym', 'End-range hip extension under load is the bridging pattern: glute bridges in the daily routine and the trap bar on leg day build it; here is where it gets used.'],
            ]} />

            <Fold title="Hip pressure on top — being heavy without being strong" tag="Why some training partners feel like a car is parked on you" items={[
              ['Weight goes through the hips, not the arms', 'In side control, drop your hips low and drive them into them while your chest pins their far shoulder. People who post on their hands to hold position are holding themselves UP, which makes them feel light and gives away leverage.'],
              ['Hips down, toes on the mat, drive', 'Sprawled legs, hips low, weight going forward and down through your hip bones. This is the difference between being on top of someone and being on top of someone in a way they cannot breathe under.'],
              ['Kill the hips to kill the escape', 'Every bottom escape starts with them moving their hips. Control their hips — with a knee, a hip-to-hip connection, a cross-face that stops them turning — and their escapes stop working before they start.'],
              ['Guard passing is a hip battle', 'Passing is about getting your hips past their hips while stopping them from re-inserting a knee or a foot in the gap. Pressure passing keeps hips low and connected; speed passing gets hips around the outside. Both are decided at hip level, not by hand fighting.'],
              ['Mount: hips forward and low', 'Climb the hips high toward their armpits and grip with the knees. High mount takes their escape leverage away entirely; sitting back on the hips with your weight over your feet gives them room to bridge.'],
              ['Hip-to-hip in the clinch', 'Getting your hip inside and under theirs is what makes throws and trips available. Whoever has the lower, more connected hip usually wins the exchange — this is the whole game in judo and greco.'],
            ]} />

            <Fold title="Hips in takedowns and the clinch" tag="Where the hip is the fulcrum you throw around" items={[
              ['Level change with the hips, chest up', 'Drop your hips by bending the knees, keep the chest tall, then drive the hips FORWARD through them on the penetration step. Everything about a double leg is hip drive; the arms are only there to hold on to what your hips already moved.'],
              ['Finish through, not into', 'The finish is your hips driving through their centre while your feet keep moving. Stopping the hips and pulling with the arms is why takedowns stall against resisting opponents.'],
              ['Hip in for throws', 'Hip throws, uchi mata and harai goshi all work by getting your hip lower than theirs and beneath their centre of mass, then rotating. If your hip is behind or beside them instead of under them, you are lifting with your back — which is both weak and how backs get hurt.'],
              ['The sprawl is a hip drop', 'Hips down and back hard, legs kicked out behind, weight through the hips onto their head and shoulders. Sprawling with the chest while the hips stay high does nothing — they simply drive under you.'],
              ['Hip control in the clinch', 'Underhooks let you control their hips at range. An underhook plus a lowered hip is the setup for most of the clinch offence in MMA — and denying theirs is most of the defence.'],
            ]} />

            <Fold title="Hip flexibility for kicking" tag="Test it, a 5-min warm-up, a 10-min stretch, and making the range usable" items={HIP_FLEX} />

            <Block title="How to actually train this" items={[
              ['Solo, daily, 10 minutes', 'Shrimps, bridges, technical stand-ups, hip heists. Free, no partner, and it builds the hip-first default that everything else depends on.'],
              ['On the bag, one round of hips only', 'Cross and lead hook only, watching the heel spin on every rep. No combinations, no speed — just the rotation, until it stops feeling like a thing you have to remember.'],
              ['Positional sparring from bottom', 'Start under side control or mount and try only to escape. It forces hip movement under real resistance, which is the only place it becomes reflex.'],
              ['Film it side-on', 'Both striking and grappling. You cannot feel a flat rear heel or a shoulder-led shrimp, but you can see both instantly.'],
              ['Mobility matters here', 'Restricted hip internal and external rotation limits both the punch and the guard. Ninety-ninety hip switches, cossack squats and deep squat holds, five minutes daily — Gym → Daily routine has the routine.'],
              ['The strength that supports it', 'The sprints, explosive pull-ups and trap bar in Gym → ★ Plan are the gym side of this page — this tab is the technique, that is the engine.'],
            ]} />
          </div>
        )}

        {tab === 'drills' && (
          <div className="fade-up stagger space-y-3">
            <OneThing points={["Shadowbox 3 rounds a day. It is the highest-value thing you can do alone.", "Drill slowly and perfectly, then add speed. Sloppy fast reps build sloppy fighters."]} />
            <SectionTitle icon={Target} title="Technique drills" sub="How the technique in the other tabs actually gets into your body. Solo, on the bag, and with a partner." />

            <div className="bg-gradient-to-br from-red-500/12 to-[#111] border border-red-500/25 rounded-2xl p-5">
              <h3 className="font-black text-red-300 mb-2">The rule that decides whether drilling works</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Reps do not make permanent — <span className="text-gray-200 font-semibold">correct reps against progressively
                more resistance</span> make permanent. Mindless volume on a bag or a compliant partner builds a technique
                that evaporates the moment someone fights back. Every drill below has a stated intent and a way to add
                resistance. One focus per round, corrected between rounds, is worth more than an hour of freestyling.
              </p>
            </div>

            <Block title="Shadowboxing — the highest-value thing you can do alone" items={[
              ['Do it with an opponent in your head', 'The single difference between useful and useless shadowboxing. Picture a specific person at a specific range, react to what they do, and let their reactions dictate yours. Flailing at air builds bad habits at speed.'],
              ['Round 1 — footwork only', 'No punches. Move in, out and at angles, pivot off the lead, cut angles off the rear. Feet only, checked in a mirror or on film for whether they ever cross or go flat.'],
              ['Round 2 — one technique, 50+ reps', 'The thing you were worst at this week. Jab only, or double jab-cross, or level change to shot. Slow at first, speed as it cleans up.'],
              ['Round 3 — defence and counters', 'Slip, roll, catch, frame, then counter immediately. React to imagined attacks so the defensive movement always ends in an offensive one, because that is the habit you want in a fight.'],
              ['Round 4 — free, at fight pace', 'Everything, at intent, with clean breathing. Exhale on every strike.'],
              ['Film one round a week', 'On your phone, side-on. You will see three things you cannot feel: your chin lifting, your hands dropping on the way back, and your feet stopping when you punch. That is a full month of corrections in ninety seconds of footage.'],
            ]} />

            <Block title="Bag work — protocols, not just hitting" items={[
              ['Heavy bag — power rounds', '3 min: single hard shots with full sequencing and full reset between them. Hit through the bag, not at it. Feel the rear heel spin and the floor drive. Quality over quantity: 30 genuinely hard, correct shots beats 300 arm punches.'],
              ['Heavy bag — volume rounds', '3 min: combinations at 70%, continuous movement, never square up. This is conditioning that is also skill work — the specific quality that keeps your output up in round three.'],
              ['Double-end bag — timing and accuracy', 'The best solo tool for timing, because it moves unpredictably and punishes a lazy guard by hitting you back. Jab, slip, counter. 10 minutes here does more for accuracy than an hour on the heavy bag.'],
              ['The bag does not teach distance', 'A bag never moves away or hits back, so range and timing must be built with a partner or a double-end bag. This is why bag-only fighters look sharp on pads and get outboxed in sparring.'],
              ['Kick and knee rounds', 'Round kicks with the shin, turning the standing foot fully so the hip clears. Check that you return to stance every time rather than admiring the kick — the return is the part that gets punished.'],
              ['Wall drills for elbows and clinch strikes', 'Elbows and short knees into pads or a wall pad at close range, from a real clinch position with the head controlled, not standing off it.'],
            ]} />

            <Block title="Wrestling drills you can do alone" items={[
              ['Penetration step — 3×20 each side', 'From stance: level change with the CHEST UP, drive the lead knee down and forward between their feet, back knee follows, stand up through them. Do it slowly and correctly first. This one movement is most of a double leg and most of a single.'],
              ['Sprawl reps — 3×15', 'Hips down and back, legs kicked out behind, chest pressure onto the imagined head. Then immediately circle to an angle rather than staying square. Sprawls that stop at the sprawl teach you to survive, not to counter.'],
              ['Shot-to-sprawl — 3×10', 'Alternate: shoot, recover, sprawl, recover. This is the actual rhythm of a wrestling exchange and it is also brutal conditioning that costs no equipment.'],
              ['Stand-ups and hip heists — 3×10 each side', 'From bottom: post, frame, hip heist to your feet without turning your back. The most under-drilled skill in MMA, and the one that decides whether being taken down costs you a round.'],
              ['Wall or dummy shots', 'A grappling dummy or a padded wall lets you drill the finish, not just the entry. If you have neither, drill the entry on air, but be aware the finish is the part you are missing.'],
              ['Duck-unders and arm drags on a post', 'A door frame or heavy bag works as a stand-in for a body. Arm drag, duck under, take the back position. Reps here transfer directly to the clinch.'],
            ]} />

            <Block title="Ground solo drills — 10 minutes daily beats an hour weekly" items={[
              ['Shrimping / hip escapes — 3×10 each side', 'The single most important solo movement in grappling. On your side, frame, push off the floor and move your hips AWAY. Almost every escape from bottom is this movement.'],
              ['Bridging — 3×10 each side', 'Drive through the heels, lift the hips high, turn to the shoulder. Combine with a shrimp for the full upa escape from mount.'],
              ['Technical stand-up — 3×10 each side', 'Post on one hand and the opposite foot, hips up, sweep the leg through, stand facing them. How you get up in a fight without giving up your back.'],
              ['Granby rolls and inversions — 3×5', 'Rolling over the shoulder, never the head or neck. Builds the spinal mobility that makes guard retention possible. Start slowly and stop if the neck loads at all.'],
              ['Guard retention drills', 'On your back, legs in the air, moving from one guard position to another continuously for 60 seconds. Unglamorous and directly responsible for not getting passed.'],
              ['Movement flow — 3 min continuous', 'String them together: shrimp, bridge, technical stand-up, sit-through, repeat. Also excellent aerobic work that carries no impact cost.'],
            ]} />

            <Block title="Partner drills — where the real learning happens" items={[
              ['Positional sparring — the most underused tool', 'Start in a specific position (bottom mount, back taken, pressed against the cage) and go live from there, reset on escape or submission. Fixes bad positions vastly faster than free rolling, because free rolling lets you avoid your weaknesses.'],
              ['Constraint games', 'Sparring with an artificial rule: jab only, no hands (kicks and clinch only), one partner attacking and the other only defending, or grappling with one hand behind the back. Constraints force problem-solving that free sparring lets you dodge.'],
              ['Flow rolling at 30%', 'Continuous, cooperative movement with no muscling and no finishing. Builds transitions, timing and volume of exposure without the cost. Most technical improvement in grappling happens here rather than in hard rounds.'],
              ['Pad work with call-outs', 'The holder calls combinations reactively rather than counting out a fixed sequence, and occasionally throws back. Reactive pads train timing; memorised pad combos mostly train pad combos.'],
              ['Takedown entries against light resistance', 'Partner gives 30-50% resistance and is allowed to defend. Ramp the resistance over weeks. A takedown that only works on a compliant partner is not a takedown yet.'],
              ['Timed hard sparring, planned in advance', 'Decide the intensity and the goal BEFORE the round starts, and agree it with your partner. "Rounds where nobody knows the intensity" is how injuries and unnecessary head trauma happen.'],
            ]} />


          </div>
        )}

        {tab === 'strategy' && (
          <div className="fade-up stagger space-y-3">
            <Tldr points={[
              'Avoiding and leaving is the win. Everything tactical here assumes you already failed to leave.',
              'Every opponent type reduces to one question: what range are they dangerous at, and how do you live somewhere else?',
              'In the street, never go to the ground on purpose, assume a second person, and watch the hands.',
            ]} />
            <SectionTitle icon={Target} title="Fighting Bigger & Stronger" sub="Size is real — but it's rented, and technique owns the building." />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-5 space-y-3">
              {[
                ['Never trade power', 'Don\'t stand in the pocket and swing with someone bigger. Stick and move: jab, low kick, angle out. Make them chase.'],
                ['Clinch is your friend, space is theirs', 'Big punchers need room to generate power. Chest-to-chest with underhooks, their size advantage mostly disappears.'],
                ['Take it to the ground on YOUR terms', 'Body lock trips beat explosive double legs against heavier people — you\'re not lifting them, you\'re blocking their leg and steering.'],
                ['Attack the endurance', 'Bigger engines burn more fuel. Body shots, low kicks, constant movement — rounds 2 and 3 are where size becomes a liability.'],
                ['On the ground: never under them', 'Frames early, hips moving, get to your feet fast. Their weight in top position is their best weapon — deny it.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <p className="font-bold text-sm text-gray-200">{t}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
            <SectionTitle icon={Target} title="Fighting Taller Opponents" sub="Their reach only exists at long range. Delete that range." />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-5 space-y-3">
              {[
                ['Two ranges are safe: far out, or chest-to-chest', 'The kill zone is mid-range where their long shots land and yours don\'t. Never linger there.'],
                ['Enter behind something', 'Slip their jab and step in, or enter behind your own jab-cross. Head movement WHILE closing distance, not before.'],
                ['Body and legs first', 'Their head is far away; their lead leg and body aren\'t. Chop the lead leg — a tall fighter with a dead leg loses their jab and their base.'],
                ['Once inside, stay inside', 'Work hooks, uppercuts, knees and trips from the clinch. Resetting to long range restarts their advantage.'],
                ['Takedowns are shorter for you', 'Your level change is naturally deeper. Their long legs are far from their hands — singles on the lead leg are right there.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <p className="font-bold text-sm text-gray-200">{t}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
            <SectionTitle icon={Target} title="Fighting AS the Taller Man" sub="Your height is a weapon system — but only if you fight tall. Every metric, every art." />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-5 space-y-3">
              <p className="font-bold text-sm text-red-300">Boxing tall</p>
              {[
                ['Own the outside — permanently', 'Your jab should be a wall they live behind. Double it, triple it, jab to the chest and shoulder too. If they never get past your jab, the fight is already won.'],
                ['Never fight at THEIR range', 'Shorter opponents want to crowd your chest where your reach is worthless. The moment they close: pivot out, stiff-arm frame, or tie up — never stand and trade in a phone box.'],
                ['Punish every entry', 'They must lunge to reach you — that\'s your money moment. Meet entries with the check hook, straight down the pipe, or a step-back counter. Make closing distance expensive.'],
                ['Uppercuts when they duck in', 'Short fighters enter low. The uppercut is designed for exactly that head position — throw it as they duck, not after they arrive.'],
                ['Fight tall, literally', 'Stand up in your stance, chin down. Tall fighters who crouch to meet opponents donate their reach. Posture IS your range advantage.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <p className="font-semibold text-sm text-gray-200">{t}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
            <div className="bg-[#111] border border-white/8 rounded-2xl p-5 space-y-3">
              <p className="font-bold text-sm text-red-300">Muay Thai tall</p>
              {[
                ['The teep is your jab for legs', 'Push kick to the belly/hip every time they step in — it\'s a range-resetting weapon shorter fighters have no answer to. Snap it from the lead leg constantly.'],
                ['Long knees in the clinch', 'Height = knee leverage. Collar tie with your long frame, posture them down (your height makes the snap-down brutal), and drive knees to the body.'],
                ['Kicks from outside their reach', 'Your round kicks land from distances where their hands can\'t answer. Chop the legs and body from long range; head kicks open up as they slow.'],
                ['Elbows when they finally close', 'Inside range isn\'t lost for you — short elbows down onto entries use your height as an angle. Frame, elbow, exit.'],
                ['Don\'t get swept in the clinch', 'Tall = high centre of gravity. In the clinch keep hips back, base wide, and never let them lock your waist with your feet square.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <p className="font-semibold text-sm text-gray-200">{t}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
            <div className="bg-[#111] border border-white/8 rounded-2xl p-5 space-y-3">
              <p className="font-bold text-sm text-red-300">Grappling & MMA tall</p>
              {[
                ['Sprawl early, sprawl heavy', 'Shorter wrestlers shoot on tall guys all day — their level change is naturally deeper. Your keys: distance + jab so they shoot from too far, then hips-back sprawl with your long legs unreachable.'],
                ['The front headlock is your home', 'Every failed shot under your long frame lands them in your guillotine/anaconda territory. Drill the front headlock series until failed takedowns feel like gifts.'],
                ['Long limbs = submission reach', 'Triangles, armbars from guard, body triangles from the back — your levers close where others can\'t. If you end up on bottom, your guard is more dangerous than most.'],
                ['Knees and frames off the fence', 'In MMA, shorter opponents chain-wrestle against the cage. Underhooks + your height for whizzer leverage, frames on the face, and knees as they drop for legs.'],
                ['Watch the body lock', 'Your long torso is the target — never let them chest-to-chest you with hips connected. Fight the hands BEFORE the lock closes; once it\'s locked, your height works against you.'],
                ['Top game: long-range pressure', 'Knee cut and over-under passes suit long legs; from top your frames pin from distances they can\'t bridge against. Heavy hips, long arms posting — you\'re hard to sweep if you stay wide.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <p className="font-semibold text-sm text-gray-200">{t}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
            <SectionTitle icon={Target} title="Other opponent types" sub="The archetypes you actually meet, and the answer to each." />

            <Fold title="Someone more skilled than you" tag="The hardest problem, and the most useful to solve" items={[
              ['Accept the honest baseline', 'If they are genuinely more skilled, you will probably lose a clean technical exchange. Your goal is not to out-box a better boxer — it is to change the game to one they have practised less. Refusing to accept this is why people lose badly instead of narrowly.'],
              ['Take away their preferred range', 'Every skilled fighter has a range where their skill compounds. A slick boxer wants mid-range; a good grappler wants the clinch. Identify it in the first thirty seconds, then live anywhere else — even if the alternative is less comfortable for you too.'],
              ['Force scrambles and chaos', 'Skill advantages are largest in clean, predictable exchanges and smallest in scrambles. Grip fighting, clinch work, broken rhythm and constant position changes cost them more than they cost you.'],
              ['Volume and pressure over precision', 'You will not out-time them. You can sometimes out-work them. Constant forward pressure with a high guard, body work and clinch entries makes technical fighters uncomfortable and drains the composure their skill depends on.'],
              ['Break the rhythm deliberately', 'Skilled fighters read patterns. Change tempo, throw on odd counts, feint without following, pause mid-combination. Predictability is what they are feeding on.'],
              ['Steal something every round', 'Even in a loss: one clean entry, one takedown, one good exchange. Training with better people is the fastest way to improve, and the correct mindset is data collection, not survival. Ego here costs you years.'],
            ]} />

            <Fold title="Someone smaller and faster" tag="Being the bigger one is its own problem" items={[
              ['Do not chase — cut the ring', 'Chasing a faster person means running into counters all night. Move diagonally to cut off their escape routes rather than following them in a straight line. Take away space, not distance.'],
              ['Make them come to you', 'A jab held out as a wall, feints, and patience. Faster fighters are usually more comfortable initiating; take that away and many of them stall.'],
              ['Your weight is the weapon — use the clinch', 'Chest-to-chest, underhooks, and lean. Speed matters much less at zero distance, and this is where your size actually converts into an advantage instead of just being mass you carry.'],
              ['Expect uppercuts and low entries', 'Smaller fighters come in low and underneath. Keep your elbows in and your chin down, and meet their entries with knees or a frame rather than reaching down for them.'],
              ['Body work, not head hunting', 'Their head is a moving target; their body is not, and it does not move as fast. Body shots also slow legs, which is what their whole game runs on.'],
              ['Do not gas trying to catch them', 'The classic loss for a bigger fighter: three rounds of chasing, empty by round two. Set a pace you can hold and let them come to you.'],
            ]} />

            <Fold title="The aggressive brawler" tag="Wild, forward, hits hard, no defence" items={[
              ['The danger is real even though it is untrained', 'Wild swings from a big committed person hurt, and unpredictability is genuinely hard to read. Do not be dismissive because it is technically bad — untrained aggression has ended plenty of trained fighters.'],
              ['Circle away from the power hand', 'They load one side. Move away from it, not into it. This alone defuses most of the danger.'],
              ['Meet them with straight shots', 'Their punches loop; straight lines get there first. A jab or straight down the middle as they wind up lands before their swing arrives.'],
              ['Or tie them up immediately', 'Clinch, underhooks, walk them to a wall. A brawler with no space and no leverage becomes a much smaller problem, and they usually have no idea what to do there.'],
              ['Let them empty the tank', 'All-out aggression is expensive. If you survive the first thirty to sixty seconds intact, the situation often changes completely.'],
            ]} />

            <Fold title="The wrestler / grappler, and the pure striker" tag="Two opposite problems" items={[
              ['Against a wrestler — the fight starts before the shot', 'Takedown defence is mostly positioning: stay at range or in the clinch, not in the middle. Keep your hips back, chest up, elbows in. React to level changes, not to hand feints.'],
              ['Against a wrestler — punish entries', 'Every shot they miss costs them. Sprawl, front headlock, then knees or a guillotine threat. Make shooting expensive and the frequency drops.'],
              ['Against a wrestler — get up immediately', 'If you are taken down, the priority is standing up, not playing guard. Every second underneath is damage and lost rounds. Wall walks and technical stand-ups are the drills that matter.'],
              ['Against a pure striker — close the distance or take it down', 'Do not stand in their range trading. Level change behind a punch, clinch, and take the fight where their training stops.'],
              ['Against a pure striker — the clinch is the great equaliser', 'Most strikers with no grappling become passengers the moment underhooks are in and their base is broken.'],
              ['The general principle', 'Every specialist has a range where they are dangerous and a range where they are lost. Find the second one and stay there.'],
            ]} />

            <Fold title="Southpaws and the stance problem" tag="Why an orthodox fighter suddenly looks clumsy" items={[
              ['Win the outside foot', 'The whole open-stance game is decided by whose lead foot is on the outside. Get yours outside theirs and your rear hand has a clear line while theirs does not. Lose it and everything they throw arrives first.'],
              ['Circle away from their power hand', 'Against a southpaw that means circling to your left, away from their left cross. Circling the wrong way is the single most common orthodox error and it walks you straight into the shot.'],
              ['The lead hand fight', 'Open stance turns the lead hands into a wrestling match — pawing, parrying, controlling. Whoever controls the other\'s lead hand controls the exchange.'],
              ['Best weapons in open stance', 'Rear straight down the middle, lead hook over their lead hand, and rear low kick to the outside of their lead leg. These are the shots the angle gives you for free.'],
              ['Train it deliberately', 'Ask for southpaw partners on purpose. Most people are bad against southpaws purely from lack of exposure, and that is fixable in weeks rather than years.'],
            ]} />

            <SectionTitle icon={Shield} title="The street — the honest version" sub="Different rules, different stakes, and mostly a different skill set from the gym." />

            <div className="bg-amber-500/8 border border-amber-500/25 rounded-2xl p-5">
              <h3 className="font-black text-amber-300 mb-2">Read this before the tactics below</h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                There is no winning a street fight — there are only degrees of losing. The realistic outcomes are a
                criminal record, a hospital visit, a life-changing head injury from concrete, or a knife you never saw.
                People die from a single punch and an unlucky fall onto a kerb with genuine regularity. Being trained
                changes the odds inside the fight; it changes almost nothing about those consequences, and it can make
                things worse legally because a court may hold a trained person to what they should have known.
                <span className="text-amber-200 font-semibold"> Everything below assumes you have already failed to
                leave, and leaving remains the only actual win.</span>
              </p>
            </div>

            <Fold title="Not being scared — what fear actually is and how to work with it" tag="The part you asked about, and the part nobody explains" items={[
              ['You will not eliminate fear, and you should not want to', 'The adrenaline dump is a physiological response you do not get to switch off. It is also useful — it is speed, strength and pain tolerance being handed to you. The goal is to FUNCTION while afraid, not to feel nothing. Anyone claiming they feel nothing is lying or has a problem.'],
              ['Know what it does to your body so it does not surprise you', 'Tunnel vision, auditory exclusion (you stop hearing things), time distortion, shaking hands, loss of fine motor control, and the legs-like-jelly feeling. All normal, all temporary. Most of the panic in a confrontation is people being frightened BY their own fear response because nobody told them it was coming.'],
              ['Gross motor skills only', 'Fine motor control degrades sharply under adrenaline. Under real stress you get simple, big movements: straight punches, elbows, knees, clinch, sprawl. This is why your training should have a small number of very well-drilled tools rather than a large catalogue.'],
              ['Breathe — the one thing you can consciously control', 'Combat/box breathing: in for four, hold four, out for four, hold four. It genuinely lowers heart rate and restores peripheral vision. Practise it when you are calm so it is available when you are not.'],
              ['The only real cure is exposure', 'Sparring is graduated exposure to the fear of being hit. That is most of its value — far more than the techniques. Someone who has sparred for two years is not braver, they are just no longer surprised. This is why the gym answers the question "how do I stop being scared" better than any mindset content can.'],
              ['Fear of the confrontation, not the fight', 'Most of what people call fear is social: fear of looking weak, of backing down in front of others. That is ego, and it is what actually gets people into fights they could have walked away from. Separating the two is the single most valuable thing on this page.'],
              ['After the adrenaline: the crash', 'Shaking, nausea, exhaustion, sometimes tears, and often a delayed emotional hit hours later. Also normal. If a confrontation genuinely affects you afterwards, that is worth talking to someone about rather than sitting on.'],
            ]} />

            <Fold title="Before it starts — where it is actually won" tag="Awareness, de-escalation, and the exit" items={[
              ['Awareness is 90% of it', 'Most incidents are avoidable minutes before they happen. Head up, phone away in unfamiliar places, notice who is around and where the exits are. Predatory violence selects for distraction and isolation — being visibly aware moves you out of the selection set entirely.'],
              ['The fence — hands up, non-threatening, ready', 'Hands open and up around chest height, palms out, body angled slightly. It looks placating and it is actually a guard, and it maintains the distance you need. Never let someone close inside arm\'s reach while you have your hands down.'],
              ['De-escalate with your ego switched off', 'Calm voice, low tone, no insults, no sarcasm, no staring contest. "You\'re right, my fault, I\'m leaving." Being able to say that in front of other people is the highest form of composure this section describes, and it is far harder than throwing a punch.'],
              ['Watch for the pre-fight tells', 'The distance close, the glance around for witnesses, the shoulders dropping or squaring, the hands hiding or rising, sudden stillness after agitation, the "what did you say?" step in. When those stack up, the decision window is closing.'],
              ['Leave early and unapologetically', 'The moment you feel it turning, go. Not after one more sentence. The chance to leave is a door that closes, and people usually notice it only once it has.'],
              ['Know the UK legal position', 'You may use force that is reasonable in the circumstances as you honestly believed them to be, including pre-emptive force if you genuinely believe an attack is imminent. What you may NOT do is continue once the threat has stopped, or pursue. That distinction — defending versus continuing — is what decides most prosecutions. This is a summary, not legal advice.'],
            ]} />

            <Fold title="If it is genuinely unavoidable" tag="Assuming you cannot leave" items={[
              ['Do not wait to be hit', 'If you have genuinely reached the point where an attack is imminent and there is no exit, waiting to react hands them the first shot. In UK law reasonable pre-emptive force is lawful — the honest framing is that this is a judgement about imminence you have to make and account for.'],
              ['Simple, gross-motor tools only', 'Straight punch, elbow, knee, clinch, and get to a wall. Nothing fine, nothing flashy, nothing that requires the opponent to cooperate. Everything you would do under adrenaline should already be automatic.'],
              ['Do not go to the ground on purpose, ever', 'The ground is the worst place in a street context — concrete, his friends, no referee. Everything you know about the ground should be used to GET UP, not to play guard. This is the single biggest difference between the gym and the street.'],
              ['Assume there is a second person', 'Almost never one-on-one when it matters. Keep moving, never let anyone get behind you, never back yourself into a group. Fighting one person while three watch is a fight you are already losing.'],
              ['Assume a weapon until proven otherwise', 'Watch the hands. A hand that stays hidden, goes to a waistband or pocket, or leads the other person forward is the highest-priority thing in the situation. Against a weapon there is no technique — there is distance, an object between you, and leaving. Anyone teaching you knife disarms as a primary plan is selling you confidence, not safety.'],
              ['The exit is the objective, not the win', 'Create enough space or disruption to leave, then leave. Standing over someone to prove a point is how a self-defence case becomes an assault charge, and how a fight becomes a death.'],
              ['Afterwards', 'Leave the area, call the police yourself first if it was serious — the first person to report is treated very differently from the one who fled — get medical attention for any head impact, and write down what happened while it is fresh. Do not post about it.'],
            ]} />

            <Fold title="Escapes and getting back up" tag="Grabs, takedowns and the ground — only to get out" items={STREET_ESCAPES} />

            <SectionTitle icon={Zap} title="Fight IQ Essentials" />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-5 space-y-3">
              {[
                ['Breathe or die', 'Holding your breath under pressure gasses you in 90 seconds. Exhale on every strike, slow nasal breathing in the clinch and on the ground.'],
                ['First 30 seconds: collect data', 'Are they a southpaw? Do they load the right hand? Do they panic in the clinch? Feints tell you everything before you commit.'],
                ['Damage follows defence', 'The best openings appear right after you make them miss. Slip → counter. Sprawl → front headlock. Block the kick → catch and sweep.'],
                ['Composure is a technique', 'Getting hit, getting swept, being under someone — panic is what finishes you, not the position. Slow exhale, frame, next step.'],
                ['Drill > spar > watch', 'Reps with a partner build the skill, sparring pressure-tests it, and watching breakdowns of real fights builds pattern recognition. All three, weekly.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <p className="font-bold text-sm text-gray-200">{t}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============ GYM ============ */}
        {tab === 'gym' && (
          <div className="fade-up stagger space-y-3">
            <Tldr points={[
              'Power comes from the floor through the hips, not from the arm. Train rotation and the trunk that transmits it.',
              'Get strong (trap bar ~2× bodyweight), then train speed while fresh — never power when tired.',
              'Fight conditioning is mostly aerobic. Zone 2 twice a week does more than more hard intervals.',
              'Neck work three times a week, built slowly. It is protective, not cosmetic.',
            ]} />
            <SectionTitle icon={Zap} title="Force production for fighting" sub="Where power actually comes from, what transfers, and the plan that builds it." />

            <div className="bg-gradient-to-br from-red-500/12 to-[#111] border border-red-500/25 rounded-2xl p-5">
              <h3 className="font-black text-red-300 mb-2">Read this first — the one idea that organises everything</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                You do not punch with your arm, and you do not lift someone with your back. Every hard thing you do in a
                fight is <span className="text-gray-200 font-semibold">force pushed into the floor, passed up through the
                hips and trunk, and delivered out of a limb</span>. That means three separate qualities have to be trained,
                and they are not the same thing: how much force you can produce at all (max strength), how fast you can
                express it (rate of force development), and how well your trunk transmits it instead of leaking it
                (stiffness and anti-rotation). A stronger bench does almost nothing for your cross. A faster hip turn
                through a braced trunk does.
              </p>
            </div>

            <Fold title="The kinetic chain — how a punch actually generates force" tag="The physics, because it changes what you train" items={[
              ['It starts at the floor', 'Ground reaction force. You push into the mat with the rear leg, and the floor pushes back. No floor contact, no power — which is exactly why punches thrown off the back foot, jumping, or while being walked backwards have almost nothing on them.'],
              ['Proximal to distal sequencing', 'Force travels legs → hips → trunk → shoulder → fist, each segment accelerating and then decelerating to pass energy to the next, like a whip. The hand is the last and lightest link. Elite strikers are not stronger in the arm — they sequence better and time the segments so the peaks stack.'],
              ['Rotation is the engine', 'Rear leg drive turns into hip rotation, hip rotation into trunk rotation. The single biggest contributor to cross and hook power is hip and trunk rotational velocity. This is why rotational medicine ball work and anti-rotation core work matter far more for a fighter than crunches ever will.'],
              ['Effective mass — the bit people miss', 'Force at impact depends on the mass BEHIND the fist at the moment of contact. A relaxed arm that stiffens at impact, with the shoulder locked and the whole body connected to the ground, lands vastly heavier than a tense arm thrown at the same speed. This is why "relax, then snap" is coached everywhere: relaxation lets the whip work, and the late stiffening delivers your bodyweight instead of your arm weight.'],
              ['Impulse — force applied over time', 'Takedowns, clinch drives and sweeps are impulse problems, not peak-force problems. You need a big force sustained for a few tenths of a second while your feet keep driving. That is a different quality from a maximal squat, and it is trained with sleds, bear crawls and live drilling against resistance.'],
              ['Why this makes bodybuilding a poor fit', 'Muscle that is not connected to the sequence is dead weight you have to carry and fuel for 15 minutes. Adding size for its own sake costs you conditioning and your weight class. Train the qualities, and let the size arrive as a side effect.'],
            ]} />

            <Fold title="The five qualities that actually transfer" tag="Everything in your programme should be one of these" items={[
              ['1. Maximal strength — the ceiling', 'You cannot express force you cannot produce. Below roughly a 1.5× bodyweight squat or 2× bodyweight trap-bar deadlift, general strength IS your limiting factor and getting stronger will make you a better fighter. Above it, extra maximal strength buys less and less, and the training focus should shift to speed and skill.'],
              ['2. Rate of force development (RFD)', 'How fast you can turn strength on. A fight gives you about 0.1-0.2 seconds to produce force in a punch or a shot — far less time than a heavy squat takes. RFD is trained with intent: light-to-moderate loads moved as fast as humanly possible, jumps, throws, and Olympic-lift derivatives.'],
              ['3. Elastic / reactive strength', 'Your tendons store and return energy. This is what makes level changes, re-shots, scrambles and rebounding footwork cheap instead of exhausting. Trained with plyometrics — pogos, bounds, hurdle hops, depth jumps — and it is the quality most fighters neglect entirely.'],
              ['4. Rotational power and trunk stiffness', 'The transmission. If your trunk gives way under rotation, force generated by the hips never arrives at the fist. Both halves matter: the ability to rotate fast (med ball throws, cable rotations) and the ability to REFUSE to rotate (Pallof, suitcase carries, anti-rotation holds).'],
              ['5. Repeatability — the engine', 'Producing a great punch once is training. Producing it in the last minute of round three is fighting. That is a conditioning quality, and it is trained separately, mostly aerobically, which surprises people who assume fight conditioning means constant suffering.'],
            ]} />

            <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-4">
              <p className="text-gray-300 text-sm font-semibold mb-1.5">The lifting itself lives in the Gym section</p>
              <p className="text-gray-400 text-xs leading-relaxed mb-3">
                There is one gym programme for everything you do — the cycle in Gym → ★ Plan. It already covers
                the maximal strength, the sprints and the explosive pull-ups described above. Running a separate fight
                programme alongside it is how people end up doing eight hard sessions a week and recovering from none
                of them. What follows is only what fighting needs ON TOP of that plan.
              </p>
              <Link to="/programs?tab=plan" className="inline-block text-[11px] font-bold bg-orange-500/10 border border-orange-500/25 text-orange-200 px-3 py-1.5 rounded-full">
                Gym &rarr; ★ Plan
              </Link>
            </div>

            <Block title="The four things to add for fighting" items={[
              ['Neck — 3×/week, and it is not optional', 'Isometric holds in four directions 30s each, then harness or band work 2×15 for flexion, extension and both sides. A stronger neck reduces head acceleration when you get hit, which is the mechanism behind concussion. Build it over months — the neck responds to consistency, not intensity, and aggressive bridging on a fresh neck is how people get hurt.'],
              ['Grip — the clinch decider', 'Fat-bar or towel hangs 3×max, gi or rope pull-ups, plate pinches. Grip ENDURANCE loses more clinch exchanges than grip strength does, so train holds for time rather than heavy singles. Two minutes at the end of your Pull day.'],
              ['Rotational throws — already in your plan', 'The med ball shot-put throw opens Push and the rotational scoop toss opens Chest, Back & Arms: 3 × 3 each side, maximum intent, full rest. Same ball every time — chase speed, not weight.'],
              ['Thoracic mobility — 5 minutes daily', 'Open-books, thread-the-needle, foam roller extensions. Rotation you do not have is force you cannot produce, and a stiff upper back makes the lower back rotate instead — which is how backs get hurt.'],
            ]} />

            <SectionTitle icon={Zap} title="Conditioning — building the engine" sub="Fight conditioning is mostly aerobic. This surprises people who think it should mostly hurt." />

            <Fold title="The energy systems, and what each one is for" tag="Stop doing hard intervals for everything" items={[
              ['Alactic power (0-10s)', 'The explosive burst: a takedown entry, a scramble, a flurry. Trained with 6-10s maximum efforts and LONG rests (60-90s+), never to fatigue. Fatiguing this system trains something else entirely.'],
              ['Glycolytic (10s-2min)', 'The burning, gasping system. The one everyone over-trains because it feels like "real" conditioning. Some exposure is necessary so it does not shock you in a fight, but a lot of it wrecks recovery, blunts strength gains and eats the skill sessions that actually matter. One session a week is usually plenty.'],
              ['Aerobic (everything else)', 'This is the big one. It powers your steady output, and crucially it drives how fast you RECOVER between bursts, within a round and between rounds. Round three is an aerobic problem. Most amateurs are aerobically underdeveloped and try to fix it with more sprints, which makes it worse.'],
              ['Zone 2 — 2-3×/week, 30-60 min', 'Easy running, cycling or rowing at a pace where you could hold a conversation. Boring, and it is the single highest-return conditioning work a fighter can do. It builds the aerobic base without adding fatigue that costs you sparring quality.'],
              ['Hard intervals — 1×/week', '4×4 minutes hard with 3 min easy, or 8-10×1 min hard with 1 min easy. This raises your ceiling. Once a week is enough; twice is usually a recovery problem in disguise.'],
              ['Fight-specific conditioning — 1-2×/week', 'The most transferable version is simply hard rounds of your sport: 5×5 min bag or pad rounds with 1 min rest, or positional grappling rounds starting in bad positions. Same energy demand, and you get skill reps for free.'],
            ]} />

            <SectionTitle icon={Zap} title="The plan" sub="How it fits together across a week and across a camp." />

            <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-4">
              <p className="text-gray-300 text-sm font-semibold mb-1.5">Your weekly schedule lives in Programs, not here</p>
              <p className="text-gray-400 text-xs leading-relaxed mb-3">
                You already run a Push / Pull / Shoulders / Legs / Chest, Back & Arms rotation with throws, sprints, jumps, a heavy hinge,
                carries and neck work built in. Everything above is a set of QUALITIES, and most of them already have a home
                there — so the answer is not a second programme competing with the first. Gym → ★ Plan has the sessions.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link to="/programs?tab=plan" className="inline-block text-[11px] font-bold bg-orange-500/10 border border-orange-500/25 text-orange-200 px-3 py-1.5 rounded-full">
                  Gym &rarr; ★ Plan
                </Link>
              </div>
            </div>

            <Block title="The two rules that decide whether it works alongside the split" items={[
              ['Never lift heavy legs within 48 hours of hard sparring', 'Legs + Speed needs two clear days before anything competitive. This is the constraint that actually shapes the week — arrange everything else around it.'],
              ['Skill first, lifting second, on any shared day', 'If a session and a lift land on the same day, do the technical work fresh and lift after, separated by a few hours where possible. Skill practised tired builds tired-looking skill.'],
            ]} />


            <Block title="Benchmarks — how you know it is working" items={[
              ['Trap bar deadlift 2× bodyweight (3RM)', 'A reasonable general strength ceiling for a fighter. Past this, more maximal strength has diminishing returns and your training time is better spent on speed and skill.'],
              ['Standing broad jump ≥ your height', 'A clean, simple test of horizontal power that needs no equipment. Test it every 6 weeks in the same shoes on the same surface.'],
              ['Rotational med ball throw — track the distance', 'Same ball, same spot, same rules, every 6 weeks, both sides. Improvement here is the closest gym proxy you have for punching power, and a big left-right gap tells you which side to work.'],
              ['10-12 strict bodyweight chin-ups before adding load', 'The entry requirement for weighted work, and a decent proxy for grappling pulling strength.'],
              ['Zone 2 pace at a fixed heart rate', 'Run or row at the same heart rate every few weeks and see if you are covering more distance. Rising output at the same heart rate is aerobic fitness improving, and it is a far better signal than how tired a session made you feel.'],
              ['The honest one — round three', 'Can you still produce technically clean, hard work in the third round of hard sparring? Everything above is a proxy for that. That is the actual test.'],
            ]} />

            {COMBAT_POWER.map(g => <Fold key={g.title} title={g.title} tag={g.tag} items={g.items} />)}
          </div>
        )}

        {tab === 'tough' && (
          <div className="fade-up stagger space-y-3">
            <OneThing points={["Conditioning is gradual adaptation, not damage. More, lighter, over months.", "Never kick trees or hard objects — that is how shins break."]} />
            <SectionTitle icon={Shield} title="Conditioning the body" sub="Shins, forearms, body and hands — what genuinely adapts, what doesn't, and how to do it without wrecking yourself." />

            <div className="bg-gradient-to-br from-red-500/12 to-[#111] border border-red-500/25 rounded-2xl p-5">
              <h3 className="font-black text-red-300 mb-2">What "conditioning" actually is — three real mechanisms, and one myth</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Bone responds to repeated moderate stress by remodelling denser and thicker along the lines of load —
                that is real, it is why experienced kickers have visibly different shins, and it takes
                <span className="text-gray-200 font-semibold"> months to years, not weeks</span>. Nerve endings in
                repeatedly stressed tissue become less sensitive, so the same impact hurts less. And trained muscle,
                braced at the right moment, absorbs and distributes force that would otherwise reach something fragile.
                What does NOT happen is bone becoming immune to breaking, or a body being trainable to shrug off
                anything. Every method below is a slow adaptation with a real injury cost if rushed — and the people who
                rushed it are the ones with permanent nerve damage and arthritis in their forties.
              </p>
            </div>

            <SectionTitle icon={Zap} title="Shin conditioning" />
            <ShinPlan />

            <Block title="How it is actually done" items={[
              ['Kick things, progressively — that is the whole method', 'Heavy bag and Thai pads, with volume and force built up over months. This is how every legitimate Muay Thai camp does it. There is no shortcut and no secret drill; the stimulus is simply repeated moderate impact with enough recovery between sessions for the bone to remodel.'],
              ['Start on soft, move to hard', 'Thai pads and a soft bag first. Only progress to a heavy, firm bag once light work stops being uncomfortable. The 12-week plan above has the numbers.'],
              ['Technique protects the shin more than toughness does', 'Kick with the middle-to-lower shin at an angle, turning the standing foot fully so the hip clears and the shin lands with the whole leg behind it. Kicking with the ankle, the foot, or a square hip is how shins get hurt regardless of conditioning.'],
              ['Rest is where the adaptation happens', 'Bone remodels during recovery, not during impact. Hard shin work needs 48+ hours between sessions. Daily hammering produces microdamage faster than it can be repaired, which is the direct route to a stress fracture.'],
              ['The timeline, honestly', 'Noticeable desensitisation in 2-3 months of consistent work. Meaningful bone adaptation over 1-2 years. Anyone promising conditioned shins in six weeks is describing bruises, not adaptation.'],
            ]} />

            <Block title="What NOT to do — the folklore that injures people" items={[
              ['Do not hit your shins with bats, bottles or rolling pins to "break down" bone', 'This is a persistent myth, often falsely attributed to old Thai practice. Deliberately damaging bone does not build it back stronger in any controlled way — it causes periostitis, bone bruising, permanent nerve damage and stress fractures. The adaptation comes from KICKING, which loads the bone through its whole structure the way it is actually used.'],
              ['Do not kick trees, walls or concrete', 'Same reasoning, worse consequences. No serious camp does this.'],
              ['Sharp, localised or lingering pain is a stop sign', 'Aching after a hard session is normal. A specific painful spot, pain that worsens over days, pain at rest or at night, or pain when you press one point are signs of periostitis or a stress fracture. Stop, rest for weeks not days, and see a doctor if it persists. Training through this is how people lose a year.'],
              ['Numbness is not a trophy', 'Permanently numb shins mean nerve damage, not achievement. Desensitisation should plateau at "this no longer hurts much", not "I cannot feel this limb".'],
              ['Shin guards in sparring are not weakness', 'You cannot condition your way out of a shin-on-shin clash at full power. Guards in sparring are how professionals stay able to train next week.'],
            ]} />

            <SectionTitle icon={Shield} title="The rest of the body" />

            <Fold title="Forearms — for checking and blocking" tag="The most under-trained conditioning" items={[
              ['Why it matters', 'Blocking head kicks and hard hooks with the forearms is standard, and untrained forearms bruise, go numb and stop working within a round. Same adaptation as shins, milder.'],
              ['How', 'Blocking drills with a partner throwing at increasing power onto your guard, and light forearm-to-forearm clashing during pad work. Build over months exactly like shins.'],
              ['Technique first again', 'Take impact on the meat of the forearm with the elbow tight, not on the wrist or the point of the elbow. A well-positioned block hurts far less than a conditioned but badly placed one.'],
            ]} />

            <Fold title="Taking body shots" tag="What is trainable, and what is genuinely not" items={[
              ['Bracing is the trainable part', 'A braced abdominal wall distributes force. An unbraced one lets it reach organs. This is why the timing matters more than the muscle: exhale sharply and brace at the moment of impact, and take it on the obliques or the tensed rectus rather than a soft, inhaling midsection.'],
              ['The muscle itself does adapt', 'Thicker, stronger abdominal and oblique muscle genuinely provides more armour. That is a hypertrophy problem, and the heavy lifts in your Gym plan build it; the loaded crunches in it (Push and Chest, Back & Arms days) add the rest.'],
              ['Progressive body sparring, with a partner', 'Body-shot-only rounds at controlled power, building over months. Medicine ball drops onto a braced midsection are a legitimate old-school method — light ball, controlled height, and never while relaxed or unprepared.'],
              ['What cannot be trained away — say it plainly', 'The liver and the solar plexus are not conditionable in any meaningful sense. A clean liver shot drops trained professionals, and no amount of abdominal work changes that. The answer to body shots is elbows down, hips turned and not being there — defence, not toughness.'],
              ['Never let someone hit you unprepared as a "test"', 'The tensing has to be conscious and timed. Being hit while relaxed is how organs get damaged, and the party-trick version of this has genuinely killed people.'],
            ]} />

            <Fold title="Hands, knuckles and the chin" tag="Where conditioning is mostly the wrong answer" items={[
              ['Hands break easily — that is a technique problem, not a toughness one', 'The boxer\'s fracture (broken fifth metacarpal) comes from landing on the little-finger side with a bent wrist. The fix is wrapping properly, a straight wrist, and landing on the first two knuckles. No amount of conditioning survives bad alignment.'],
              ['Knuckle push-ups — modest and fine', 'On a mat, not concrete. Mildly toughens the skin and trains a straight wrist under load. Harmless and slightly useful.'],
              ['Makiwara and iron-palm work — high risk, low return', 'Traditional striking-post training does thicken tissue, and it also has a well-known association with arthritis and joint damage later in life. For someone training modern combat sports with gloves and wraps, the trade is not worth it.'],
              ['Bare-knuckle reality', 'In a street context the hand is the thing most likely to break, which is exactly why elbows, knees and the clinch matter so much more than punching power there.'],
              ['The chin cannot be conditioned — full stop', 'There is no such thing as training your brain to absorb impact. What genuinely helps is neck strength, which reduces how much your head accelerates when struck — that is in Strength & Power and it is the real version of this idea. Anyone doing drills where they get hit in the head to "toughen up" is accumulating brain injury for nothing, and the evidence on cumulative head impacts is not ambiguous.'],
            ]} />

            <SectionTitle icon={Zap} title="Being solid — the whole-body version" />

            <Block title="What actually makes someone feel immovable" items={[
              ['It is mostly leanness, force transfer and tension — not size', 'A lean athlete who has trained to tense hard feels denser than a bigger, softer one. Size, leanness and practising the squeeze all count — Gym → Track has the short version.'],
              ['Isometrics are the specific answer to "solid"', 'Overcoming isometrics — pushing maximally against something immovable for 5 seconds — build the ability to produce enormous tension without moving. That is the quality behind feeling like a wall in a clinch. Three sets of 5 seconds, 2×/week, in a couple of positions.'],
              ['Loaded carries', 'If you only added one thing for general physical solidity, this is it. Sets and reps are in Strength & Power.'],
              ['The neck, again', 'Nothing changes how physically formidable someone looks and is more than a developed neck, and it is protective rather than cosmetic. Three sessions a week, light, controlled, built over months.'],
              ['Grip', 'Force you cannot transmit through your hands does not exist. Dead hangs, fat-bar holds, and not using straps for everything.'],
              ['Relative strength over bodyweight', 'Weighted chin-ups, dips and split squats — strength per kilo. Adding mass without adding force makes you slower and more tired, not harder to handle.'],
              ['Conditioning is what makes it usable', 'Being strong for ninety seconds and then empty is not being solid. The aerobic base in Strength & Power is what lets any of the above still be there in round three.'],
            ]} />

            <Fold title="Pain tolerance and mental toughness — the honest account" tag="Trainable, but not the way people think" items={[
              ['It is mostly familiarity, not willpower', 'People who cope well with being hurt are usually people for whom the sensation is familiar and no longer alarming. Graduated exposure through sparring does this. Grinding through arbitrary suffering does not transfer nearly as well as people assume.'],
              ['Specificity applies to toughness too', 'Cold showers and hard conditioning build some general discomfort tolerance, and the evidence for transfer to a completely different stressor is weak. If you want to be tough at being punched, the training is being punched, progressively, in a controlled room.'],
              ['Breathing is the technique', 'Composure under pain is largely a breathing skill. Panic, breath-holding and tensing everything is what turns a hard moment into a finished one. Slow exhale, keep working.'],
              ['Know the difference between pain and damage', 'Sore shins, a dead leg, a rib that aches — pain. Sharp localised bone pain, a joint that gives way, anything neurological, any head knock — damage. Training through the first is normal; training through the second ends careers, and the ability to tell them apart is a skill worth more than any amount of grit.'],
              ['The unglamorous truth about toughness', 'It is mostly showing up consistently for years, not doing something extreme once. The tough people in any gym are the ones still there in year five, not the ones doing the hardest single session.'],
            ]} />

            <div className="bg-amber-500/8 border border-amber-500/25 rounded-2xl p-5">
              <p className="text-gray-300 text-sm leading-relaxed">
                <span className="font-bold text-amber-300">The limit worth stating.</span> Every method here has a dose
                where it builds you and a dose where it takes something permanent. Retired fighters with arthritic
                hands, numb shins and neurological symptoms did not get there by being weak — they got there by doing
                too much of this, too hard, for too long, usually while young enough to believe it was free. Build
                slowly, take the rest days, wear the guards, and never let anyone talk you into a "test".
              </p>
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </main>
  );
}
