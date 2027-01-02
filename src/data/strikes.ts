/*
 * Combat → Strikes. Every punch, kick, knee, elbow and defence, once, written for HIM: southpaw (right foot in front),
 * against the usual left-foot-forward opponent. His liver is on your LEFT, so the left hook, left kick and left knee are
 * the liver shots. `steps` carry the moment (ms) in lib/fighter/moves.ts they describe: change both together.
 * The home class reads STRIKE_TECH, which is built from this list. Ids are shared with moves.ts, videos.ts and the card art.
 */
import type { MuscleId } from '../lib/fighter/muscles';

export type StrikeKind = 'punch' | 'kick' | 'close' | 'defence';
export interface Strike {
  id: string; name: string; kind: StrikeKind;
  /** The number a coach calls. */
  n?: string;
  line: string; lands: string; range: 'Long' | 'Middle' | 'Close';
  lit: Partial<Record<MuscleId, number>>;
  steps: [number, string, string][];
  /** The one thing to think while throwing it. */
  key: string;
  power: string; fault: string; when: string; drill: string;
  more?: [string, string][];
}

const PUNCH_L = { glutes: 1, obliques: 1, front_delts: 1, triceps: 1, chest: .7, calves: .7 }, HOOK = { obliques: 1, glutes: 1, chest: 1, front_delts: 1, biceps: .7, calves: .7 };
const ROUND = { glutes: 1, hip_flexors: 1, obliques: 1, quads: 1, calves: .7 }, DEF = { quads: 1, obliques: 1, glutes: .7, neck: .7 };

export const STRIKES: Strike[] = [
  // ---- punches
  { id: 'jab', name: 'Jab', n: '1', kind: 'punch', line: 'Fastest weapon. Measures the distance and opens everything else.', lands: 'Nose and chin', range: 'Long', lit: { front_delts: 1, triceps: 1, side_delts: .7, calves: .7, obliques: .6 },
    steps: [[400, 'Guard', 'No wind-up. The right hand leaves from where it already is.'], [540, 'Step', 'Push off the left foot; the right foot glides in a few centimetres.'], [690, 'Land', 'Foot and fist land together. Palm turns down, right shoulder covers your chin.'], [1150, 'Snap back', 'Straight back to the face, faster than it went out.']],
    key: 'Shoulder to chin, straight out, straight back.', power: 'Step in with it, so your bodyweight travels with the fist.', fault: 'Pawing with no snap, or the hand dropping on the way home.', when: 'To start, to measure, to interrupt them. Double it: the second lands because they reacted to the first.', drill: '3 minutes on the bag, jab only, every one back to the cheek. Then step-in jabs from out of range.',
    more: [['Their lead hand is in the way', 'Southpaw against orthodox, the two front hands clash. Jab over the top of theirs, or tap it down and go.']] },
  { id: 'cross', name: 'Left cross', n: '2', kind: 'punch', line: 'Your power straight, and the southpaw money punch.', lands: 'Chin', range: 'Long', lit: PUNCH_L,
    steps: [[560, 'Load', 'Weight settles on the ball of the left foot. Hands do not move yet.'], [660, 'Heel, then hip', 'The left heel turns out and the left hip drives forward, before the fist.'], [760, 'Land', 'Shoulder, then fist, straight down the middle. Right glove on your face.'], [1250, 'Home', 'Back to the left cheek on the same line.']],
    key: 'Heel turns, hip goes, fist arrives last.', power: 'Floor → hip → shoulder → fist, and hit 10cm behind the target.', fault: 'A flat left heel, which makes it an arm punch, or your head going past the front knee.', when: 'Behind the jab, or as they jab. Get your front foot OUTSIDE theirs first and it has a clear road.', drill: 'Freeze at full reach in a mirror: heel up and turned, left shoulder under the chin, right hand on the face.' },
  { id: 'rhook', name: 'Right hook', n: '3', kind: 'punch', line: 'The lead hook. A turn of the body, not a swing of the arm.', lands: 'Jaw', range: 'Close', lit: HOOK,
    steps: [[570, 'Load', 'A little weight onto the right foot. The hand stays by the face.'], [680, 'Elbow up', 'Elbow rises level with the fist, arm bent about 90°.'], [780, 'Pivot and land', 'The right heel turns out and the whole body turns the arm through.'], [1250, 'Home', 'Stop past the centre line and come straight back.']],
    key: 'Pivot the front foot; the arm is a fixed frame.', power: 'All of it is the pivot. Turn through them as if the target were behind.', fault: 'Winding up or swinging wide, and a bent wrist.', when: 'After the left cross: that turn has already loaded it.', drill: '2-3 on the bag, 3 rounds. Count "turn-turn", not "punch-punch".',
    more: [['Fist', 'Close in, palm facing you: it lines the wrist up and is kinder to it. Further out, palm down.']] },
  { id: 'lhook', name: 'Left hook', n: '4', kind: 'punch', line: 'The rear hook. Short, and only in close.', lands: 'Jaw', range: 'Close', lit: HOOK,
    steps: [[560, 'Load', 'Weight on the left foot, glove by the cheek.'], [680, 'Elbow up', 'The elbow comes up level with the fist as the left heel turns.'], [780, 'Land', 'The left hip drives round; short arm, right hand on the face.'], [1250, 'Home', 'Back to the cheek.']],
    key: 'Back hip drives it; keep it short.', power: 'The back hip. The arm is the end of the rope.', fault: 'Throwing it from long range, where it loops and they see it.', when: 'After a right hook, or when they lean to their right.', drill: '3-4-3 at close range, hands snapping home.' },
  { id: 'rupper', name: 'Right uppercut', n: '5', kind: 'punch', line: 'Up the middle with the front hand.', lands: 'Chin', range: 'Close', lit: { quads: 1, glutes: 1, biceps: 1, front_delts: 1, obliques: .8, calves: .6 },
    steps: [[600, 'Dip', 'Bend the knees and sink slightly to the right. Bend the knees, not the waist.'], [700, 'Drive', 'The legs push up and the right hip starts to turn.'], [800, 'Land', 'Palm facing you, elbow in, up through the chin.'], [1250, 'Home', 'Straight back to the guard.']],
    key: 'Dip, then stand up through it.', power: 'The legs straighten as the fist rises.', fault: 'Dropping the hand first. They see it and your face is open.', when: 'When they duck, lean in, or hide behind a high guard.', drill: '1-5-2 on the bag: short, no wind-up.' },
  { id: 'lupper', name: 'Left uppercut', n: '6', kind: 'punch', line: 'The heavy one: back hip up through the guard.', lands: 'Chin', range: 'Close', lit: { quads: 1, glutes: 1, biceps: 1, front_delts: 1, obliques: 1, calves: .8 },
    steps: [[600, 'Dip', 'Sink to the left so the left knee loads.'], [700, 'Drive', 'The left heel turns; the hip goes forward and up.'], [800, 'Land', 'Palm towards you, short and tight up the middle.'], [1250, 'Home', 'Back to the left cheek.']],
    key: 'Left knee loads, hip lifts the fist.', power: 'It should feel like standing up through the punch.', fault: 'A big swing from the waist.', when: 'As they duck under your hook, or after a 3.', drill: '3-6-3, one round, close to the bag.' },
  { id: 'straightbody', name: 'Straight to the body', kind: 'punch', line: 'Same cross, lower target. It brings the hands down.', lands: 'Solar plexus', range: 'Long', lit: { ...PUNCH_L, quads: 1 },
    steps: [[600, 'Sink', 'Bend the knees until your shoulders are level with the target.'], [780, 'Land', 'The same cross: heel, hip, fist. Chin behind the left shoulder.'], [1300, 'Up', 'Back up into your stance, hands first.']],
    key: 'Knees bend; the back stays straight.', power: 'Sit into the front leg as it lands.', fault: 'Bending at the waist. Your head drops onto their knee.', when: 'After a few head shots. Then throw the same cross upstairs.', drill: '1 to the body, 2 to the head; then 2 body, 2 head.' },
  { id: 'body', name: 'Left hook to the liver', kind: 'punch', line: 'The fight-ender. Your power hand is on the liver side.', lands: 'Liver, under the ribs', range: 'Close', lit: { ...HOOK, quads: 1, lats: .6 },
    steps: [[600, 'Sink left', 'Knees bend, weight on the left leg, elbow near your hip.'], [700, 'Turn', 'The left heel turns and the hip starts to come round.'], [800, 'Dig', 'Up and in under the last rib, palm facing you.'], [1320, 'Up', 'Come back up behind your guard.']],
    key: 'Drop with the knees, dig up under the ribs.', power: 'Lift with the legs as you turn. The angle is up, not across.', fault: 'Leaning forward, head over their knees.', when: 'After 1-2 to the head has pulled their elbows up.', drill: '1-2 high, then left hook low, 3 rounds.',
    more: [['Why it is the left', 'The liver is on their right side. You stand facing them, so that is your left. Orthodox videos use the lead hook; you use the back hand.']] },
  { id: 'shovel', name: 'Shovel hook', kind: 'punch', line: 'Half hook, half uppercut, slipped in under the elbow.', lands: 'Ribs', range: 'Close', lit: { ...HOOK, quads: .8 },
    steps: [[600, 'Load', 'Dip right; elbow tight to your own hip.'], [700, 'Start', 'Palm up and in, fist on a 45° line.'], [800, 'Land', 'Hip and shoulder turn it up under their elbow.'], [1300, 'Home', 'Straight back to the guard.']],
    key: 'Elbow glued to the hip.', power: 'The elbow rides on your hip, so the hip does the hitting.', fault: 'The elbow flaring, which makes it a weak wide hook.', when: 'In close, when their elbows cover the sides.', drill: 'Forehead near the bag: 10 short shovels each side, no space between you.' },
  { id: 'overhand', name: 'Overhand left', kind: 'punch', line: 'Over the top of a lazy jab.', lands: 'Temple, over their arm', range: 'Middle', lit: { glutes: 1, obliques: 1, front_delts: 1, side_delts: 1, lats: .8, triceps: .8 },
    steps: [[560, 'Step off line', 'Right foot steps out to the right; your head leaves the line of the jab.'], [690, 'Arc', 'The left hand goes up and over, elbow high.'], [810, 'Land', 'Down onto the side of the head, heel turned like a cross.'], [1330, 'Home', 'Hands up. You are in close now.']],
    key: 'Head goes one way, hand comes over the other.', power: 'The same hip turn as the cross.', fault: 'Looping it without moving your head.', when: 'As they jab, or when their lead hand drops.', drill: 'Partner holds out a slow jab: step right and go over it, 10 reps.' },
  { id: 'checkhook', name: 'Check hook', kind: 'punch', line: 'They rush in, you hit and are gone.', lands: 'Jaw, as they charge', range: 'Middle', lit: { ...HOOK, adductors: .8 },
    steps: [[660, 'Wait', 'Let them come. The right hand loads by your face.'], [830, 'Hook', 'The right hook lands as they step in.'], [1060, 'Swing round', 'Pivot on the right foot; the left foot swings behind you.'], [1300, 'Angle', 'They run past where you were. You are on their side.']],
    key: 'Hook and pivot in one beat.', power: 'They supply it: they run onto the punch.', fault: 'Hooking without the pivot, so you stay in their path.', when: 'Against pressure fighters. Very good for a tall fighter, who they have to rush.', drill: 'Partner walks forward with pads: 1, 1, check hook, pivot.' },
  { id: 'backfist', name: 'Spinning backfist', kind: 'punch', line: 'A surprise. Once or twice a fight.', lands: 'Side of the head', range: 'Middle', lit: { rear_delts: 1, mid_back: 1, obliques: 1, glutes: 1, calves: .7 },
    steps: [[580, 'Step across', 'The right foot steps across to your left.'], [760, 'Turn', 'Your back passes them. The head turns first.'], [890, 'Look', 'Spot the target over your left shoulder.'], [1010, 'Land', 'The arm whips round, back of the fist.'], [1500, 'Guard', 'Finish the turn with your hands up.']],
    key: 'Look before you let it go.', power: 'The spin. Keep the arm loose until it lands.', fault: 'Spinning blind: you show your back to someone you cannot see.', when: 'After a kick that misses and turns you. Check your gym allows it.', drill: '5 slow turns, stopping when your eyes find the target. Add the arm after.' },
  { id: 'superman', name: 'Superman punch', kind: 'punch', line: 'Fake the kick, throw the cross.', lands: 'Chin, from far out', range: 'Long', lit: { ...PUNCH_L, hamstrings: 1, quads: .8 },
    steps: [[620, 'Fake', 'The left knee comes up as if you are kicking.'], [760, 'Kick back', 'Drive that leg back behind you; the right leg pushes off.'], [900, 'Land it', 'The cross goes out as the leg goes back.'], [1380, 'Settle', 'Land balanced, in your stance.']],
    key: 'Leg back, hand forward, same moment.', power: 'The leg kicking back throws the hip forward.', fault: 'Jumping up instead of forward.', when: 'After they have felt a few real kicks.', drill: 'No jump at first: knee up, kick it back, touch the bag with the left hand.' },

  // ---- kicks
  { id: 'lkick', name: 'Left body kick', kind: 'kick', line: 'The hardest strike you own, straight to the liver side.', lands: 'Liver and ribs', range: 'Middle', lit: ROUND,
    steps: [[560, 'Step out', 'The right foot steps out to the right, toes turned out. That opens the hip.'], [710, 'Swing', 'The leg comes up and round as the standing foot starts to turn.'], [850, 'Hip over, land', 'The hip rolls over and the SHIN lands. Standing heel points at them.'], [1380, 'Back', 'Return the same way into your stance.']],
    key: 'Step out, pivot, hip over, shin.', power: 'The hip turning over and the pivot, not the leg. Kick 30cm through them.', fault: 'A flat standing foot, or flicking from the knee.', when: 'Off the 1-2, when their hands are high. Open stance leaves that side wide open.', drill: 'Wall drill: hold on, step, pivot, hip over, 10 slow. Then 3 × 10 on the bag.',
    more: [['Knee first?', 'No. Lifting the knee straight up first stops the hip turning over. The knee rises as the hip turns.'], ['Your hands', 'The left arm swings down and back, the right hand stays on your face.']] },
  { id: 'lowkick', name: 'Left low kick', kind: 'kick', line: 'Inside of the front leg. Breaks their stance.', lands: 'Inside of the lead thigh', range: 'Middle', lit: ROUND,
    steps: [[560, 'Step out', 'The same step as the body kick.'], [700, 'Swing', 'The leg comes round, hip starting to turn.'], [830, 'Chop', 'Shin chops slightly down into the thigh.'], [1340, 'Back', 'Hands up. Low kicks get punched back.']],
    key: 'Same kick, shin chopping down.', power: 'Drop your weight into it as it lands.', fault: 'Kicking with the foot. It hurts you, not them.', when: 'After the cross, when their weight is on that leg.', drill: '2 then low kick, 3 × 10. On your bag, never as low as the base.',
    more: [['Outside of the back leg', 'If they stand square, the same kick lands on the outside of their right thigh.']] },
  { id: 'leadlow', name: 'Right low kick', kind: 'kick', line: 'Front leg, outside of their front leg. Quick and annoying.', lands: 'Outside of the lead thigh', range: 'Middle', lit: ROUND,
    steps: [[540, 'Close the feet', 'The left foot steps up behind the right.'], [670, 'Lift', 'The right leg comes out and round.'], [800, 'Land', 'Hip over, shin into the outside of the thigh.'], [1300, 'Back', 'Put it down in your stance.']],
    key: 'Step up, hip over, shin.', power: 'The step up gives the front leg something to push from.', fault: 'Flicking it with no hip.', when: 'After the jab. The two front legs line up, so it is always there.', drill: '1, step up, right low kick, 3 × 10.' },
  { id: 'calf', name: 'Calf kick', kind: 'kick', line: 'Short, fast, and lands under most checks.', lands: 'Outside of the calf', range: 'Middle', lit: ROUND,
    steps: [[540, 'Step up', 'A small step of the left foot.'], [670, 'Out', 'The right leg goes out low. Hands up.'], [790, 'Cut', 'Shin angled down into the calf.'], [1280, 'Back', 'In and out before they answer.']],
    key: 'Small, low, quick.', power: 'Timing: catch the leg with their weight on it.', fault: 'Kicking a turned shin. Bone on bone hurts both of you.', when: 'As their lead foot lands on a step.', drill: 'Partner steps, you touch the calf. Light only.' },
  { id: 'highkick', name: 'Left head kick', kind: 'kick', line: 'Open side, past their back hand.', lands: 'Side of the head', range: 'Middle', lit: { ...ROUND, adductors: 1 },
    steps: [[560, 'Step out', 'A deeper step than the body kick.'], [720, 'Knee high', 'The knee comes up and across first.'], [880, 'Land', 'Lean away, hip right over, shin to the head.'], [1440, 'Back', 'Bring it back; do not fall away from it.']],
    key: 'Knee high, lean, hip over.', power: 'Speed, not effort. A relaxed leg is a fast leg.', fault: 'Forcing the height on stiff hips.', when: 'After body kicks have brought their hand down.', drill: 'Body, body, head: same start each time.', more: [['Hips', 'The height comes from hip mobility. Do the Hips & power routine first.']] },
  { id: 'switch', name: 'Switch kick', kind: 'kick', line: 'Turns the front leg into a power kick.', lands: 'Ribs, their left side', range: 'Middle', lit: ROUND,
    steps: [[560, 'Switch', 'A tiny hop swaps the feet. Hands do not move.'], [660, 'Land', 'The left foot is in front, and the right leg is loaded.'], [900, 'Kick', 'Pivot on the left, hip over, shin to the body.'], [1440, 'Back', 'Land back in southpaw.']],
    key: 'Tiny switch, no pause.', power: 'The switch loads the hip like a spring.', fault: 'A big jump, or stopping after the switch.', when: 'After a jab, so the switch looks like a step.', drill: '10 switches with no kick, then 3 × 8 with it.', more: [['Liver?', 'No. This one lands on their left. Your liver kick is the left leg.']] },
  { id: 'teep', name: 'Teep', kind: 'kick', line: 'The jab of the legs. Your height makes it a wall.', lands: 'Stomach or hip', range: 'Long', lit: { hip_flexors: 1, quads: 1, abs: 1, glutes: .8 },
    steps: [[660, 'Knee up', 'The knee comes straight up to your chest first.'], [860, 'Push', 'Hips drive forward; ball of the foot into the stomach.'], [1080, 'Pull back', 'Fast. A leg left out gets caught.'], [1380, 'Guard', 'Foot down in your stance.']],
    key: 'Knee to chest, then push with the hips.', power: 'The hip travelling forward. The left teep has more of it.', fault: 'Flicking from the knee.', when: 'To stop them coming in, or to push them onto the back foot.', drill: '3 × 10 each leg, holding the knee up for a second first.' },
  { id: 'sidekick', name: 'Side kick', kind: 'kick', line: 'A long, straight stop with the heel.', lands: 'Body', range: 'Long', lit: { glutes: 1, quads: 1, obliques: 1, adductors: .7 },
    steps: [[680, 'Chamber', 'The knee lifts across you as the standing foot turns.'], [880, 'Drive', 'Heel straight out; hips and shoulders in one line behind it.'], [1120, 'Retract', 'Back along the same line.'], [1440, 'Guard', 'Down into your stance.']],
    key: 'Heel, hip, shoulder in one line.', power: 'Turning the hip over so the glute pushes.', fault: 'Hitting with the flat of the foot, hips still facing them.', when: 'As they step in.', drill: '5 slow each side against a wall, holding the end.', more: [['Never the knee', 'Kicking the knee joint is banned in most gyms and wrecks it. Body or thigh.']] },
  { id: 'spinback', name: 'Spinning back kick', kind: 'kick', line: 'A donkey kick on the turn. Ends fights to the body.', lands: 'Stomach and liver', range: 'Middle', lit: { glutes: 1, hamstrings: 1, quads: .8, obliques: .8, mid_back: .5 },
    steps: [[600, 'Step across', 'The right foot steps across and turns.'], [780, 'Back to them', 'Your head is already coming round.'], [890, 'Look, tuck', 'See the target over your left shoulder; knee tucked.'], [1010, 'Kick', 'Heel straight back into the body.'], [1600, 'Guard', 'Finish the turn, hands up.']],
    key: 'Look, then push the heel straight back.', power: 'The glute. It is the strongest push you have.', fault: 'Swinging the leg round instead of straight.', when: 'When they step in after your kick.', drill: '5 slow each side on the bag, freezing at full reach.' },
  { id: 'question', name: 'Question mark kick', kind: 'kick', line: 'Starts as a body kick, ends at the head.', lands: 'Side of the head', range: 'Middle', lit: { ...ROUND, adductors: 1 },
    steps: [[560, 'Same start', 'Exactly your body kick step.'], [740, 'Show it', 'Knee up, as if it is going to the ribs.'], [860, 'Turn over', 'As their arm drops, the hip rolls further.'], [980, 'Whip', 'The foot flicks up and over to the head.'], [1540, 'Back', 'Return to your stance.']],
    key: 'Sell the body kick.', power: 'The whip from the knee, with the hip already over.', fault: 'Showing it before they have felt a body kick.', when: 'After two or three real body kicks.', drill: 'Slow, holding a wall: knee up, pause, roll, extend.' },
  { id: 'axe', name: 'Axe kick', kind: 'kick', line: 'Up the outside, heel down. Rare.', lands: 'Head or collarbone', range: 'Middle', lit: { hip_flexors: 1, hamstrings: 1, glutes: 1, abs: .8 },
    steps: [[700, 'Lift', 'The left leg rises on the outside of their guard.'], [840, 'Top', 'As high as your hamstrings allow.'], [1000, 'Drop', 'Pull the heel down hard.'], [1560, 'Guard', 'Foot down, hands up.']],
    key: 'Up loose, down hard.', power: 'Pulling the leg down with the glute and hamstring.', fault: 'Trying it cold. It needs flexible hamstrings.', when: 'Against a tight high guard, standing square.', drill: 'Straight-leg swings, 2 × 10 each side, before you ever throw it.' },

  // ---- close range
  { id: 'knee', name: 'Left knee', kind: 'close', line: 'Hips forward, straight through the middle.', lands: 'Stomach and liver', range: 'Close', lit: { hip_flexors: 1, abs: 1, glutes: 1, calves: .8, lats: .7 },
    steps: [[620, 'Grip', 'Hands behind the head, one over the other. Elbows squeeze in.'], [740, 'Lift', 'The left knee starts as you pull them down.'], [860, 'Drive', 'Up on the right toes, hips FORWARD, point of the knee in.'], [1420, 'Reset', 'Foot back, posture tall.']],
    key: 'Hips forward, not knee higher.', power: 'The pull down and the hips meeting in the middle.', fault: 'Hips back, leaning away. No bodyweight in it.', when: 'In the clinch, or when they duck in.', drill: 'Light grip on the top of the bag (yours tips): 3 × 10 each side.' },
  { id: 'flyknee', name: 'Flying knee', kind: 'close', line: 'When they drop their head.', lands: 'Chest or chin', range: 'Middle', lit: { calves: 1, quads: 1, glutes: 1, hip_flexors: 1, abs: .8 },
    steps: [[600, 'Load', 'Step through with the left foot and sink.'], [780, 'Jump', 'Off the left foot, forward as well as up.'], [960, 'Drive', 'The right knee comes through the middle, hands on the head.'], [1420, 'Land', 'Balanced, hands up.']],
    key: 'Forward first, then up.', power: 'The run-up. You are the weight.', fault: 'Jumping straight up, and throwing it too often.', when: 'They duck or back onto the ropes.', drill: 'Step, jump, knee to a pad, 3 × 5. Skip it when your ankle is sore.' },
  { id: 'elbow', name: 'Left elbow', kind: 'close', line: 'A very short hook. Muay Thai rules only.', lands: 'Jaw or brow', range: 'Close', lit: { obliques: 1, glutes: 1, side_delts: 1, chest: .8, front_delts: .8 },
    steps: [[560, 'Step in', 'Kissing distance, or it will not land.'], [670, 'Lift', 'The elbow comes up; the hand stays by your own chest.'], [780, 'Slice', 'Hip and shoulder turn the point of the elbow through.'], [1250, 'Guard', 'Hand back to the cheek.']],
    key: 'Hand stays home, elbow travels.', power: 'The hip turn. It weighs more than the arm.', fault: 'Reaching for it from too far out.', when: 'After a hook, when you are both still close.', drill: '2-3-left elbow on the bag, close in.', more: [['Coming down', 'The same elbow falling diagonally onto the brow answers someone ducking in.']] },
  { id: 'upelbow', name: 'Uppercut elbow', kind: 'close', line: 'Between the gloves.', lands: 'Chin', range: 'Close', lit: { front_delts: 1, quads: 1, glutes: 1, abs: .8, triceps: .6 },
    steps: [[580, 'Dip', 'Small bend of the knees, step in.'], [690, 'Start', 'The glove slides back past your ear.'], [790, 'Rise', 'Elbow straight up the middle as the legs push.'], [1260, 'Guard', 'Straight down to your guard.']],
    key: 'Comb your hair with the glove.', power: 'The legs, as in an uppercut.', fault: 'Swinging it wide.', when: 'Against a tight high guard, or as they duck.', drill: '1, step in, elbow up. 3 × 8 each side.' },

  // ---- defence
  { id: 'slip', name: 'Slip', kind: 'defence', line: 'Move the head a fist, then punish it.', lands: 'Their right hand misses', range: 'Long', lit: DEF,
    steps: [[520, 'See it', 'Eyes on the chest. Their right hand is coming.'], [740, 'Slip left', 'Knees bend, shoulders turn, head goes outside the punch.'], [1060, 'Load', 'Your left side is already loaded.'], [1200, 'Counter', 'Left cross while their hand is still out.']],
    key: 'Knees and shoulders, one fist of movement.', power: 'Every slip should end in a punch.', fault: 'Bending at the waist or moving too far to answer.', when: 'Against straight punches.', drill: 'Partner throws slow straights for 2 minutes. Slip, then slip and cross.' },
  { id: 'roll', name: 'Roll', kind: 'defence', line: 'A U under the hook.', lands: 'Their hook goes over', range: 'Close', lit: { quads: 1, glutes: 1, abs: .8, neck: .6 },
    steps: [[480, 'See it', 'The hook starts wide.'], [640, 'Down', 'Sit straight down with the knees, hands up.'], [790, 'Under', 'Cross underneath it, eyes on them.'], [1120, 'Up', 'Come up on the other side, loaded to hit.']],
    key: 'Sit, slide, stand.', power: 'You come up loaded for your own hook.', fault: 'Ducking at the waist with your head down.', when: 'Against hooks.', drill: 'A rope at shoulder height: roll under it, step forward, 2 rounds.' },
  { id: 'parry', name: 'Parry', kind: 'defence', line: 'A tap, not a reach.', lands: 'Their jab goes past', range: 'Long', lit: { front_delts: 1, forearms: 1, chest: .6, obliques: .6 },
    steps: [[560, 'See it', 'Their jab leaves.'], [680, 'Tap', 'The right palm turns it a few centimetres, by your face.'], [960, 'Step', 'Feet follow as their hand goes home.'], [1120, 'Counter', 'Left cross down the open middle.']],
    key: 'Your hand moves as far as your own face.', power: 'The smaller the tap, the faster the counter.', fault: 'Reaching out to meet the punch.', when: 'Against the jab.', drill: 'Partner jabs, you parry only. Second round: parry, cross.' },
  { id: 'pullback', name: 'Pull back', kind: 'defence', line: 'Made for a long fighter.', lands: 'Their jab falls short', range: 'Long', lit: { quads: 1, abs: 1, glutes: .7, calves: .7 },
    steps: [[500, 'See it', 'Stay at the end of their range.'], [690, 'Lean back', 'Weight onto the left foot, chin down, hands up.'], [980, 'Come back', 'Follow their hand home.'], [1130, 'Counter', 'Left cross at full reach.']],
    key: 'Back foot takes the weight.', power: 'Your reach: they miss, you do not.', fault: 'Leaning so far that you cannot come back.', when: 'Against a single jab. Not against combinations.', drill: 'Partner jabs, you pull and touch the chest with the left.' },
  { id: 'cover', name: 'Block a hook', kind: 'defence', line: 'Answer the phone.', lands: 'Lands on your forearm', range: 'Close', lit: { forearms: 1, biceps: 1, side_delts: .8, neck: .8, abs: .7 },
    steps: [[520, 'See it', 'The hook comes round the side.'], [700, 'Phone', 'Left glove to the ear, elbow forward and tight.'], [860, 'Hold', 'Chin down, take it on the arm, eyes open.'], [1400, 'Answer', 'Hit back at once, or pivot out.']],
    key: 'Glove on the ear, elbow tight.', power: 'Tense as it lands, loose straight after.', fault: 'A gap between glove and head.', when: 'Hooks and head kicks you cannot avoid.', drill: 'Partner taps both sides at 30%. Block, then block and return 3-2.', more: [['Body shots', 'Drop the same elbow onto your hip and breathe out. Do not bend forward.']] },
  { id: 'check', name: 'Check a low kick', kind: 'defence', line: 'Shin up, so their shin pays.', lands: 'Lands on your shin', range: 'Middle', lit: { hip_flexors: 1, shins: 1, quads: .8, abs: .8 },
    steps: [[540, 'See it', 'Their hip turns.'], [740, 'Lift', 'Right knee up and turned OUT, foot pulled up.'], [800, 'Take it', 'Tall, hands up, shin facing the kick.'], [1200, 'Down and hit', 'Foot down in your stance and counter with the 2.']],
    key: 'Knee up and out, stay tall.', power: 'Foot down, cross straight away.', fault: 'Knee pointing forward, so it lands on the muscle.', when: 'Any low kick you see in time.', drill: 'Partner kicks at 20%: check, 2. 10 each side.' },
  { id: 'catch', name: 'Catch a body kick', kind: 'defence', line: 'They are on one leg. Use it.', lands: 'Trapped on your side', range: 'Middle', lit: { biceps: 1, forearms: 1, lats: 1, abs: .8, quads: .7 },
    steps: [[560, 'Step in a touch', 'Closer is softer: it lands nearer the knee.'], [760, 'Take it', 'Left arm low, right hand still high.'], [860, 'Wrap', 'The left arm scoops under, the right comes over.'], [1000, 'Hold', 'Now punch, sweep the standing leg, or walk them back.']],
    key: 'Scoop under, clamp to your ribs.', power: 'Act straight away. Most rules give you a second or two.', fault: 'Dropping both hands to catch, and getting kicked in the head.', when: 'Slow or tired body kicks.', drill: 'Partner kicks at 30%: catch, step, push. Then catch and cross.' },
];

export const strikeById = (id: string) => STRIKES.find(s => s.id === id);

/** Combinations worth owning, easy to hard. `ids` play one after the other in the 3D view. */
export interface Combo { name: string; call: string; ids: string[]; why: string }
export const COMBOS: Combo[] = [
  { name: 'The opener', call: '1-2', ids: ['jab', 'cross'], why: 'Jab to find the range, cross down the middle. Everything else is built on this one.' },
  { name: 'Turn and turn back', call: '1-2-3', ids: ['jab', 'cross', 'rhook'], why: 'The cross loads the right hook for free.' },
  { name: 'Your best weapon', call: '1-2-left kick', ids: ['jab', 'cross', 'lkick'], why: 'Hands bring their guard up, the kick goes under it to the liver.' },
  { name: 'Up, then liver', call: '2-3-left body', ids: ['cross', 'rhook', 'body'], why: 'Two to the head lift the elbows; the left hook goes under them.' },
  { name: 'Long man', call: 'teep-1-2', ids: ['teep', 'jab', 'cross'], why: 'Push them back, then hit them while they find their feet.' },
  { name: 'Leg, then head', call: '1-right low-2', ids: ['jab', 'leadlow', 'cross'], why: 'They look down at the leg; the cross comes over.' },
  { name: 'Between the gloves', call: '3-6-3', ids: ['rhook', 'lupper', 'rhook'], why: 'Round the side, up the middle, round the side.' },
  { name: 'Slip and punish', call: 'slip-2-3', ids: ['slip', 'rhook'], why: 'The slip loads the cross, the cross loads the hook.' },
  { name: 'Check and answer', call: 'check-2-3', ids: ['check', 'cross', 'rhook'], why: 'They are back on two feet just as your cross lands.' },
  { name: 'Close the distance', call: '1-2-elbow-knee', ids: ['jab', 'cross', 'elbow', 'knee'], why: 'Long to short: hands in, then the weapons that only work up close.' },
];
