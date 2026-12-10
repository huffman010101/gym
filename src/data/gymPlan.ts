import type { Sess } from '../lib/cycle';

/*
 * Gym → ★ Plan: the four sessions of the cycle, rebuilt 2026-12-05 from the owner's own
 * list (no med balls, no dips, no bench — wrists — no carries; sprints, trap bar, leg curl,
 * leg extension and calves on legs). Every exercise is defined once here: how it is logged,
 * its rest, its weight step and whether the lift tracker follows it (`track`). The tracker's
 * list (LIFTS) and the cycle's lift → session map are derived from this, so change it here only.
 * `heavy` marks the one strength lift per session. `since` = the date a tracked lift's rep
 * range last changed (older sets stop counting toward bests/stalls). Ids are permanent —
 * workout history and the tracker are keyed on them.
 */

/** log: 'kg' = weight + reps · 'reps' = reps only · 'tick' = just tick it off. unit labels the reps column. rest in seconds. */
export interface Ex {
  id: string; log: 'kg' | 'reps' | 'tick'; unit?: string; rest: number; name: string; sets: string; how: string; why: string;
  heavy?: boolean; optional?: boolean;
  /** kg exercises: smallest weight jump, what the kg means, bodyweight added (pull-ups), tracked in the lift tracker */
  step?: number; load?: string; bw?: boolean; track?: boolean; since?: string;
}
export interface Session { id: Sess; name: string; focus: string; note: string; exercises: Ex[] }

const NEW = '2026-12-05';

export const SESSIONS: Session[] = [
  { id: 'push', name: 'Push', focus: 'Chest, triceps, side delts', note: 'Incline is the main lift — heavy, then size work. Wrist-friendly: dumbbells, machine and cables only.', exercises: [
    { id: 'warmup_push', log: 'tick', rest: 0, name: 'Warm-up', sets: '5-7 min', how: '3 min easy bike or rower. Then band pull-aparts 2 × 15, arm circles both ways, 10 slow push-ups on the handles. Then the warm-up sets shown on the incline press.', why: 'Warm shoulders press more and stay healthy — your wrists and elbows like it too.' },
    { id: 'speed_pushup', log: 'reps', rest: 90, name: 'Speed push-up on handles', sets: '3 × 5', how: 'Push-up handles or dumbbells for a straight wrist. Lower under control, then push up as fast as you possibly can — hands stay on the handles, no clapping, no landing. Full rest.', why: 'Fast pressing for punching power without a med ball or a bent wrist. Power is trained fresh, first, at full speed.' },
    { id: 'incline', log: 'kg', rest: 150, heavy: true, step: 2.5, load: 'kg per hand', track: true, since: NEW, name: 'Incline DB press', sets: '4 × 6-8', how: 'Getting heavy dumbbells up: sit with them on your thighs, lie back and drive each knee up to kick them into place; at the end, bring them to your chest and sit up, or lower them to the floor — never drop them out to the sides. Bench at 30°. Dumbbells at chest level, wrists stacked over elbows, palms slightly turned in if your wrists prefer it. Lower slowly to a stretch, press up and slightly together. Shoulder blades pinned back.', why: 'Your main chest lift now — upper chest is what makes a chest look big in a T-shirt, and dumbbells let your wrists find their own angle.' },
    { id: 'chestpress', log: 'kg', rest: 120, step: 5, load: 'kg (machine)', track: true, since: NEW, name: 'Machine chest press (or flat DB press)', sets: '3 × 8-10', how: 'Seat so the handles line up with mid-chest. Neutral grip if the machine has one. Control the way back to a full stretch, drive out without locking hard.', why: 'Added to replace the bench and dips volume: heavy flat pressing with no barbell on your wrists.' },
    { id: 'fly', log: 'kg', rest: 60, step: 2.5, load: 'kg per side', name: 'High-to-low cable fly', sets: '3 × 12-15', how: 'Cables set high, step forward, slight bend in the elbows. Sweep the hands down and together in front of your lower chest, squeeze, then let them open wide to a stretch.', why: 'Chest stretch and squeeze with zero wrist load — the lower and inner chest.' },
    { id: 'lateral_push', log: 'kg', rest: 60, step: 2.5, load: 'kg per hand', name: 'Lateral raise', sets: '3 × 12-15', how: 'Light. Slight lean forward, lead with the elbows, raise to shoulder height, 2-3 seconds down.', why: 'Side delts on chest day too — shoulder width is the biggest part of the look.' },
    { id: 'pushdown', log: 'kg', rest: 60, step: 2.5, load: 'kg (stack)', name: 'Triceps pushdown', sets: '3 × 10-12', how: 'Rope or straight bar, elbows pinned to your ribs, push to full lockout, control back up to a stretch.', why: 'Triceps are two-thirds of the arm.' },
    { id: 'ohtri', log: 'kg', rest: 75, step: 2.5, load: 'kg (stack)', track: true, name: 'Overhead cable triceps extension', sets: '3 × 10-12', how: 'Facing away from the cable, rope behind your head, elbows pointing up. Lower to a deep stretch, extend to lockout.', why: 'The stretched position grows the triceps more than pushdowns — the pair covers the whole muscle.' },
    { id: 'cablecrunch', log: 'kg', rest: 60, step: 2.5, load: 'kg (stack)', name: 'Cable crunch', sets: '3 × 10-15', how: 'Kneel facing a high cable, rope beside your head, hips still. Curl your ribs down towards your hips by rounding the spine — the hips do not hinge. Squeeze hard at the bottom, control back up. Add weight like any other lift.', why: 'Abs are a muscle: loaded crunches make them thicker, so they show through at a higher body fat.' },
  ] },
  { id: 'pull', name: 'Pull', focus: 'Back width and thickness, biceps', note: 'Explosive pull-ups, then the heavy weighted pull-ups, then volume.', exercises: [
    { id: 'warmup_pull', log: 'tick', rest: 0, name: 'Warm-up', sets: '5-7 min', how: '3 min easy rower. Then a 30s dead hang, 2 × 8 scap pull-ups (hang, pull the shoulders down without bending the arms), band pull-aparts 2 × 15. Then the warm-up sets shown on the weighted pull-up.', why: 'Wakes the lats and grip up before explosive and heavy pulling.' },
    { id: 'explosive_pullup', log: 'reps', rest: 120, name: 'Explosive pull-up', sets: '3 × 3', how: 'From a dead hang, pull as fast as you can, chest towards the bar. Lower under control, reset, go again. Stop when a rep slows.', why: 'Pulling power for the clinch.' },
    { id: 'pullup', log: 'kg', rest: 180, heavy: true, step: 2.5, load: 'kg added', bw: true, track: true, name: 'Weighted pull-up', sets: '4 × 3-5', how: 'Slightly wider than shoulders, full hang, pull your elbows down into your back pockets, chest to the bar, 2-3 seconds down. Dip belt. Neutral-grip handles if your wrists or elbows complain.', why: 'The strength lift for your back and the best lat builder there is.' },
    { id: 'row', log: 'kg', rest: 120, step: 2.5, load: 'kg per hand', track: true, name: 'Chest-supported row', sets: '3 × 8-10', how: 'Face-down on a bench at 30-45°. Let the shoulder blades stretch forward, drive the elbows to your hips, squeeze for a beat.', why: 'Back thickness with no lower-back load.' },
    { id: 'pulldown', log: 'kg', rest: 90, step: 5, load: 'kg (stack)', name: 'Lat pulldown (or single-arm cable pulldown)', sets: '3 × 10-12', how: 'Lean back slightly, pull the bar to your upper chest driving the elbows down, full stretch at the top. Single-arm: kneel side-on, pull the elbow to your hip.', why: 'Added for lat width — the V-shape — with more volume than pull-ups alone.' },
    { id: 'facepull', log: 'kg', rest: 60, step: 2.5, load: 'kg (stack)', name: 'Face pull', sets: '3 × 12-15', how: 'Rope at face height. Pull apart towards your forehead, elbows high, knuckles to the ceiling at the end. Light, two-second squeeze.', why: 'Rear delts and shoulder health.' },
    { id: 'curl', log: 'kg', rest: 75, step: 2.5, load: 'kg per hand', track: true, name: 'Incline DB curl', sets: '3 × 10-12', how: 'Bench at 45-60°, arms hanging behind you. Curl without the elbows drifting forward, lower slowly to a full stretch.', why: 'The stretch on the biceps long head is where the growth is.' },
    { id: 'hammer', log: 'kg', rest: 60, step: 2.5, load: 'kg per hand', name: 'Hammer curl', sets: '3 × 10-12', how: 'Palms facing each other, elbows still, curl up and lower slowly. Neutral grip is the easiest curl on the wrists.', why: 'Replaces the carries: brachialis and forearms make the arm look thick from every angle.' },
    { id: 'neck_pull', log: 'kg', rest: 60, step: 1.25, load: 'kg', optional: true, name: 'Neck flexion + extension (optional)', sets: '2 × 12-15 each', how: 'Lying on a bench, plate on a towel on your forehead (face up) or the back of your head (face down). Slow, full range. Start with no weight or 2.5kg.', why: 'Keeps your head steady when you get hit, and a thick neck reads as dense. Start absurdly light.' },
  ] },
  { id: 'shoulders', name: 'Shoulders & Arms', focus: 'Width, traps and arms', note: 'Shoulder press is the main lift — heavy, then width and arms. Two days after Push.', exercises: [
    { id: 'warmup_sh', log: 'tick', rest: 0, name: 'Warm-up', sets: '5-7 min', how: '3 min easy bike or rower. Then band dislocates (or a towel) 2 × 10, band external rotations 2 × 12 each arm, one light set of 15 lateral raises. Then the warm-up sets shown on the shoulder press.', why: 'Shoulders are the joint that gets cranky first — five minutes here keeps them training.' },
    { id: 'ohp', log: 'kg', rest: 150, heavy: true, step: 2.5, load: 'kg per hand', track: true, since: NEW, name: 'Seated DB shoulder press', sets: '4 × 6-8', how: 'Back supported, dumbbells from ear height, elbows slightly forward, palms a little turned in if it suits your wrists. Press up and in, straight back down.', why: 'Your heavy shoulder lift now — replaces the barbell push press, which loads a bent-back wrist.' },
    { id: 'lateral', log: 'kg', rest: 60, step: 2.5, load: 'kg per hand', track: true, name: 'Lateral raise', sets: '4 × 12-20', how: 'Light, lead with the elbows, 2-3 seconds down. Last set to failure.', why: 'Second hit of the week on the muscle that most decides the Hemsworth look.' },
    { id: 'reardelt', log: 'kg', rest: 60, step: 2.5, load: 'kg per hand', name: 'Rear delt fly / reverse pec deck', sets: '3 × 12-15', how: 'Arms slightly bent, sweep out wide and back, squeeze the back of the shoulders for a second. Light.', why: 'Rear delts make the shoulders look round from every angle.' },
    { id: 'shrug', log: 'kg', rest: 75, step: 2.5, load: 'kg per hand', name: 'DB shrug', sets: '3 × 10-12', how: 'Heavy dumbbells at your sides, shrug straight up towards your ears, hold a second at the top, lower slowly. No rolling.', why: 'Added: with the carries gone, this is your trap work — traps and neck are what make a frame look dense.' },
    { id: 'preacher', log: 'kg', rest: 75, step: 2.5, load: 'kg', name: 'Preacher or Bayesian cable curl', sets: '3 × 10-12', how: 'Preacher: arms on the pad, lower all the way to a stretch (EZ bar or DB if a straight bar hurts your wrists). Bayesian: facing away from a low cable, arm behind you, curl forward.', why: 'Biceps from the stretched position — the second biceps day of the week.' },
    { id: 'sa_pushdown', log: 'kg', rest: 60, step: 2.5, load: 'kg (stack)', name: 'Single-arm cable pushdown', sets: '3 × 12-15', how: 'Handle or no handle, elbow pinned to your side, push to full lockout, slow back up.', why: 'Second triceps hit of the week, easy on the wrists.' },
    { id: 'legraise', log: 'reps', rest: 60, name: 'Hanging leg raise', sets: '3 × 10-15', how: 'Hang from a bar (straps if your grip goes first). Curl the pelvis up towards your ribs — the tilt is what makes it an ab exercise — then lower slowly with no swing. Bend the knees until straight legs are possible.', why: 'Lower abs, the second ab hit of the week. Abs recover fast, so twice a week is plenty.' },
  ] },
  { id: 'legs', name: 'Legs', focus: 'Speed first, then heavy, then the machines', note: 'Once a week, never the day before kickboxing. Sprints before any lifting.', exercises: [
    { id: 'warmup', log: 'tick', rest: 0, name: 'Warm-up + build-up runs', sets: '10 min', how: 'Easy jog, leg swings, A-skips, then 3-4 runs of about 40m at 60, 70, 80 and 90%.', why: 'Cold hamstrings plus sprints is how you tear something.' },
    { id: 'sprint', log: 'tick', rest: 90, name: 'Acceleration sprints', sets: '5 × 20m', how: 'Lean forward about 45°, drive the knees, rise gradually over 15-20m. Walk back for full recovery.', why: 'Your speed work: starting speed for closing distance and getting out of range.' },
    { id: 'jump', log: 'reps', rest: 90, name: 'Box jump', sets: '3 × 3', how: 'Arm swing, explode up, land softly. Step down, never jump down. Full reset between reps.', why: 'Explosive legs for kicks and getting in and out of range. Step down every time — your ankle.' },
    { id: 'trap', log: 'kg', rest: 180, heavy: true, step: 5, load: 'kg', track: true, name: 'Trap bar deadlift', sets: '4 × 3-5', how: 'Stand inside the bar, hips between a squat and a hinge, chest up, lats tight. Brace, push the floor away, hips and chest rise together. Reset the brace every rep. Straps if grip or wrists limit you.', why: 'Your whole-body strength lift with the least strain on the back.' },
    { id: 'legpress', log: 'kg', rest: 120, step: 5, load: 'kg (plates)', track: true, name: 'Leg press', sets: '3 × 8-12', how: 'Feet shoulder-width in the middle of the platform. Lower until your knees are well bent and your lower back is still flat on the pad, then drive up without locking the knees hard.', why: 'Added: your one big quad builder. The trap bar is mostly hips and hamstrings, so without this your quads only got leg extensions.' },
    { id: 'legcurl', log: 'kg', rest: 75, step: 5, load: 'kg (stack)', track: true, name: 'Leg curl (seated or lying)', sets: '3 × 10-12', how: 'Seated is best (more stretch). Curl hard, squeeze, lower slowly over 2-3 seconds.', why: 'Hamstrings — size, sprint speed and protection against pulls.' },
    { id: 'legext', log: 'kg', rest: 75, step: 5, load: 'kg (stack)', track: true, name: 'Leg extension', sets: '3 × 12-15', how: 'Lean back slightly, extend fully, squeeze the quads for a second, lower slowly.', why: 'Quad size — the teardrop above the knee.' },
    { id: 'calves', log: 'kg', rest: 60, step: 5, load: 'kg', name: 'Calf raise', sets: '3 × 12-15', how: 'Full stretch at the bottom with a pause, drive up, hold the top a second.', why: 'Calves finish the leg, and springy ankles protect against sprains.' },
    { id: 'ankle', log: 'tick', rest: 0, name: 'Ankle finisher', sets: '5 min', how: 'Banded eversion 2 × 15/side · tibialis raises 2 × 15 · single-leg balance 3 × 30s (eyes closed once easy) · hop and stick 2 × 5/side.', why: 'Your ankle is still rehabbing — this is what stops the next sprain.' },
  ] },
];

/** Planned number of sets from "4 × 3-5" → 4; anything without "×" ("10 min") is one. */
export const plannedSets = (e: Ex) => { const m = e.sets.match(/^(\d+)\s*×/); return m ? +m[1] : 1; };
/** The target reps from "4 × 3-5" → "3-5", "3 × 4/side" → "4". */
export const plannedReps = (e: Ex) => { const m = e.sets.match(/×\s*([\d-]+)/); return m ? m[1] : ''; };

/** The progression model for a weighted exercise: its rep range and weight step. */
export function liftOf(e: Ex) {
  const [lo, hi] = plannedReps(e).split('-').map(Number);
  return { id: e.id, name: e.name, lo: lo || 8, hi: hi || lo || 12, step: e.step ?? 2.5, unit: e.load ?? 'kg', bw: e.bw, since: e.since, sets: plannedSets(e), heavy: !!e.heavy };
}
/** The one form point that matters most on each exercise — shown on every exercise in a workout. */
const CUES: Record<string, string> = {
  speed_pushup: 'Straight wrists on the handles, body like a plank, shove the floor away as fast as you can.',
  incline: 'Shoulder blades pinned back and down, wrists over elbows, lower to a deep stretch at chest level.',
  chestpress: 'Handles at mid-chest, shoulders kept back — do not let them roll forward at the end.',
  fly: 'Fixed slight bend in the elbows, like hugging a big tree; feel the stretch when the arms open wide.',
  lateral_push: 'Lead with the elbows to shoulder height, no swinging — lighter than you think.',
  pushdown: 'Elbows pinned to your ribs; only the forearms move.',
  ohtri: 'Elbows pointing up and in; let the hands sink deep behind your head.',
  cablecrunch: 'Round your spine — ribs down to the hips. The hips stay still.',
  explosive_pullup: 'Dead hang, then pull as fast as possible, chest to the bar.',
  pullup: 'Elbows down into your back pockets, chest to the bar, full hang at the bottom.',
  row: 'Chest glued to the pad, elbows to your hips, pause the squeeze.',
  pulldown: 'Lean back a touch, pull the elbows down to your sides, full stretch at the top.',
  facepull: 'Pull to your forehead with the elbows high; knuckles to the ceiling at the end.',
  curl: 'Elbows stay back, behind your body; full stretch at the bottom.',
  hammer: 'Elbows still at your sides, no swinging.',
  neck_pull: 'Slow and small to start — never jerk.',
  ohp: 'Back flat on the pad, elbows slightly forward, press up and in.',
  lateral: 'Lead with the elbows to shoulder height, no swinging — lighter than you think.',
  reardelt: 'Lead with the backs of your hands; squeeze the back of the shoulders.',
  shrug: 'Straight up towards your ears, hold a second, no rolling.',
  preacher: 'Armpits on the pad, lower all the way, never bounce.',
  sa_pushdown: 'Elbow pinned to your side, full lockout, slow on the way up.',
  legraise: 'Curl the pelvis up to the ribs — no swinging.',
  sprint: 'Lean forward, drive the knees, push the ground back behind you.',
  jump: 'Land soft and quiet; step down, never jump down.',
  trap: 'Brace hard, push the floor away, hips and chest rise together.',
  legcurl: 'Hips pressed into the pad, curl hard, lower slowly.',
  legext: 'Squeeze the quads hard at the top for a full second.',
  legpress: 'Lower back stays flat on the pad — only go as deep as it stays there.',
  calves: 'Pause in the full stretch at the bottom — no bouncing.',
};
const SPEED = new Set(['speed_pushup', 'explosive_pullup', 'jump', 'sprint']);

/** How to do the reps on this exercise: explode (speed work), heavy (strength lift) or squeeze (size work). */
export function focusOf(e: Ex): { label: 'Explode' | 'Heavy' | 'Squeeze'; text: string; cue?: string } | null {
  const cue = CUES[e.id];
  if (SPEED.has(e.id)) return { label: 'Explode', text: 'Every rep as fast as possible, full rest. Stop the set the moment speed drops.', cue };
  if (e.log === 'tick') return null;
  if (e.heavy) return { label: 'Heavy', text: 'Controlled down, drive up fast. No squeezing and never to failure — stop 1-2 reps short.', cue };
  return { label: 'Squeeze', text: '2-3 seconds down to a full stretch, squeeze for a second at the top. Last set to failure.', cue };
}

export const ALL_EXERCISES = SESSIONS.flatMap(s => s.exercises.map(e => ({ ...e, sess: s.id })));

/** How to run it — every rule once. */
/** The whole game, in four steps — the first thing on the Plan. */
/** Before you train: warm-up and pre-workout food, behind a tap on the Plan. */
export const BEFORE_TRAINING: [string, string][] = [
  ['Warm-up, every session', '5-7 minutes: easy bike or rower, then the moves in the session\'s Warm-up tick, then the warm-up sets the workout shows on the heavy lift (about 50%, 70% and 85% of the day\'s weight, few reps, not logged). Legs has its own sprint warm-up.'],
  ['Main meal 1-2 hours before', 'Carbs + lean protein, low fat and fibre so it digests: chicken and a rice pouch, a bagel with ham, oats with yoghurt. Eat today on the Plan suggests one from your meal plan.'],
  ['Snack 30-60 minutes before (if it has been 3+ hours)', 'Fast carbs, small: a banana, a bagel or rice cakes with honey or jam, or a handful of dates. Add a yoghurt or a scoop of whey if you have not had protein for 3-4 hours.'],
  ['Caffeine — optional, the one pre-workout that works', 'About 200mg (two espressos, or a pre-workout with that much) 30-60 minutes before. Not after about 3pm if you train late — poor sleep costs more than the caffeine gives. Most "pre-workout" powders are mainly caffeine.'],
  ['Water', '500ml in the hour before, sipping through the session. A pinch of salt in it helps on kickboxing days.'],
  ['Creatine', '5g of creatine monohydrate every day, any time — it is the best-evidenced supplement for strength and size. Timing does not matter; taking it daily does.'],
  ['After', '40g+ protein and plenty of carbs within about 2 hours. Eat today switches to this when you finish a workout.'],
  ['Skip', 'Long static stretching before lifting (save it for the daily routine), heavy fatty meals before, and training fasted on heavy days.'],
];

/** Ramp-up sets before a heavy lift, from the day's working weight: ~50% × 5, 70% × 3, 85% × 1 (pull-ups: bodyweight, then half the added weight). */
export function warmupSets(e: Ex, working: number | undefined): string | null {
  if (!e.heavy || e.log !== 'kg') return null;
  const step = e.step ?? 2.5;
  const r = (x: number) => Math.max(0, Math.floor(x / step) * step);
  const f = (x: number) => (Number.isInteger(x) ? String(x) : String(+x.toFixed(2)));
  if (!working) return e.bw ? 'Bodyweight × 5, then a light added weight × 3' : 'About 50% × 5, 70% × 3, 85% × 1 of today\'s weight';
  if (e.bw) return `Bodyweight × 5 · +${f(r(working / 2))}kg × 3`;
  return `${f(r(working * 0.5))}kg × 5 · ${f(r(working * 0.7))}kg × 3 · ${f(r(working * 0.85))}kg × 1`;
}

export const THE_GAME: [string, string][] = [
  ['Turn up', 'Do the next session in the cycle — 4 lifts a week plus kickboxing. Missed sessions are the number one reason nothing changes.'],
  ['Beat the grey numbers', 'Hit Start, lift what is pre-filled, tick each set. That IS progression — the app adds weight when you have earned it.'],
  ['Eat the number', 'The target in Eat today, 180g protein every day, and weigh in 3-4 mornings a week so the target can adjust.'],
  ['Sleep 8 hours and give it time', 'Same exercises until the end of January. Visible change takes 8-12 weeks — take a photo every 4 weeks in Track → Physique.'],
];

/** How weights go up — a worked example on incline DB press (6-8 reps). Matches advise() in LiftTracker. */
export const PROGRESSION_EXAMPLE: [string, string, string][] = [
  ['Week 1', '37.5kg × 7, 6, 6, 6', 'Set 1 not at 8 yet → same weight, aim for 8'],
  ['Week 2', '37.5kg × 8, 7, 7, 6', 'Top of the range — but 40s are a big jump, so one more rep first: aim for 9'],
  ['Week 3', '37.5kg × 9, 8, 7, 7', 'Now the jump fits → 40kg next time, aim for 6+'],
  ['Week 4', '40kg × 7, 6, 6, 6', 'In the range at the new weight → same, aim for 8'],
];

/** How to run it — every rule once. */
export const RULES: [string, string][] = [
  ['Order', 'Speed work first, fast, full rest. Then the heavy lift. Then size work.'],
  ['The heavy lift (marked)', '4 sets, 2-3 minutes rest, stop each set 1-2 reps short — never to failure. 3-5 reps on pull-ups and the trap bar, 6-8 on the dumbbell presses.'],
  ['Size work', 'Do the sets written. 2-3 seconds down, a beat in the stretch, squeeze at the top. Stop 1-2 reps short, LAST set to failure.'],
  ['Wrists and bench', 'Bench is out on purpose: your wrists. Incline dumbbells build the same chest and let your wrists find their angle. Palms turned in a little, wraps on heavy presses. Sharp pain or swelling: stop that exercise and get it looked at.'],
  ['Deload every 6-8 weeks', 'One week with half the sets at the same weights.'],
];

/**
 * "How to train for muscle" — the evidence behind the rules, short. Shown collapsed under How to run it.
 * Numbers are for this plan; keep them in step with SESSIONS.
 */
export const TRAINING: [string, string][] = [
  ['Effort is the main thing', 'A set only builds muscle if it ends close to failure: 0-3 reps left in the tank. Most people stop 5+ short and wonder why nothing grows. Stop 1-2 short on most sets, take the last set of each size exercise to failure — not the heavy lifts.'],
  ['Reps', 'Anything from about 5 to 30 reps builds muscle IF it ends near failure. 6-12 is the most efficient (less fatigue than 20s, less joint stress than 3s). Strength needs heavier work too — that is why each day has one heavy lift at 3-8.'],
  ['Sets per muscle per week', 'Growth keeps rising with hard sets up to roughly 10-20 a week per muscle. Your plan gives about 10 for chest, back and quads, 9 for arms, 7 for side delts, 6 for abs. A lagging muscle gets 2-3 more sets — not a new exercise.'],
  ['How often', 'Training a muscle twice a week grows it slightly better than once, mostly because it spreads the sets out — past about 8-10 hard sets in one session, extra sets do little. Your arms and side delts get two days; chest, back and legs get one big session each, which is fine at this volume.'],
  ['Rest between sets', '2-3 minutes on the heavy and compound lifts, 1-2 minutes on isolation. Longer rest built more muscle than 1 minute in studies, because you lift more on the next set. Cutting rest to feel the burn costs you reps.'],
  ['Squeeze — yes, on the right lifts', 'On isolation work, rows and pulldowns, think about the muscle, pause and squeeze it for a second at the top. In one study, "squeeze the muscle" grew the biceps about twice as much as just moving the weight. On the heavy lifts and sprints, think about moving fast instead.'],
  ['The stretch matters most', 'Muscles grow best when loaded at their long, stretched position. Lower for 2-3 seconds, pause a beat at the stretch, never cut the bottom off a rep. When you can no longer do full reps on the last set, 2-3 half reps at the bottom are fine.'],
  ['Lift with intent', 'Controlled down, as fast as you can up — even when the bar moves slowly. Slow lifting on purpose (5-second ups) builds less.'],
  ['Progress', 'Same exercises, more reps then more weight — the grey numbers in a workout do this for you. If a lift stops moving for 3 sessions, check food and sleep before the programme.'],
  ['Recovery', 'Muscle is built between sessions: 8 hours sleep, 180g protein spread over 4 meals, and a deload week every 6-8 weeks. Being sore is not the goal and not a sign it worked.'],
  ['The honest bit', 'These come from meta-analyses of training studies, mostly on young men. They are averages — consistency over months beats any single detail here.'],
];
