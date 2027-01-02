import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Shield, Swords, Hand, AlertTriangle, Target, Users, Zap, ChevronRight } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import { SectionHeader, TabBar, OneThing } from '../components/Hud';
import { STREET_ESCAPES } from '../data/docNotes';
import { STRIKE_FIX, STRIKE_POWER_LEAKS, STANCE, KNEE_QUESTION, HOOK_WRIST, RESEARCH, HIP_ROTATION, HIP_DRILLS, MOVEMENT, POWER_SPEED, EACH_CLASS, FROM_THE_GREATS, REACH, VS_ORTHODOX, HIP_FLEX, SKIP_ROPE, FIRST_CLASS, STRIKER_TAKEDOWNS } from '../data/strikeManual';
import KickboxingDays from '../components/KickboxingDays';
import FightFocus from '../components/FightFocus';
import Videos from '../components/Video';
import Deck, { Topic, Points, type TopicProps } from '../components/Deck';
import Strikes, { useStrikeSheet } from '../components/Strikes';
import StrikePic from '../components/StrikePic';
import { strikeById } from '../data/strikes';
import { MANUAL_VIDEOS, SHIN_VIDEOS, type VidSet } from '../data/videos';
import { HIT_COURSE, SHIN_WEEKS, SHIN_RULES } from '../data/hitHarder';

type Tab = 'focus' | 'manual' | 'fundamentals' | 'striking' | 'takedowns' | 'ground' | 'chokes' | 'drills' | 'strategy' | 'gym' | 'tough';

// Eleven pages in six tabs: a group with several pages shows a second pill
// switch. ?tab= still takes the page id, so old links land exactly.
type Group = 'focus' | 'stand' | 'grapple' | 'drills' | 'iq' | 'body';
const GROUPS: { id: Group; label: string; subs: { id: Tab; label: string }[] }[] = [
  { id: 'focus', label: '★ This Session', subs: [{ id: 'focus', label: 'This Session' }] },
  { id: 'stand', label: 'Striking', subs: [{ id: 'manual', label: 'Every strike' }, { id: 'striking', label: 'Hit harder' }, { id: 'fundamentals', label: 'Stance & range' }] },
  { id: 'grapple', label: 'Grappling', subs: [{ id: 'takedowns', label: 'Takedowns' }, { id: 'ground', label: 'Ground' }, { id: 'chokes', label: 'Submissions' }] },
  { id: 'drills', label: 'Drills', subs: [{ id: 'drills', label: 'Drills' }] },
  { id: 'iq', label: 'Fight IQ', subs: [{ id: 'strategy', label: 'Strategy' }] },
  { id: 'body', label: 'Body', subs: [{ id: 'gym', label: 'Strength & Power' }, { id: 'tough', label: 'Toughness' }] },
];
const TAB_IDS = GROUPS.flatMap(g => g.subs.map(x => x.id));
const groupOf = (t: Tab) => GROUPS.find(g => g.subs.some(x => x.id === t))!;
// Cut pages: their old links land where the content went.
const MOVED: Record<string, Tab> = { arts: 'strategy', hips: 'striking' };
const resolveTab = (t: string | null): Tab | null => (t && MOVED[t]) || (t && (TAB_IDS as string[]).includes(t) ? (t as Tab) : null);


/* This page's helpers are cards: a Deck draws them (see components/Deck.tsx). */
type Items = readonly (readonly [string, string])[];
type TechProps = { name: string; tag: string; steps: { title: string; desc: string }[]; keyDetail: string; vids?: VidSet; art?: string };
function Technique(p: TechProps) { return <Topic {...Technique.asTopic(p)} wide />; }
Technique.asTopic = (p: TechProps): TopicProps => ({ title: p.name, tag: p.tag, vids: p.vids, items: [...p.steps.map((s, i): [string, string] => [`${i + 1}. ${s.title}`, s.desc]), ['Key detail', p.keyDetail]] });
type FoldProps = { title: string; tag?: string; items: Items; vids?: VidSet; art?: string; wide?: boolean };
function Fold(p: FoldProps) { return <Topic {...Fold.asTopic(p)} wide />; }
Fold.asTopic = ({ art, ...p }: FoldProps): TopicProps => ({ ...p, mirror: !!p.vids, art: art ? <StrikePic id={art} /> : undefined });
const Block = Fold;

/** The order to learn hard strikes in: one lesson at a time, a coach first, then the reps. */
function HitHarder() {
  const { open, sheet } = useStrikeSheet();
  return (
    <div data-testid="hit-harder">
      <Deck numbered>
        {HIT_COURSE.map(l => (
          <Topic key={l.title} title={l.title} tag={l.short} vids={l.vids} mirror={l.art !== undefined} art={l.art ? <StrikePic id={l.art} /> : undefined}>
            <Points items={[['What it should feel like', l.feel], ['Reps', l.reps], ['Move on when', l.pass]]} />
            {l.art && <button onClick={() => open(l.art!)} className="deck-next w-full"><span className="text-[15px] font-semibold text-white">See {strikeById(l.art)!.name} in 3D</span><ChevronRight size={20} className="text-cyan-300" /></button>}
          </Topic>
        ))}
      </Deck>
      {sheet}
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
                className={`flex-shrink-0 min-h-[40px] px-4 rounded-full text-[13px] font-semibold border transition-all ${tab === x.id
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent border-white/15 text-gray-300'}`}>
                {x.label}
              </button>
            ))}
          </div>
        )}

        {/* ============ THIS SESSION ============ */}
        {tab === 'focus' && (
          <div className="fade-up space-y-3">
            <FightFocus />
            <Deck numbered={false}>
              <Fold title="Get more from every class" tag="Before, during and the 15 minutes after" items={EACH_CLASS} wide />
            </Deck>
            <div className="deck-point" data-testid="two-sessions"><KickboxingDays /></div>
            <p className="flex items-start gap-2 text-[12px] text-amber-200/80 leading-relaxed px-1">
              <AlertTriangle size={13} className="text-amber-400 flex-shrink-0 mt-0.5" />
              Learn it live with a coach and a willing partner. Drill chokes slowly and tap early. Outside the gym, walking away is the win.
            </p>
          </div>
        )}

        {/* ============ EVERY STRIKE ============ */}
        {tab === 'manual' && (
          <div className="fade-up" data-testid="strike-manual">
            <Strikes />
          </div>
        )}

        {/* ============ HIT HARDER ============ */}
        {tab === 'striking' && (
          <div className="fade-up space-y-3">
            <OneThing points={STRIKE_FIX} />
            <SectionTitle icon={Zap} title="Eight lessons, in order" sub="One a week. Watch it, do the reps, move on when you pass." />
            <HitHarder />
            <SectionTitle icon={Target} title="Where your power goes" />
            <Deck>
              <Fold title="Why it is not there yet" tag="Seven leaks, most likely first" items={STRIKE_POWER_LEAKS} />
              <Fold title="Turn your hips" tag="The engine behind every strike, with 5 minutes of drills" items={[...HIP_ROTATION, ...HIP_DRILLS]} vids={MANUAL_VIDEOS['Hip rotation']} />
              <Fold title="Power and speed drills" tag="Singles, bursts and snap rounds" items={POWER_SPEED} />
              <Fold title="Hips that reach the head" tag="Test it, warm up, stretch, make it usable" items={HIP_FLEX} art="highkick" />
              <Fold title="Wrist hurts on hooks?" tag="It is bending as it lands. Eight fixes" items={HOOK_WRIST} vids={MANUAL_VIDEOS.Wraps} />
              <Fold title="Lift the knee first?" tag="No on round kicks. Yes on teeps, knees and head kicks" items={KNEE_QUESTION} />
              <Fold title="Tips from the greats" tag="Rutten, Dekkers, D'Amato, Lomachenko, in southpaw" items={FROM_THE_GREATS} />
              <Fold title="What the research says" tag="Power comes from the ground, and relaxing makes you faster" items={RESEARCH} />
            </Deck>
          </div>
        )}

        {/* ============ STANCE & RANGE ============ */}
        {tab === 'fundamentals' && (
          <div className="fade-up space-y-3">
            <OneThing points={['Right foot and right hand in front. Chin down, left glove on the cheek, weight on the balls of the feet.', 'Get your right foot OUTSIDE their left foot. That one thing opens your left hand and left kick.', 'Stay where your jab lands and theirs does not. At your height that is half a step further out than feels normal.']} />
            <Deck>
              <Fold title="Stance and guard" tag="What each part does, and why your hands drop" items={STANCE} art="pullback" />
              <Fold title="You against a right-hander" tag="The foot battle, which way to circle, your free shots" items={VS_ORTHODOX} art="overhand" />
              <Fold title="Use your reach" tag="Find your range and make them pay to enter it" items={REACH} art="teep" />
              <Fold title="Footwork" tag="Step and drag, in and out, angles" items={MOVEMENT} vids={MANUAL_VIDEOS.Movement} art="checkhook" />
              <Technique name="Clinch control" tag="Collar tie, underhook, head position" vids={MANUAL_VIDEOS['Against the clinch and knees']}
                steps={[
                  { title: 'Collar tie', desc: 'Cup the back of the head, not the neck, with your elbow heavy on their collarbone. Where the head goes, the body follows.' },
                  { title: 'Underhook', desc: 'Slide your arm under theirs, hand on the shoulder blade. One gives you knees and trips. Two gives you their hips.' },
                  { title: 'Win the inside', desc: 'Whoever has their arms inside wins. Keep swimming your hands in rather than pulling from outside.' },
                  { title: 'Head position', desc: 'Forehead on their temple. Never let your head hang low in front of them.' },
                  { title: 'Stop their knees', desc: 'Hips in tight so the knee has no room, or a forearm across the hip. Cross-face to get out.' },
                ]}
                keyDetail="If they get two underhooks: hips back, squeeze your own arms tight over theirs, and turn your hips away at once." />
              <Fold title="The boxer skip" tag="Five steps to a smooth rope" items={SKIP_ROPE} />
              <Fold title="Walking into a Muay Thai gym" tag="Etiquette and what is different from boxing" items={FIRST_CLASS} />
            </Deck>
          </div>
        )}

        {/* ============ TAKEDOWNS ============ */}
        {tab === 'takedowns' && (
          <Deck>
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
            <Fold title="Hips in every takedown" tag="The arms only hold on to what the hips moved" items={[
              ['Level change', 'Drop by bending the knees, chest tall, then drive the hips FORWARD through them. Bending at the waist gives them your neck.'],
              ['Finish through them', 'Hips keep driving, feet keep moving. Stopping to pull with the arms is why takedowns stall.'],
              ['Throws', 'Your hip has to be lower than theirs and under them. Beside them, you are lifting with your back.'],
              ['Sprawl', 'Hips down and back, hard. A chest-first sprawl with high hips does nothing.'],
            ]} />
            <SectionTitle icon={Shield} title="Takedown Defence" sub="You can't strike if you can't stay standing." />
            <Technique name="The Sprawl" tag="The answer to every shot"
              steps={[
                { title: 'Feet back, hips down', desc: 'The instant they change level, throw BOTH legs back and drop your hips heavy onto their shoulders/head.' },
                { title: 'Head control', desc: 'Force their head down and crossface (forearm across their face) so they can\'t see or drive.' },
                { title: 'Circle behind', desc: 'Keep hips heavy, circle to their back, and either take the back or disengage and stand up.' },
              ]}
              keyDetail="Sprawl on their FIRST movement, not when their hands touch your legs — by then it's late. Distance and a stiff jab prevent most shots before they start." />
          </Deck>
        )}

        {/* ============ GROUND ============ */}
        {tab === 'ground' && (
          <Deck>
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
            <SectionTitle icon={Users} title="Your hips do the work" sub="Arms make the gap. Hips go through it." />
            <Fold title="Hip escape (shrimp)" tag="The answer to being on the bottom" items={[
              ['How', 'Get on your side, frame against them, post a foot and drive your HIPS away. Hips first, shoulders follow.'],
              ['Never flat', 'Flat on your back you are pinned. Turning onto your side comes before every escape.'],
              ['Small and often', 'A few centimetres at a time, again and again, beats one giant heave that gasses you.'],
            ]} />
            <Fold title="Bridge" tag="How a smaller person moves a bigger one" items={[
              ['How', 'Feet close to your hips, drive through the HEELS, hips as high as they go, turning over one shoulder.'],
              ['Into space', 'Trap their arm and leg on one side first, then bridge that way. Straight up only lifts them and puts them back.'],
              ['Bridge, then shrimp', 'They post to stop the bridge, and that opens the other side.'],
            ]} />
            <Fold title="Heavy on top" tag="Why some people feel like a parked car" items={[
              ['Weight through the hips', 'Hips low, toes on the mat, chest on their far shoulder. Posting on your hands holds you UP.'],
              ['Kill their hips', 'Every escape starts with their hips moving. Pin those and it never starts.'],
              ['Mount', 'Climb high towards the armpits and grip with the knees.'],
            ]} />
          </Deck>
        )}

        {/* ============ CHOKES/SUBS ============ */}
        {tab === 'chokes' && (
          <Deck>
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
          </Deck>
        )}

        {tab === 'drills' && (
          <Deck>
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


          </Deck>
        )}

        {tab === 'strategy' && (
          <Deck>
            <OneThing points={[
              'Avoiding and leaving is the win. Everything tactical here assumes you already failed to leave.',
              'Every opponent type reduces to one question: what range are they dangerous at, and how do you live somewhere else?',
              'In the street, never go to the ground on purpose, assume a second person, and watch the hands.',
            ]} />
            <SectionTitle icon={Target} title="By opponent" sub="Every type comes down to one question: where are they dangerous, and how do you stay out of there?" />
            <Fold title="Against someone bigger and stronger" tag="Technique owns the building, size only rents it" items={[
                ['Never trade power', 'Don\'t stand in the pocket and swing with someone bigger. Stick and move: jab, low kick, angle out. Make them chase.'],
                ['Clinch is your friend, space is theirs', 'Big punchers need room to generate power. Chest-to-chest with underhooks, their size advantage mostly disappears.'],
                ['Take it to the ground on YOUR terms', 'Body lock trips beat explosive double legs against heavier people — you\'re not lifting them, you\'re blocking their leg and steering.'],
                ['Attack the endurance', 'Bigger engines burn more fuel. Body shots, low kicks, constant movement — rounds 2 and 3 are where size becomes a liability.'],
                ['On the ground: never under them', 'Frames early, hips moving, get to your feet fast. Their weight in top position is their best weapon — deny it.'],
            ]} />
            <Fold title="Against someone taller" tag="Their reach only works at long range. Delete that range" items={[
                ['Two ranges are safe: far out, or chest-to-chest', 'The kill zone is mid-range where their long shots land and yours don\'t. Never linger there.'],
                ['Enter behind something', 'Slip their jab and step in, or enter behind your own jab-cross. Head movement WHILE closing distance, not before.'],
                ['Body and legs first', 'Their head is far away; their lead leg and body aren\'t. Chop the lead leg — a tall fighter with a dead leg loses their jab and their base.'],
                ['Once inside, stay inside', 'Work hooks, uppercuts, knees and trips from the clinch. Resetting to long range restarts their advantage.'],
                ['Takedowns are shorter for you', 'Your level change is naturally deeper. Their long legs are far from their hands — singles on the lead leg are right there.'],
            ]} />
            <SectionTitle icon={Target} title="You, the taller one" sub="Your height only helps if you fight tall." />
            <Fold title="Boxing tall" tag="Your jab is a wall they live behind" art="jab" items={[
                ['Own the outside — permanently', 'Your jab should be a wall they live behind. Double it, triple it, jab to the chest and shoulder too. If they never get past your jab, the fight is already won.'],
                ['Never fight at THEIR range', 'Shorter opponents want to crowd your chest where your reach is worthless. The moment they close: pivot out, stiff-arm frame, or tie up — never stand and trade in a phone box.'],
                ['Punish every entry', 'They must lunge to reach you — that\'s your money moment. Meet entries with the check hook, straight down the pipe, or a step-back counter. Make closing distance expensive.'],
                ['Uppercuts when they duck in', 'Short fighters enter low. The uppercut is designed for exactly that head position — throw it as they duck, not after they arrive.'],
                ['Fight tall, literally', 'Stand up in your stance, chin down. Tall fighters who crouch to meet opponents donate their reach. Posture IS your range advantage.'],
            ]} />
            <Fold title="Muay Thai tall" tag="Teeps, long knees, kicks from outside their reach" art="teep" items={[
                ['The teep is your jab for legs', 'Push kick to the belly/hip every time they step in — it\'s a range-resetting weapon shorter fighters have no answer to. Snap it from the lead leg constantly.'],
                ['Long knees in the clinch', 'Height = knee leverage. Collar tie with your long frame, posture them down (your height makes the snap-down brutal), and drive knees to the body.'],
                ['Kicks from outside their reach', 'Your round kicks land from distances where their hands can\'t answer. Chop the legs and body from long range; head kicks open up as they slow.'],
                ['Elbows when they finally close', 'Inside range isn\'t lost for you — short elbows down onto entries use your height as an angle. Frame, elbow, exit.'],
                ['Don\'t get swept in the clinch', 'Tall = high centre of gravity. In the clinch keep hips back, base wide, and never let them lock your waist with your feet square.'],
            ]} />
            <Fold title="Grappling and MMA tall" tag="Sprawl early, front headlocks, long submissions" items={[
                ['Sprawl early, sprawl heavy', 'Shorter wrestlers shoot on tall guys all day — their level change is naturally deeper. Your keys: distance + jab so they shoot from too far, then hips-back sprawl with your long legs unreachable.'],
                ['The front headlock is your home', 'Every failed shot under your long frame lands them in your guillotine/anaconda territory. Drill the front headlock series until failed takedowns feel like gifts.'],
                ['Long limbs = submission reach', 'Triangles, armbars from guard, body triangles from the back — your levers close where others can\'t. If you end up on bottom, your guard is more dangerous than most.'],
                ['Knees and frames off the fence', 'In MMA, shorter opponents chain-wrestle against the cage. Underhooks + your height for whizzer leverage, frames on the face, and knees as they drop for legs.'],
                ['Watch the body lock', 'Your long torso is the target — never let them chest-to-chest you with hips connected. Fight the hands BEFORE the lock closes; once it\'s locked, your height works against you.'],
                ['Top game: long-range pressure', 'Knee cut and over-under passes suit long legs; from top your frames pin from distances they can\'t bridge against. Heavy hips, long arms posting — you\'re hard to sweep if you stay wide.'],
            ]} />
            <SectionTitle icon={Target} title="More types" />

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


            <SectionTitle icon={Shield} title="The street" sub="Different rules, and leaving is the win." />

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

            <Fold title="Fight IQ, always true" tag="Breathing, rounds, reading them" items={[
                ['Breathe or die', 'Holding your breath under pressure gasses you in 90 seconds. Exhale on every strike, slow nasal breathing in the clinch and on the ground.'],
                ['First 30 seconds: collect data', 'Are they a southpaw? Do they load the right hand? Do they panic in the clinch? Feints tell you everything before you commit.'],
                ['Damage follows defence', 'The best openings appear right after you make them miss. Slip → counter. Sprawl → front headlock. Block the kick → catch and sweep.'],
                ['Composure is a technique', 'Getting hit, getting swept, being under someone — panic is what finishes you, not the position. Slow exhale, frame, next step.'],
                ['Drill > spar > watch', 'Reps with a partner build the skill, sparring pressure-tests it, and watching breakdowns of real fights builds pattern recognition. All three, weekly.'],
            ]} />
          </Deck>
        )}

        {/* ============ GYM ============ */}
        {tab === 'gym' && (
          <Deck>
            <OneThing points={[
              'Power is pushed into the floor, passed up through the hips and trunk, and leaves through the fist or shin.',
              'Get strong, then train speed while you are fresh. Never power when tired.',
              'Fight fitness is mostly easy, steady work. Round three is an aerobic problem.',
            ]} />
            <Link to="/programs?tab=plan" className="deck-next"><span><span className="block text-[15px] font-semibold text-white">The lifting is in Gym → Plan</span><span className="block text-[13px] text-gray-400 leading-snug mt-0.5">Throws, jumps, sprints, trap bar and carries are already in your rotation. This page is the why, and what to add.</span></span><ChevronRight size={20} className="text-cyan-300 flex-shrink-0" /></Link>
            <SectionTitle icon={Zap} title="Where power comes from" />
            <Fold title="The chain" tag="Floor, hips, trunk, shoulder, fist" art="cross" items={[
              ['It starts at the floor', 'You push the mat with the back leg and the floor pushes back. Jumping or backing up, there is almost nothing behind a punch.'],
              ['Like a whip', 'Each part speeds up, then brakes to pass the energy on. Good strikers are not stronger in the arm, they time it better.'],
              ['Loose, then solid', 'What lands is the weight behind the fist at that instant. A relaxed arm that stiffens on contact lands your body, not your arm.'],
              ['Takedowns are different', 'They need a big push held for a few tenths of a second while your feet drive. Live drilling trains that.'],
            ]} />
            <Fold title="Five qualities" tag="Everything you train should be one of these" items={[
              ['1. Max strength', 'The ceiling. Until roughly a 2 × bodyweight trap bar, getting stronger makes you hit harder. After that it buys less and less.'],
              ['2. Speed of force', 'A punch gives you 0.1-0.2 seconds. Train it with light loads moved as fast as you can: throws, jumps, sprints.'],
              ['3. Spring', 'Tendons store energy and make footwork cheap. Skipping, pogos, bounds.'],
              ['4. Rotation and a stiff trunk', 'Turn fast (med ball throws) and refuse to turn (carries, ab wheel, holds). If the trunk gives, the hip\'s work never arrives.'],
              ['5. Repeat it', 'Doing it in the last minute of round three. That is conditioning.'],
            ]} />
            <SectionTitle icon={Target} title="What to add" />
            <Fold title="Neck, grip, upper back" tag="Small things the lifts do not cover" items={[
              ['Neck', 'The 8-minute routine on your rest days. A stronger neck slows your head when you get hit, which is what causes concussion. Build it over months.'],
              ['Grip', 'Towel or fat-bar hangs, 3 × max, at the end of Pull. Holding for time wins more clinches than one hard squeeze.'],
              ['Upper back that turns', 'Open-books and thread-the-needle, 5 minutes a day. If it does not turn, your lower back does.'],
            ]} />
            <Fold title="The engine" tag="Easy cardio does more than hard intervals" items={[
              ['Easy: 2-3 × a week, 20-60 min', 'A pace where you can talk. It decides how fast you recover between bursts and between rounds.'],
              ['Hard: once a week', '4 × 4 minutes hard with 3 easy, or 8 × 1 minute. Twice a week is usually too much on top of your lifting.'],
              ['Bursts', '6-10 seconds flat out with 60-90 seconds rest. Stop before you get slow.'],
              ['Best of all', 'Hard rounds of the real thing: bag, pads, or grappling from bad positions.'],
            ]} />
            <Fold title="Extra power work" tag="Only in a week with no sparring" items={[
              ['Punching', 'Plyo push-ups 3 × 8, landmine punch 3 × 5 each side, 30 seconds of maximum bag work with 30 off for 3 rounds.'],
              ['Kicking', 'Band round the ankle, slow front, side and round kicks, 3 × 10 a leg. Then bag singles at full power.'],
              ['Jumping', 'Broad jump 3 × 5, side bounds 3 × 6 each way, skipping. Land soft, and stop the set when the jumps get lower.'],
              ['Light hands', 'Shadowbox with 1-2kg at most. Heavier teaches a slow push.'],
              ['Where it goes', 'Instead of the throws or jumps already in that session, never on top, and never the day before Legs.'],
            ]} />
            <Fold title="Fit it round sparring" tag="Two rules" items={[
              ['48 hours', 'No heavy legs in the two days before hard sparring.'],
              ['Skill first', 'If a class and a lift share a day, do the class fresh and lift a few hours later.'],
            ]} />
            <Fold title="Is it working?" tag="Test every 6 weeks" wide items={[
              ['Trap bar', '2 × bodyweight for 3. Your live target is in Gym → Track.'],
              ['Broad jump', 'At least your own height. Same shoes, same floor.'],
              ['Med ball throw', 'Distance, each side. The nearest gym test to punching power, and it shows your weaker side.'],
              ['Same heart rate, more distance', 'That is your engine growing.'],
              ['Round three', 'Can you still hit clean and hard? Everything else is a stand-in for that.'],
            ]} />
          </Deck>
        )}

        {tab === 'tough' && (
          <div className="fade-up space-y-3">
            <OneThing points={['Your body hardens slowly, from many moderate knocks and enough rest. Months, not weeks.', 'Never kick trees, walls or metal, and never hit your shins with anything. That is how shins break.']} />
            <ShinPlan />
            <Deck>
              <Fold title="Shins: how it works" tag="And the folklore that injures people" art="lkick" items={[
                ['What changes', 'The nerves calm down in 2-3 months. Bone gets denser along the line you load it, over 1-2 years. Nothing makes it unbreakable.'],
                ['Technique protects you most', 'Lower-middle of the shin, standing foot turned. Kicking with the foot or ankle hurts whatever your conditioning.'],
                ['Rest builds it', 'Bone repairs between sessions. Daily hammering is the direct route to a stress fracture.'],
                ['Bats, bottles, rolling pins', 'A myth. It bruises bone and damages nerves. The adaptation comes from kicking.'],
                ['Numb is not a trophy', 'It should stop at "this does not hurt much". A shin you cannot feel is nerve damage.'],
                ['Guards in sparring', 'You cannot train your way out of a shin-on-shin clash at full power.'],
              ]} />
              <Fold title="Forearms" tag="For blocking head kicks and hooks" art="cover" items={[
                ['How', 'A partner throws at your guard, a little harder each month. Same slow build as shins.'],
                ['Where', 'Take it on the meat of the forearm with the elbow tight, not the wrist or the point of the elbow.'],
              ]} />
              <Fold title="Body shots" tag="What you can train and what you cannot" art="body" items={[
                ['Brace on time', 'Breathe out sharply as it lands and take it on the side of the abs. Timing matters more than muscle.'],
                ['Muscle helps', 'The loaded ab work in your Gym plan is real armour.'],
                ['Practise it', 'Body-only rounds at controlled power with a partner, building over months.'],
                ['The liver does not toughen', 'A clean one drops professionals. Elbows down and hips turned is the answer.'],
                ['Never as a dare', 'Being hit while relaxed has killed people.'],
              ]} />
              <Fold title="Hands and chin" tag="Protect them, do not toughen them" items={[
                ['Hands', 'They break from a bent wrist and the last two knuckles. Wraps, straight wrist, first two knuckles.'],
                ['Knuckle push-ups', 'On a mat, modest sets. They teach a straight wrist.'],
                ['Chin', 'You cannot train a brain to take impact. A stronger neck helps, and so does not being there. Never do drills where you get hit in the head to toughen up.'],
              ]} />
              <Fold title="Being solid" tag="Hard to move, hard to hurt" items={[
                ['Lean and tense', 'A lean body that knows how to tense feels denser than a bigger soft one.'],
                ['Push something that will not move', '5 seconds flat out against a wall or rack, 3 sets, twice a week. That is what being a wall in the clinch feels like.'],
                ['Carry heavy things', 'The farmer carry on Legs day.'],
                ['Neck and grip', 'Both are in Strength & Power.'],
              ]} />
              <Fold title="Pain and toughness" tag="Mostly familiarity, not willpower" items={[
                ['It is exposure', 'People cope because the feeling is familiar. Sparring, a little harder over time, does that. Cold showers mostly do not carry over.'],
                ['Breathe', 'Long breath out, keep working. Holding your breath is what turns a hard moment into the end.'],
                ['Pain or damage?', 'Sore shins and dead legs are pain. Sharp spots on bone, a joint giving way, or any knock to the head is damage: stop.'],
                ['The real version', 'Still being there in year five.'],
              ]} />
            </Deck>
            <p className="text-[13px] text-gray-400 leading-relaxed px-1">Every method here has a dose that builds you and a dose that takes something for good. Build slowly, rest, wear the guards.</p>
          </div>
        )}
      </div>
      <BottomNav />
    </main>
  );
}
