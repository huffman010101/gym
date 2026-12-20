/*
 * The home bag session as a coached class (owner, 2026-12-20: "say the specific things I do — combos with punches and
 * kicks, what technique to look out for… simulate as if I went to the gym… slips… warm-up stretches… explosive
 * training"). He is SOUTHPAW (right foot and right hand forward), trains full Muay Thai at home (punches, kicks, knees,
 * teeps, elbows) and has one 12kg weight.
 *
 * Four classes rotate: finishing a home bag workout moves `gymforge_bag_class` on by one, so four sessions = the full
 * block, then it starts again. Each class has a theme, what to watch all session, and a script for every round —
 * 2 shadowboxing rounds and 6 bag rounds (2 technique, 2 power, 2 conditioning) — with the combos, the one cue that
 * matters and the usual fault. The workout shows the round's script on the round timer while the bell runs.
 */

export interface ClassRound { title: string; combos: string[]; cue: string; fault: string }
export interface HomeClass { name: string; brief: string; watch: string[]; shadow: [ClassRound, ClassRound]; bag: [ClassRound, ClassRound, ClassRound, ClassRound, ClassRound, ClassRound] }

/** The number system, written for a southpaw. */
export const SOUTHPAW_KEY: [string, string][] = [
  ['1', 'jab — right hand'], ['2', 'cross — left hand'], ['3', 'right hook'], ['4', 'left hook'],
  ['5', 'right uppercut'], ['6', 'left uppercut'], ['Left kick', 'rear round kick (your power kick)'],
  ['Switch kick', 'right round kick off a quick switch of the feet'], ['Teep', 'push kick'], ['Check', 'lift your right shin to block a kick'],
];

/** His bag (2026-12-20): a freestanding bag — a weighted base with the bag on top. */
export const BAG_SETUP = 'Your bag is freestanding. Fill the base with sand if you can (much steadier than water), stand it on a mat so it doesn\'t walk across the floor, and set it to its tallest height — the top of the bag is your head-height target, the lowest part (a hand above the base) your low-kick target. Never kick the base. It rocks and springs back: on power shots let it settle first; in conditioning use the rebound — hit it as it comes back, like a counter. Clinch with a light grip: yank it and it tips. Uppercuts glance off a round bag — keep them short and aim at the lower half.';

export const STANCE_NOTE = 'Southpaw: right foot and right hand forward. Against an orthodox opponent keep your right foot OUTSIDE their left foot — from there your left cross and left kick go straight down the middle and to the open side (liver and ribs).';

export const HOME_CLASSES: HomeClass[] = [
  {
    name: 'The left cross and the left kick',
    brief: 'A southpaw\'s two best weapons against an orthodox fighter are the left cross and the left kick to the open side. Tonight everything sets them up: the jab finds the range, the cross follows straight down the middle, the kick goes where they don\'t expect it.',
    watch: ['Hands back to your face after every strike — the return is part of the punch.', 'Chin down, eyes up, breathe out sharply on every shot.', 'Every combo ends with a move: step off to your right or pivot, never stand still in front of the bag.'],
    shadow: [
      { title: 'Footwork + the jab', combos: ['Jab (1) stepping in, step back out', 'Step right, 1, step right again (win the outside foot)', 'Pivot on your right foot to change angle, 1-2'], cue: 'The foot nearest where you\'re going moves first, the other follows the same distance. Stay on the balls of your feet, knees soft.', fault: 'Crossing your feet or bouncing high — you lose balance and power.' },
      { title: 'Slips', combos: ['1 — slip left — 2', 'Slip right — 3 (right hook)', 'Pull back (lean back over your left foot) — 2'], cue: 'Slip by bending the knees and turning the shoulder: your head moves 10-15cm off the line, eyes stay on the target. Slip left loads your left side → throw the 2. Slip right loads the right → throw the 3.', fault: 'Bending forward at the waist — that walks your head onto an uppercut or a knee.' },
    ],
    bag: [
      { title: 'Technique — straight punches', combos: ['1-2', '1-2-1-2', '1-1-2'], cue: 'Jab: right shoulder up to the chin, turn the fist over at the end, back on the same line. Cross: pivot on the ball of the left foot (heel turns out), drive the left hip through, chin behind the left shoulder.', fault: 'The cross pushed with the arm while the left heel stays flat — no hip, no power.' },
      { title: 'Technique — add the left kick', combos: ['2 — left kick to the body (the cross loads the hip)', '1-2 — left kick', '1-2-3 — left kick'], cue: 'Kick: step your right foot out about 45° first, rise on its ball and turn the heel towards the bag, swing your left arm down past your hip, hit with the shin about a hand below the knee, hips turned over.', fault: 'Kicking with the foot, or not turning the support foot — all knee, no hip. And dropping both hands.' },
      { title: 'Power — single shots', combos: ['Left cross alone, full power — reset', 'Left kick to the body alone — reset', 'Every third rep: 1-2 at full power'], cue: 'Full intent on one shot, snap it back, then reset: stance, guard, one breath. Then the next. Quality over number.', fault: 'Rushing the next shot before you\'re set — power comes from the floor, and you need your feet under you.' },
      { title: 'Power — 1-2-kick', combos: ['1-2 — left kick, full power, then step off to your right', 'Jab to measure, left kick'], cue: 'Breathe out hard on contact. Land the kick and come back to stance — don\'t fall forward onto the bag.', fault: 'Losing the stance after the kick (feet square, chin up).' },
      { title: 'Conditioning — fast hands', combos: ['10s all-out 1-2s', '20s moderate: jab and move round the bag', 'Repeat to the bell (6 bursts)'], cue: 'Short, straight and fast — speed over force. Stay tall.', fault: 'Hands dropping as you tire. Slower is fine; low hands are not.' },
      { title: 'Conditioning — kick finisher', combos: ['Every 30s: 5 hard left kicks to the body', 'Rest of the 30s: jab and move'], cue: 'Kick 5 looks exactly like kick 1: pivot, arm swing, shin, back to guard.', fault: 'Arm-swinging kicks with no hip when tired — slow down and keep the shape.' },
    ],
  },
  {
    name: 'Hooks, rolls and the clinch',
    brief: 'Close range tonight: short hooks and uppercuts on the inside, rolling under the counter, then knees in the clinch. Small shots, big hips.',
    watch: ['Elbows close to the body on everything inside — short shots land first.', 'Your free hand stays glued to your cheek while the other one punches.', 'Bend the knees to change level; the back stays straight.'],
    shadow: [
      { title: 'Rolls under the hook', combos: ['Roll left, roll right (U-shape under an imaginary hook)', 'Roll — 3-2', 'Roll — 2-3-2'], cue: 'A roll is a U with your knees: sink, move across, come up on the other side, hands up, eyes forward.', fault: 'Ducking forward with the head below the waist — eyes on the floor, no counter.' },
      { title: 'Inside work', combos: ['2-3-2', '3-6-3 (right hook, left uppercut, right hook)', '5-2 (right uppercut, left cross)'], cue: 'Every inside punch turns the hip, not the arm. Keep the punches short — the elbow never flares away from the body.', fault: 'Winding up: pulling the hand back before the hook tells them it\'s coming.' },
    ],
    bag: [
      { title: 'Technique — hooks', combos: ['1-2-3', '2-3-2', '3 to the body — 3 to the head'], cue: 'Right hook: elbow at the height of the fist, arm about 90°, turn the right foot and hip together. On the bag hit with the thumb up — it\'s kinder to your wrist.', fault: 'A wide swing from the shoulder with the arm straightening — slow and easy to see.' },
      { title: 'Technique — uppercuts and the roll', combos: ['5-2', '6-3-2', 'Roll — 3-2', '2-4 (left hook) to the body'], cue: 'Uppercut: dip a little and drive up from the legs, elbow tight, the fist finishes at chin height — not above your head.', fault: 'Looping it up from the hip and dropping the other hand.' },
      { title: 'Power — the body shots', combos: ['Left uppercut (6) to the body, full power — reset', 'Right hook (3) to the body — reset', '6-3, full power'], cue: 'Bend the knees to get level with the target — don\'t punch down at it. Exhale on contact.', fault: 'Leaning over the front foot to reach the body — you lose balance and your chin.' },
      { title: 'Power — clinch knees', combos: ['Hands on the top of the bag (the clinch) — light grip, a freestanding bag tips if you yank it — 3 left knees into the middle of the bag — reset', 'Switch knee: small switch of the feet, right knee', '2-3 — grab — left knee'], cue: 'Knee: rise on the ball of the standing foot, push the hips forward into the bag, point the knee. The bag rocks away — let it come back to you before the next knee.', fault: 'Leaning back with the hips behind you — the knee just taps.' },
      { title: 'Conditioning — clinch knees', combos: ['10s all-out alternating knees in the clinch', '20s moderate hooks and uppercuts', 'Repeat to the bell'], cue: 'Hips forward on every knee, even the fast ones. Breathe out on each.', fault: 'Hanging on the bag with your arms instead of driving with the hips.' },
      { title: 'Conditioning — body hooks', combos: ['10s all-out: 3-4-3-4 to the body', '20s moderate: jab, move, roll'], cue: 'Stay low with bent knees, hands back to the face between hooks.', fault: 'Standing up straight to breathe — that\'s when you get hit.' },
    ],
  },
  {
    name: 'Range: teeps, kicks and elbows',
    brief: 'Control the distance: the teep keeps them out, the left kick punishes at long range, the elbow finishes when they get close. Know which range you\'re in before you throw.',
    watch: ['Kick from the right distance — the shin hits, not the foot or the knee.', 'Every teep and kick comes back to stance before the next strike.', 'Elbows: wear a long-sleeve top — bare elbows scrape on a bag.'],
    shadow: [
      { title: 'Teep and check', combos: ['Right teep — 2', 'Left teep', 'Check (lift the right shin) — 2'], cue: 'Check: lift your right knee to meet the kick, shin turned slightly out, both hands up. Then put the foot straight back down and fire.', fault: 'Checking with the foot flat and leaning back — the kick still lands.' },
      { title: 'Elbow range', combos: ['1 — step in — left elbow', '2-3 — right elbow', 'Right elbow — left elbow'], cue: 'An elbow is a short hook: turn the hip, hit with the point of the elbow, the hand stays open by your ear.', fault: 'Reaching for an elbow from punching range — if your arm could straighten, punch instead.' },
    ],
    bag: [
      { title: 'Technique — the teep', combos: ['Right teep — 1-2', 'Left teep — left kick', '1-2 — right teep (push them off)'], cue: 'Teep: knee up to your chest first, then push the hips through and hit with the ball of the foot, toes pulled back. Back to stance.', fault: 'Pawing with the foot without the knee coming up — no push. Or leaning right back.' },
      { title: 'Technique — elbows', combos: ['1-2-3 — right horizontal elbow', '2 — left elbow', '3 — left uppercut elbow (up the middle)'], cue: 'Elbows are short and sharp: step in so you\'re close enough, turn the hip like a hook, return to guard at once.', fault: 'Swinging the elbow wide from far away — it misses and leaves you open.' },
      { title: 'Power — kicks', combos: ['Left kick to the body, full power — reset', 'Left kick high (the top of the bag) — reset', 'Right teep at full power — knock the bag back, let it rock back, then the next one'], cue: 'For the high kick, turn the standing foot further (heel right at the bag) and lean slightly away — let the hips carry it up.', fault: 'Forcing height with the leg instead of the hip turn — it\'s slow and pulls muscles.' },
      { title: 'Power — teep and elbow', combos: ['Left teep at full power', '1-2 — step in — left elbow', 'Right teep — 2 — left kick'], cue: 'Each power shot is a full reset: stance, guard, breath.', fault: 'Falling forward after the teep — the push ends with you back in stance, not on the bag.' },
      { title: 'Conditioning — teeps', combos: ['10s all-out alternating teeps (lighter, fast)', '20s moderate: jab and move'], cue: 'Knee up every time even when fast. Hands stay up.', fault: 'Tiny pawing teeps with the hands dropped.' },
      { title: 'Conditioning — elbows', combos: ['10s all-out alternating elbows (right, left) close to the bag', '20s moderate: 1-2 and move off'], cue: 'Short and fast, hips turning each side.', fault: 'Arms only — the hips stop turning when tired.' },
    ],
  },
  {
    name: 'Counters and switch kicks',
    brief: 'Make them miss, make them pay. Every combo tonight starts with defence — a slip, a roll, a parry or a check — then fires straight back. Add the switch kick so your right leg is a weapon too.',
    watch: ['Defend small: the smallest move that makes it miss leaves you in range to counter.', 'Counter at once — the gap after their miss is about half a second.', 'Hands stay up during the defence, not only during the attack.'],
    shadow: [
      { title: 'Parry and counter', combos: ['Parry the jab with your left palm — 1-2', 'Slip left — 2 — left kick', 'Parry — 2 — 3'], cue: 'Parry: a small push with the palm, just enough to move the punch past your face — the hand comes straight back.', fault: 'Reaching out to slap the punch — it opens your whole face.' },
      { title: 'Check and return', combos: ['Check — 2-3', 'Lean back — left kick', 'Check — 2 — left kick'], cue: 'After the check, put the foot down in stance and punch in the same moment.', fault: 'Holding the check up too long — you hop on one leg.' },
    ],
    bag: [
      { title: 'Technique — the switch kick', combos: ['Switch kick (right) to the body', '1-2 — switch kick', 'Switch kick — 2'], cue: 'Switch: a quick small hop that swaps your feet (left foot now forward), then kick with the right shin — hands stay up, don\'t drop them to start the switch.', fault: 'A big obvious switch with the hands dropping — they see it coming.' },
      { title: 'Technique — defend, then fire', combos: ['Slip left — 2-3 — left kick', 'Roll — 3-2', 'Check — 2 — left kick'], cue: 'Do the defence for real before the bag (imagine the punch coming), then the counter starts from where the defence left you.', fault: 'Skipping the defence — then it\'s just a combo.' },
      { title: 'Power — counters', combos: ['Pull back — counter left cross, full power', 'Slip right — right hook, full power', 'Switch kick at full power'], cue: 'The counter comes off the loaded leg: slip left = left side loaded = left cross.', fault: 'Resetting your feet before countering — too slow.' },
      { title: 'Power — the low kick', combos: ['Left low kick to the lowest part of the bag, a hand above the base — never the base', '1-2 — left low kick', 'Left kick — reset'], cue: 'Low kick: on a freestanding bag the lowest part of the bag is roughly thigh height — aim the shin through it, turn the hip over hard and follow through. A shin or foot into the base is how people break toes.', fault: 'Kicking with the foot or stopping at the bag — follow through.' },
      { title: 'Conditioning — 1-2-kick', combos: ['10s all-out 1-2-left kick on repeat', '20s moderate: move, defend, jab'], cue: 'Every kick turns over, even fast. Breathe out on each.', fault: 'Feet getting stuck — move between reps.' },
      { title: 'Conditioning — the mix', combos: ['10s all-out: any strikes', '20s moderate: defence only — slip, roll, check, parry'], cue: 'Last round: sharp to the bell. The 20s defence is active, not a rest.', fault: 'Hands down in the "easy" 20 seconds.' },
    ],
  },
];

const KEY = 'gymforge_bag_class';
/** The class the next home bag session will use (0-3). */
export function currentClass(): number {
  try { const n = Number(localStorage.getItem(KEY)); return Number.isInteger(n) && n >= 0 && n < HOME_CLASSES.length ? n : 0; } catch { return 0; }
}
export function setClass(n: number) { try { localStorage.setItem(KEY, String(((n % HOME_CLASSES.length) + HOME_CLASSES.length) % HOME_CLASSES.length)); } catch { /* quota */ } }

/**
 * How to throw each strike, written for a SOUTHPAW (2026-12-20, owner: "really go into the technique of the punches
 * and kicks when we're doing the workout"). `strikesIn()` reads a round's combos, so every round shows the technique
 * for exactly what it calls. Full detail (power, speed, drills) lives in Combat → Every strike.
 */
export interface StrikeTech { name: string; key: string; steps: string[]; power: string; fault: string }
export const STRIKE_TECH: Record<string, StrikeTech> = {
  jab: { name: 'Jab (1, right hand)', key: 'Straight from the face, right shoulder up to the chin, snap it back.', steps: ['From the guard, no wind-up: the right hand fires straight from where it is.', 'A small push off the left (back) foot; the right shoulder rises to cover your chin.', 'Turn the fist palm-down in the last third; land with the first two knuckles.', 'Snap it back faster than it went out — straight back to the right cheek.'], power: 'Step in with the right foot so it lands as the jab lands — your bodyweight travels with it.', fault: 'Pawing (no snap), or the hand dropping on the way back.' },
  cross: { name: 'Cross (2, left hand)', key: 'Left heel turns out, hip then shoulder, right hand stays on the face.', steps: ['Push off the ball of the left foot and turn the left heel OUT.', 'The left hip turns, then the shoulder; the fist goes straight down the middle.', 'Right glove stays glued to your face; chin tucked behind the left shoulder at the end.', 'Full extension, fist turned over, then straight back to the left cheek.'], power: 'Foot → hip → shoulder → fist, in that order, and a sharp breath out on contact.', fault: 'A flat left heel (arm-only punch) or leaning your head past the front knee.' },
  rhook: { name: 'Right hook (3, lead hook)', key: 'Pivot on the front foot, elbow at fist height, the body turns the arm.', steps: ['Shift a little weight onto the right (front) foot.', 'Pivot on the ball of the right foot — heel turns out, knee turns in.', 'Elbow at the height of the fist, arm bent about 90°, wrist straight.', 'The body turns the arm — the arm doesn\'t swing. Stop at the centre line; left hand on the face.'], power: 'Turn through it as if the target were behind the bag; breathe out.', fault: 'A wind-up or a wide swing, and a bent wrist (Combat → Every strike has the wrist fix).' },
  lhook: { name: 'Left hook (4, rear hook)', key: 'Short, close range, the back hip drives it.', steps: ['Close range only.', 'Turn the left heel out and drive the left hip forward and round.', 'Elbow up level with the fist, arm short (90° or less).', 'Right hand on the face the whole time.'], power: 'It comes from the back hip — the arm is just the end of the rope.', fault: 'Throwing it from long range, where it becomes a slow looping punch.' },
  rupper: { name: 'Right uppercut (5)', key: 'Dip right, drive up with the legs, palm facing you.', steps: ['Dip slightly to the right by bending the knees (not the waist).', 'Drive up from the legs and turn the right hip.', 'Palm faces you; the fist rises up the middle, elbow close to the body.', 'Don\'t drop the hand to load it — it starts from the guard.'], power: 'The legs straighten as the fist rises.', fault: 'Dropping the hand first (they see it coming) or throwing it from too far.' },
  lupper: { name: 'Left uppercut (6)', key: 'Dip left, left hip drives forward and up.', steps: ['Dip to the left so the left knee loads.', 'Drive the left hip forward and up; the left heel turns.', 'Fist rises up the middle, palm toward you, short.', 'Right hand stays up on the face.'], power: 'Legs and hip, not the arm — it should feel like standing up through the punch.', fault: 'A big swing from the waist.' },
  body: { name: 'Body shots', key: 'Bend the knees to get down — never the waist.', steps: ['Bend the KNEES to bring your head down to the height of the target.', 'Throw the punch as you would to the head, the elbow a little closer to you.', 'Chin tucked; come back up into stance after.'], power: 'Sit into the knees as it lands; breathe out.', fault: 'Bending forward at the waist — your head drops onto their knee.' },
  lkick: { name: 'Left kick (rear round kick)', key: 'Step out, pivot the standing foot, turn the hip OVER, hit with the shin.', steps: ['Step the right (front) foot a little out to the right, toes turned out — this opens the hip.', 'Swing the left leg up and round, turning the hip OVER; the standing heel turns toward the bag.', 'Hit with the lower shin, leg almost straight at impact.', 'Left arm swings down and back for balance; right hand guards the face.', 'Follow through, or bring it back the same way into stance.'], power: 'Kick through the bag as if aiming a metre behind it.', fault: 'No pivot on the standing foot, or lifting the knee and flicking.' },
  lowkick: { name: 'Left low kick', key: 'Same turn of the hip, shin chopping slightly down — a hand above the base, never the base.', steps: ['Same entry as the body kick: step out, pivot the right foot.', 'Turn the hip over and chop slightly downward with the shin into the lowest part of the bag.', 'Never the base — your shin hits metal or plastic.', 'Hands up: low kicks get punched back.'], power: 'Drop your weight into it as it lands.', fault: 'Kicking with the foot or instep (it hurts you, not them).' },
  highkick: { name: 'Left high kick', key: 'Bend the standing knee, lean back a little, turn the hip further.', steps: ['Same entry as the body kick.', 'Bend the standing knee and lean back slightly — the hip can then turn further over.', 'Aim the shin at the top of the bag (head height).', 'Right arm up guarding your chin.'], power: 'Speed, not effort — a relaxed leg is a fast leg.', fault: 'Forcing height with a stiff hip — work Hip flexibility (Combat → Hips & power).' },
  switch: { name: 'Switch kick (right leg)', key: 'Tiny switch of the feet, kick off the bounce, hip over.', steps: ['A small, quick hop that swaps the feet so the left foot is forward.', 'As the left foot lands, the right leg kicks straight away — no pause.', 'Pivot on the left foot and turn the hip over; shin to the body.', 'Land back in your southpaw stance, hands up.'], power: 'The switch loads the hip like a spring — the faster the switch, the harder the kick.', fault: 'A big jump (they see it) or pausing after the switch.' },
  teep: { name: 'Teep (push kick)', key: 'Knee up to the chest first, then drive the hips through.', steps: ['Knee rises straight up to your chest FIRST.', 'Drive the hips forward and push the ball of the foot (or heel) through the middle of the bag.', 'Lean back slightly to stay balanced, hands up.', 'Pull the foot back fast — a leg left out gets caught.'], power: 'Right (front) teep = fast, the jab of the legs. Left (back) teep = power, the hip travels further.', fault: 'Flicking from the knee instead of pushing with the hip.' },
  knee: { name: 'Knee', key: 'Up on the toes, drive the HIPS forward, knee point in.', steps: ['Hands on the top of the bag — a light grip, a freestanding bag tips if you yank it.', 'Rise onto the ball of the standing foot.', 'Drive the hips FORWARD and the point of the knee into the middle of the bag.', 'Toes of the kneeing leg point down; pull the top of the bag in slightly.'], power: 'Hips forward is the power — not lifting the knee higher.', fault: 'Hips back and leaning away — the knee has no bodyweight in it.' },
  elbow: { name: 'Elbows', key: 'Step in close, hand near your head, turn the hip like a short hook.', steps: ['Step in first — elbows only land at very close range.', 'Horizontal: hand stays near your own head, turn the hip and shoulder, slice across with the point of the elbow.', 'Uppercut elbow: elbow rises straight up the middle past your own face.', 'Other hand on the face throughout.'], power: 'Short and sharp; the hip turn does it.', fault: 'Reaching for the bag from too far away.' },
  check: { name: 'Check', key: 'Right knee up and out, shin meets the kick, then punch.', steps: ['Lift the right knee up and slightly out so the shin faces the kick.', 'Stay tall, hands up — don\'t lean back.', 'Foot straight back down in stance.', 'Counter at once (2, or 2-3).'], power: '—', fault: 'Checking with the thigh or knee pointing forward.' },
  slip: { name: 'Slip', key: 'Knees bend, shoulders turn — head one fist off the centre line.', steps: ['Bend the knees and turn the shoulders a little; the head moves about a fist off the centre line.', 'Eyes stay on them.', 'Slip left = outside their right hand (as a southpaw vs orthodox) — the left cross is loaded.', 'Counter from where you land.'], power: '—', fault: 'Bending at the waist or slipping too far (you can\'t counter).' },
  roll: { name: 'Roll', key: 'A U with the knees under the hook, hands up.', steps: ['Bend the knees and draw a U with your head — down, across under the hook, up on the other side.', 'Hands stay up throughout.', 'Come up ready to punch — the roll loads the opposite hook.'], power: '—', fault: 'Ducking at the waist with the head down.' },
  parry: { name: 'Parry', key: 'A small push of the palm, no reach, then counter.', steps: ['A small push with the palm that turns the punch past your face.', 'Use the hand on the side the punch comes from.', 'The hand goes no further than your own face — then counter.'], power: '—', fault: 'Reaching out to meet the punch — it opens you up.' },
  pullback: { name: 'Pull back / lean back', key: 'Lean back over the left foot just out of range, then come back with the 2.', steps: ['Shift your weight back over the left (back) foot so the head moves just out of range.', 'Eyes on them, hands up.', 'Come forward with the left cross as their hand goes home.'], power: '—', fault: 'Leaning back so far you can\'t counter.' },
};

/** Which strikes a round calls, in STRIKE_TECH order, read from its title and combos. */
export function strikesIn(r: ClassRound): string[] {
  const t = `${r.title} · ${r.combos.join(' · ')}`.toLowerCase();
  const nums = new Set<string>();
  for (const m of t.matchAll(/(?<![\d.])[1-6](?:-[1-6])+(?![\d])/g)) m[0].split('-').forEach(n => nums.add(n));
  for (const m of t.matchAll(/(?<![\d.])([1-6])(?=\s*[—)\-,·]|\s*$)/g)) nums.add(m[1]);
  const has = (re: RegExp) => re.test(t);
  const on: Record<string, boolean> = {
    jab: nums.has('1') || has(/\bjab/), cross: nums.has('2') || has(/\bcross|straight/), rhook: nums.has('3') || has(/right hook/),
    lhook: nums.has('4') || has(/left hook/), rupper: nums.has('5') || has(/right uppercut(?! elbow)/), lupper: nums.has('6') || has(/left uppercut(?! elbow)/),
    body: has(/(?:[1-6]|hook|uppercut|cross|jab|shots?)\)?\s*(?:\(.*?\)\s*)?to the body|body hooks|body shot/),
    lkick: has(/left kicks?(?! high)/),
    lowkick: has(/low kick/), highkick: has(/kick high|high kick|head kick/), switch: has(/switch kick/), teep: has(/teep/),
    knee: has(/\bknee/), elbow: has(/elbow/), check: has(/\bcheck/), slip: has(/\bslip/), roll: has(/\broll/), parry: has(/parry/),
    pullback: has(/pull back|lean back/),
  };
  return Object.keys(STRIKE_TECH).filter(k => on[k]);
}

/** The script for a round of a home bag exercise: shadow rounds 1-2, bag rounds 1-6 across the three bag rows. */
export function roundScript(cls: number, exId: string, set: number): ClassRound | null {
  const c = HOME_CLASSES[cls] ?? HOME_CLASSES[0];
  if (exId === 'shadow') return c.shadow[set] ?? null;
  const base = exId === 'bag_tech' ? 0 : exId === 'bag_power' ? 2 : exId === 'bag_cond' ? 4 : -1;
  return base < 0 ? null : c.bag[base + set] ?? null;
}
/** Round label as the class writes it ("Bag round 3"). */
export function roundLabel(exId: string, set: number): string {
  if (exId === 'shadow') return `Shadow round ${set + 1}`;
  const base = exId === 'bag_tech' ? 0 : exId === 'bag_power' ? 2 : 4;
  return `Bag round ${base + set + 1}`;
}

/**
 * Rating a finished class (gymforge_bag_log, newest first, cap 60). Finishing already moved the class on;
 * "sloppy" puts it back so the same class comes up again.
 */
export type ClassRate = 'sharp' | 'ok' | 'sloppy';
const LOG = 'gymforge_bag_log';
export function classLog(): { d: string; cls: number; rate: ClassRate }[] {
  try { return JSON.parse(localStorage.getItem(LOG) || '[]'); } catch { return []; }
}
export function rateClass(d: string, cls: number, rate: ClassRate) {
  try { localStorage.setItem(LOG, JSON.stringify([{ d, cls, rate }, ...classLog().filter(x => !(x.d === d && x.cls === cls))].slice(0, 60))); } catch { /* quota */ }
  setClass(rate === 'sloppy' ? cls : cls + 1);
}
