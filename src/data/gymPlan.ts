import type { Sess } from '../lib/cycle';

/*
 * Gym → ★ Plan: the four sessions of the cycle. Each exercise shows name + sets;
 * tapping opens how and why. `heavy` marks the one strength lift per session
 * (4 × 3-5, 3 min rest, 1-2 reps in reserve). Keep the LiftTracker ranges and the
 * "sets per muscle" line in Programs.tsx in step with these sets.
 */

/** log: 'kg' = weight + reps · 'reps' = reps only · 'tick' = just tick it off. unit labels the reps column. rest in seconds. */
export interface Ex { id: string; log: 'kg' | 'reps' | 'tick'; unit?: string; rest: number; name: string; sets: string; how: string; why: string; heavy?: boolean }
export interface Session { id: Sess; name: string; focus: string; note: string; exercises: Ex[] }

export const SESSIONS: Session[] = [
  { id: 'push', name: 'Push', focus: 'Chest, triceps — and punching power', note: 'Throw first and fast, then the heavy bench, then size work.', exercises: [
    { id: 'throw', log: 'reps', unit: 'reps/side', rest: 120, name: 'Med ball rotational shot-put throw', sets: '3 × 4/side', how: 'Side-on to a wall in your stance, 3-5kg ball at your rear shoulder. Drive off the back foot, turn the hip, then the shoulder, and throw it as hard as you can. Full rest.', why: 'A cross with a ball: floor, hip, trunk, arm. Trains the speed that makes punches hit hard.' },
    { id: 'bench', log: 'kg', rest: 180, name: 'Bench press', sets: '4 × 3-5', heavy: true, how: 'Shoulder blades pinched and down, feet planted, slight arch, grip just wider than shoulders. Lower to the lower chest with elbows about 45°, drive up and slightly back. Spotter or safety pins.', why: 'Your upper-body strength lift and the base of punching power.' },
    { id: 'incline', log: 'kg', rest: 120, name: 'Incline DB press', sets: '3 × 8-10', how: 'Bench at 30°. Lower slowly to a stretch across the upper chest, press up and slightly together.', why: 'Upper chest — what makes a chest look big in a T-shirt.' },
    { id: 'dips', log: 'kg', rest: 120, name: 'Weighted dips', sets: '3 × 8-10', how: 'Lean forward about 30°, lower until upper arms are parallel to the floor, elbows tucked. Dip belt for weight.', why: 'Lower chest and triceps under a big stretch.' },
    { id: 'landmine', log: 'kg', unit: 'reps/side', rest: 90, name: 'Landmine punch press', sets: '3 × 6/side', how: 'Bar in a landmine or corner, end at your rear shoulder in your stance. Drive it up and out with one arm, turning the hip like a cross. Every rep fast.', why: 'Pressing strength in the line a straight punch travels.' },
    { id: 'lateral_push', log: 'kg', rest: 60, name: 'Lateral raise', sets: '3 × 12-15', how: 'Light. Slight lean forward, lead with the elbows, raise to shoulder height, 2-3 seconds down.', why: 'Side delts — shoulder width, the biggest part of the look.' },
    { id: 'pushdown', log: 'kg', rest: 60, name: 'Triceps pushdown', sets: '3 × 12', how: 'Elbows pinned to your ribs, push to full lockout, spread the rope, control back up to a stretch.', why: 'Triceps are two-thirds of the arm.' },
  ] },
  { id: 'pull', name: 'Pull', focus: 'Back, biceps — and clinch strength', note: 'Explosive pull-ups first, then the heavy weighted pull-ups, then volume.', exercises: [
    { id: 'explosive_pullup', log: 'reps', rest: 120, name: 'Explosive pull-up', sets: '3 × 3', how: 'From a dead hang, pull as fast as you can, chest towards the bar. Lower under control, reset, go again. Stop when a rep slows.', why: 'Pulling power for the clinch and grappling.' },
    { id: 'pullup', log: 'kg', rest: 180, name: 'Weighted pull-up', sets: '4 × 3-5', heavy: true, how: 'Slightly wider than shoulders, full hang, pull your elbows down into your back pockets, chest to the bar, 2-3 seconds down to a full stretch. Dip belt.', why: 'The strength lift for your back and the best lat builder there is.' },
    { id: 'row', log: 'kg', rest: 120, name: 'Chest-supported row', sets: '4 × 8-10', how: 'Face-down on a bench at 30-45°, dumbbells hanging. Let the shoulder blades stretch forward, drive the elbows to your hips, squeeze for a beat.', why: 'Back thickness with no lower-back load.' },
    { id: 'facepull', log: 'kg', rest: 60, name: 'Face pull', sets: '3 × 15', how: 'Rope at face height. Pull apart towards your forehead, elbows high, knuckles to the ceiling at the end. Light, two-second squeeze.', why: 'Rear delts and shoulder health under all the pressing.' },
    { id: 'curl', log: 'kg', rest: 75, name: 'Incline DB curl', sets: '3 × 10-12', how: 'Bench at 45-60°, arms hanging behind you. Curl without the elbows drifting forward, lower slowly to a full stretch.', why: 'The stretch on the biceps long head is where the growth is.' },
    { id: 'carry', log: 'kg', unit: 'm', rest: 120, name: "Heavy farmer's carry", sets: '3 × 30m', how: 'Heaviest dumbbells you can walk 30m with — tall, shoulders back, short steps. 2 minutes rest.', why: 'Grip, traps and a rigid trunk — winning the clinch and moving people.' },
    { id: 'neck_pull', log: 'kg', rest: 60, name: 'Neck flexion + extension', sets: '2 × 15 each', how: 'Lying on a bench, plate on a towel on your forehead (face up) or the back of your head (face down). Slow, full range. Start with no weight or 2.5kg.', why: 'Keeps your head steady when you get hit. Start absurdly light.' },
  ] },
  { id: 'shoulders', name: 'Shoulders & Arms', focus: 'Width, arms and overhead power', note: 'Slam and push press first and fast, then size work. Two days after Push.', exercises: [
    { id: 'slam', log: 'reps', rest: 90, name: 'Med ball overhead slam', sets: '3 × 5', how: 'Ball overhead, up on your toes, slam it into the floor as hard as you can, finishing in a half squat. Non-bouncing ball.', why: 'The whole body firing at once, at full speed.' },
    { id: 'pushpress', log: 'kg', rest: 180, name: 'Push press', sets: '4 × 3-5', heavy: true, how: 'Bar on the front of the shoulders, grip just outside them. Dip 10-15cm with the chest up, drive hard through the legs and punch the bar overhead, head through. Reset each rep.', why: 'Legs to hands in one fast line — the same transfer a punch uses — and heavier than any strict press.' },
    { id: 'ohp', log: 'kg', rest: 120, name: 'Seated DB shoulder press', sets: '3 × 8-10', how: 'Back supported, dumbbells from ear height, elbows slightly forward. Press up and in, straight back down without resting at the top.', why: 'Delt size after the heavy press.' },
    { id: 'lateral', log: 'kg', rest: 60, name: 'Lateral raise', sets: '4 × 12-20', how: 'Light, lead with the elbows, 2-3 seconds down. Last set to failure.', why: 'Second hit of the week on the muscle that most decides the Hemsworth look.' },
    { id: 'reardelt', log: 'kg', rest: 60, name: 'Rear delt fly / reverse pec deck', sets: '3 × 15', how: 'Arms slightly bent, sweep out wide and back, squeeze the back of the shoulders for a second. Light.', why: 'Rear delts make the shoulders look round from every angle.' },
    { id: 'ohtri', log: 'kg', rest: 75, name: 'Overhead cable triceps extension', sets: '3 × 10-12', how: 'Facing away from the cable, rope behind your head, elbows pointing up. Lower to a deep stretch, extend to lockout.', why: 'The stretched position grows the triceps more than pushdowns.' },
    { id: 'preacher', log: 'kg', rest: 75, name: 'Preacher or Bayesian cable curl', sets: '3 × 10-12', how: 'Preacher: arms on the pad, lower all the way to a stretch. Bayesian: facing away from a low cable, arm behind you, curl forward.', why: 'Biceps from the stretched position — the second biceps hit of the week.' },
    { id: 'neck_sh', log: 'kg', rest: 60, name: 'Neck flexion + extension', sets: '2 × 15 each', how: 'Same as Pull day: slow, full range, light.', why: 'Twice a week builds it fastest.' },
  ] },
  { id: 'legs', name: 'Legs', focus: 'The one leg day — fast first, then heavy', note: 'Once a week, never the day before kickboxing. Jumps and sprints before any lifting.', exercises: [
    { id: 'warmup', log: 'tick', rest: 0, name: 'Warm-up + build-up runs', sets: '10 min', how: 'Easy jog, leg swings, A-skips, then 3-4 runs of about 40m at 60, 70, 80 and 90%.', why: 'Cold hamstrings plus sprints is how you tear something.' },
    { id: 'jump', log: 'reps', rest: 90, name: 'Box jump or broad jump', sets: '3 × 3', how: 'Arm swing, explode, land softly. Step down from the box, never jump down. Full reset between reps.', why: 'Ankle, knee and hip firing together — explosive legs for kicks.' },
    { id: 'sprint', log: 'tick', rest: 90, name: 'Acceleration sprints', sets: '4 × 20m', how: 'Lean forward about 45°, drive the knees, rise gradually over 15-20m. Walk back for full recovery.', why: 'Starting speed — closing distance and getting out of range.' },
    { id: 'trap', log: 'kg', rest: 180, name: 'Trap bar deadlift', sets: '4 × 3-5', heavy: true, how: 'Stand inside the bar, hips between a squat and a hinge, chest up, lats tight. Brace, push the floor away, hips and chest rise together. Reset the brace every rep.', why: 'Your whole-body strength lift with the least strain on the back.' },
    { id: 'bss', log: 'kg', unit: 'reps/leg', rest: 120, name: 'Bulgarian split squat', sets: '3 × 8/leg', how: 'Rear foot on a bench, front shin near vertical, drop until the back knee is just off the floor. Front leg does the work.', why: 'Kicking and moving happen on one leg.' },
    { id: 'cossack', log: 'kg', unit: 'reps/side', rest: 75, name: 'Cossack squat', sets: '2 × 8/side', how: 'Wide stance, sit into one hip with the other leg straight, toes up, heel down. Only as deep as you control.', why: 'Hip range and adductor strength for kicks, and protection against groin strains.' },
    { id: 'nordic', log: 'reps', rest: 120, name: 'Nordic hamstring curl', sets: '2 × 5', how: 'Ankles anchored, body straight, lower forward as slowly as you can, catch with your hands, push back up.', why: 'The best-evidenced hamstring injury protection there is.' },
    { id: 'calves', log: 'kg', rest: 60, name: 'Calf raises (straight + bent knee)', sets: '2 × 15 each', how: 'Full stretch at the bottom, pause, drive up and hold a second. Straight knee, then seated.', why: 'Springy ankles and protection against rolled ankles.' },
    { id: 'ankle', log: 'tick', rest: 0, name: 'Ankle finisher', sets: '5 min', how: 'Banded eversion 2 × 15/side · tibialis raises 2 × 15 · single-leg balance 3 × 30s (eyes closed once easy) · hop and stick 2 × 5/side.', why: 'Stops the next ankle sprain. Still not right after two months, or it gives way? See a physio.' },
  ] },
];

/** How to run it — every rule once. */
export const RULES: [string, string][] = [
  ['Order', 'Power work first, fast, full rest. Then the heavy lift. Then size work.'],
  ['The heavy lift (marked)', '4 × 3-5, 3 minutes rest, stop each set 1-2 reps short — never to failure. All four sets hit 5 → add 2.5kg (5kg on the trap bar) and go back to 3s.'],
  ['Size work', 'Do the sets written. 2-3 seconds down, a beat in the stretch, squeeze at the top. Stop 1-2 reps short, LAST set to failure. Two sets total is half the plan.'],
  ['Log it', 'Hit Start on the session: tick each set as you go — the grey numbers are last time and your target, and the rest timer starts itself. Finish saves it to Track and sets next session\'s weights.'],
  ['Deload every 6-8 weeks', 'One week with half the sets at the same weights.'],
  ['Stuck?', 'Check the weigh-ins in Track first: not gaining means eat more. Then sleep (8 hours). Then the programme.'],
  ['Stick with it', 'These exercises stay the same until late January. Change the weights, not the plan — switching programmes is a common reason lifts stall.'],
];

/** Planned number of sets from "4 × 3-5" → 4; anything without "×" ("10 min") is one. */
export const plannedSets = (e: Ex) => { const m = e.sets.match(/^(\d+)\s*×/); return m ? +m[1] : 1; };
/** The target reps from "4 × 3-5" → "3-5", "3 × 4/side" → "4". */
export const plannedReps = (e: Ex) => { const m = e.sets.match(/×\s*([\d-]+)/); return m ? m[1] : ''; };
