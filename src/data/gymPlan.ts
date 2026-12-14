import type { Sess } from '../lib/cycle';

/*
 * Gym → ★ Plan: the five sessions of the cycle — Upper → Lower → Push → Pull → Legs — plus the optional ankle
 * routine. Redesigned 2026-12-14 for the owner's answers: physique first (a small dose of throws, sprints and
 * jumps keeps him explosive), 5 days × 45-60 min, priorities shoulders + upper chest, arms, back. Built so no
 * big muscle is trained on back-to-back days (each neighbour in the cycle shares no main muscle; cycle.ts
 * CLASH guards it when sessions get skipped), the trap bar and leg press never share a session, and every
 * upper muscle is trained twice a week (side delts three times).
 * Every exercise is defined once here: how it is logged, its rest, its weight step, its mode tag, how it
 * progresses and whether the lift tracker follows it (`track`). The tracker's list (LIFTS) and the cycle's
 * lift → session map are derived from this, so change it here only. `since` = the date a tracked lift's rep
 * range last changed. Ids are permanent — workout history and the tracker are keyed on them.
 * Still out on purpose: barbell bench, push press and weighted dips (wrists).
 */

/** The tag on each exercise: how to do the reps. */
export type Mode = 'explode' | 'throw' | 'heavy' | 'squeeze' | 'prehab';
/**
 * How the next session's numbers are worked out:
 * double = the tracker's double progression (weighted lifts) · ballistic = no auto increases, keep the implement
 * and chase speed · hold = seconds up to the top of the range, then a harder variant · bodyweight = reps up to the
 * top, then add load or a harder variant · none = warm-ups and routine ticks.
 */
export type Progression = 'double' | 'ballistic' | 'hold' | 'bodyweight' | 'none';
/** A session that can be started: the five in the cycle, plus the ankle routine (outside the cycle). */
export type SessId = Sess | 'ankle';

/** log: 'kg' = weight + reps · 'reps' = reps only · 'tick' = just tick it off. unit labels the reps column ('m', 's'). rest in seconds. */
export interface Ex {
  id: string; log: 'kg' | 'reps' | 'tick'; unit?: string; rest: number; name: string; sets: string; how: string; why: string;
  progression: Progression; mode?: Mode; heavy?: boolean; optional?: boolean;
  /** kg exercises: smallest weight jump, what the kg means, bodyweight added (pull-ups), tracked in the lift tracker */
  step?: number; load?: string; bw?: boolean; track?: boolean; since?: string;
  /**
   * Superset group within a session ('A', 'B', 'C'): the first listed is A1, the second A2. Each member's `rest`
   * runs after its own set — 0 on A1 means straight into A2. The heavy pair on Upper rests 90s after each.
   */
  superset?: string;
  /** Warm-up extras: a feeder set at ~50% × 8, or an empty-bar set before the ramp. */
  feeder?: boolean; emptyBar?: boolean;
}
export interface Session<I extends SessId = Sess> { id: I; name: string; focus: string; note: string; exercises: Ex[] }

const NEW = '2026-12-05';

export const SESSIONS: Session[] = [
  { id: 'upper', name: 'Upper', focus: 'Heavy chest + back, then side delts and arms', note: 'Your upper-body strength day. The incline and the pull-up alternate — one set of each, 90s between — so each still gets about 3 minutes of rest and the session stays under an hour.', exercises: [
    { id: 'warmup_upper', log: 'tick', rest: 0, progression: 'none', name: 'Warm-up', sets: '5-6 min', how: '3 min easy bike or rower. Band pull-aparts 2 × 15, band external rotations 2 × 12 each arm, 30s dead hang. Then 2 easy throws per side, then the ramp sets on the incline and the pull-up, alternating.', why: 'Warm shoulders press and pull more and stay healthy.' },
    { id: 'mb_shotput', log: 'kg', rest: 60, mode: 'throw', progression: 'ballistic', step: 1, load: 'kg ball', name: 'Med ball shot-put throw (rear hand)', sets: '3 × 3 each side', how: 'Fighting stance, side-on to a wall about 1m away. 3-4kg ball (soft wall ball or slam ball) resting in the rear-hand palm at the shoulder. Turn the back foot, hip, then shoulder through and push the ball into the wall like a cross. Let it drop. Reset every throw. No med ball, or wrists complain: landmine punch press — same movement with one hand on the end of a landmine bar.', why: 'Keeps your punch fast while the plan is physique-first: 4 minutes, nothing lands on the wrists, and fast throws before heavy pressing make the pressing feel crisper.' },
    { id: 'incline', log: 'kg', rest: 90, mode: 'heavy', progression: 'double', heavy: true, superset: 'A', step: 2.5, load: 'kg per hand', track: true, since: NEW, name: 'Incline DB press', sets: '4 × 6-8', how: 'Bench at 30°. Wrists stacked over elbows, palms slightly in if it suits. Lower slowly to a stretch, press up and slightly together. Getting them up: dumbbells on thighs, lie back, kick each knee up. At the end bring them to your chest and sit up. Never drop them out to the sides.', why: 'Priority: upper chest. Your heaviest press, and the upper chest is what makes a chest look big in a T-shirt.' },
    { id: 'pullup', log: 'kg', rest: 90, mode: 'heavy', progression: 'double', heavy: true, superset: 'A', step: 2.5, load: 'kg added', bw: true, track: true, name: 'Weighted pull-up', sets: '4 × 3-5', how: 'Slightly wider than shoulders, full hang, elbows down into your back pockets, chest to the bar, 2-3 seconds down. Dip belt. Neutral-grip handles if wrists/elbows complain.', why: 'Priority: back width. The strength lift for your lats; pairing it with the incline (opposite muscles) costs no performance and saves 10 minutes.' },
    { id: 'row', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'B', step: 2.5, load: 'kg per hand', track: true, name: 'Chest-supported row', sets: '3 × 8-10', how: 'Face-down on a bench at 30-45°. Let the shoulder blades stretch forward, drive elbows to your hips, pause the squeeze.', why: 'Back thickness with no lower-back load — you have a hinge on Lower, so the back gets rows without extra spine fatigue.' },
    { id: 'lateral_push', log: 'kg', rest: 75, mode: 'squeeze', progression: 'double', superset: 'B', step: 2.5, load: 'kg per hand', name: 'Lateral raise', sets: '3 × 12-20', how: 'Light. Slight lean forward, lead with the elbows to shoulder height, 2-3 seconds down. No swinging.', why: 'Priority: width. Side-delt hit 1 of 3 this week — the muscle that most decides how wide you look.' },
    { id: 'curl', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'C', step: 2.5, load: 'kg per hand', track: true, name: 'Incline DB curl', sets: '3 × 10-12', how: 'Bench at 45-60°, arms hanging behind you. Elbows stay back, lower slowly to a full stretch.', why: 'Priority: arms. Biceps hit 1 of 2 — the stretched position grows the long head (the peak). Next biceps work is Pull, 3 days later.' },
    { id: 'ohtri', log: 'kg', rest: 75, mode: 'squeeze', progression: 'double', superset: 'C', step: 2.5, load: 'kg (stack)', track: true, name: 'Overhead cable triceps extension', sets: '3 × 10-12', how: 'Facing away, rope behind your head, elbows up and in. Lower to a deep stretch, extend to lockout.', why: 'Priority: arms. Triceps are two-thirds of the arm, and the overhead stretch grows the long head more than pushdowns. Next triceps work is Push, 2 days later.' },
  ] },
  { id: 'lower', name: 'Lower', focus: 'Speed, then the heavy hinge, then hamstrings and abs', note: 'Sprints and jumps first while you are fresh, then the trap bar. Short on purpose: the leg press lives on Legs day, so the two big leg lifts never share a session.', exercises: [
    { id: 'warmup', log: 'tick', rest: 0, progression: 'none', name: 'Warm-up + build-up runs', sets: '8 min', how: 'Easy jog, leg swings, A-skips, then 3-4 runs of ~40m at 60, 70, 80, 90%.', why: 'Cold hamstrings plus sprints is how you tear something.' },
    { id: 'sprint', log: 'tick', rest: 120, mode: 'explode', progression: 'ballistic', name: 'Acceleration sprints', sets: '4 × 20m', how: 'Lean forward ~45°, drive the knees, push the ground back, rise gradually over 15-20m. Walk back, then rest to 2:00.', why: 'Speed you keep for kickboxing — starting speed for closing distance. Four is enough on a physique-first plan.' },
    { id: 'jump', log: 'reps', rest: 90, mode: 'explode', progression: 'ballistic', name: 'Box jump', sets: '3 × 3', how: 'Arm swing, explode up, land soft and quiet. STEP DOWN, never jump down (your ankle). Full reset between reps.', why: 'Leg power for kicks, and the jump primes the trap bar straight after.' },
    { id: 'trap', log: 'kg', rest: 180, mode: 'heavy', progression: 'double', heavy: true, emptyBar: true, step: 5, load: 'kg', track: true, name: 'Trap bar deadlift', sets: '4 × 3-5', how: 'Stand inside the bar, chest up, lats tight. Brace, push the floor away, hips and chest rise together. Reset the brace every rep. Straps only when grip actually fails, so your grip still gets trained.', why: 'Your one heavy leg lift: glutes, hamstrings, quads, traps and grip in one. The only heavy leg lift of the week, so it gets full rest.' },
    { id: 'legcurl', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'A', step: 5, load: 'kg (stack)', track: true, name: 'Seated leg curl (lying if no seated)', sets: '4 × 10-12', how: 'Hips pressed into the pad, curl hard, squeeze, lower over 2-3 seconds.', why: 'Hamstrings at a long length (the seated version grows them more) — the trap bar trains the hip end, this trains the knee end.' },
    { id: 'legraise', log: 'reps', rest: 75, progression: 'bodyweight', superset: 'A', name: 'Hanging leg raise', sets: '4 × 10-15', how: 'Curl the pelvis up towards your ribs, lower slowly, no swing. Bent knees until straight legs are possible. Straps if grip goes first.', why: 'Abs hit 1 of 2 — lower abs. Pairs with leg curls because they share nothing.' },
  ] },
  { id: 'push', name: 'Push', focus: 'Shoulders and upper chest first, then side delts and triceps', note: 'Your width day: the shoulder press is the heavy lift, then upper chest, then 4 hard sets of laterals. Two days after Upper, so chest and triceps are fresh again.', exercises: [
    { id: 'warmup_push', log: 'tick', rest: 0, progression: 'none', name: 'Warm-up', sets: '5 min', how: '3 min easy bike. Band pull-aparts 2 × 15, band external rotations 2 × 12 each arm, arm circles, one light set of 15 lateral raises. Then the ramp sets on the shoulder press.', why: 'Shoulders are the joint that gets cranky first — five minutes here keeps them training.' },
    { id: 'ohp', log: 'kg', rest: 150, mode: 'heavy', progression: 'double', heavy: true, step: 2.5, load: 'kg per hand', track: true, since: NEW, name: 'Seated DB shoulder press', sets: '4 × 6-8', how: 'Back supported, dumbbells from ear height, elbows slightly forward, palms a little in. Press up and in, straight back down.', why: 'Priority: shoulders. Your heavy shoulder lift, first while you are fresh — front and side delts, no barbell on a bent-back wrist.' },
    { id: 'incline_machine', log: 'kg', rest: 120, mode: 'squeeze', progression: 'double', step: 5, load: 'kg (machine)', track: true, name: 'Incline machine press (or low-incline DB press)', sets: '3 × 8-10', how: 'Seat so the handles start at upper-chest height, neutral grip if it has one. Control back to a full stretch, drive up without locking hard. No incline machine: low-incline (15-20°) dumbbell press.', why: 'Priority: upper chest, hit 2 of 2 — a different angle and a stable machine let you push close to failure safely.' },
    { id: 'lateral', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'A', step: 2.5, load: 'kg per hand', track: true, name: 'Lateral raise', sets: '4 × 12-20', how: 'Light, lead with the elbows, 2-3 seconds down. Last set to failure.', why: 'Priority: width. Side-delt hit 2 of 3 and the biggest one — 4 sets.' },
    { id: 'pushdown', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', superset: 'A', step: 2.5, load: 'kg (stack)', name: 'Triceps pushdown', sets: '4 × 10-12', how: 'Rope or bar, elbows pinned to your ribs, full lockout, control back up. Only the forearms move.', why: 'Priority: arms. Triceps hit 2 of 2 — the lateral and medial heads, after the overhead work on Upper trained the long head.' },
    { id: 'fly_low', log: 'kg', rest: 75, mode: 'squeeze', progression: 'double', step: 2.5, load: 'kg per side', name: 'Low-to-high cable fly', sets: '3 × 12-15', how: 'Cables low, step forward, palms up. Sweep the hands up and together to chin height, squeeze, then lower wide to a stretch.', why: 'Priority: upper chest — the upward path lines up with the upper-chest fibres, with zero wrist load.' },
  ] },
  { id: 'pull', name: 'Pull', focus: 'Back width and thickness, biceps, rear delts, neck', note: 'Size work for the back and biceps — the heavy pull-ups were on Upper, three days ago. The scoop toss is your rotational power for the week.', exercises: [
    { id: 'warmup_pull', log: 'tick', rest: 0, progression: 'none', name: 'Warm-up', sets: '5 min', how: '3 min easy rower. 30s dead hang, 2 × 8 scap pull-ups, band pull-aparts 2 × 15. Then 2 easy throws per side and one light set of pulldowns.', why: 'Wakes the lats and grip up before you load them.' },
    { id: 'mb_scoop', log: 'kg', rest: 60, mode: 'throw', progression: 'ballistic', step: 1, load: 'kg ball', name: 'Rotational med ball scoop toss', sets: '3 × 3 each side', how: 'Side-on to a wall about 1m away, 4-6kg ball held at the back hip, arms long. Sink into the back hip, then rotate hips, torso, arms in that order and throw into the wall at chest height. Catch the rebound softly or let it drop. Both sides, start with your weaker side.', why: 'Keeps your hook and round kick powerful: the same chain — back foot, hip, torso, arm. 4 minutes.' },
    { id: 'pulldown', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'A', step: 5, load: 'kg (stack)', name: 'Lat pulldown (or single-arm cable pulldown)', sets: '3 × 8-12', how: 'Lean back slightly, pull to upper chest driving elbows down, full stretch at the top.', why: 'Priority: back width — the V-taper. Width hit 2 of 2 after the weighted pull-ups.' },
    { id: 'neck_pull', log: 'kg', rest: 75, mode: 'prehab', progression: 'double', superset: 'A', step: 1.25, load: 'kg', name: 'Neck flexion + extension', sets: '2 × 12-15 each', how: 'Lying on a bench, plate on a towel on your forehead (face up) or back of head (face down). Alternate directions. Slow, full range. Start with 0-2.5kg, add 1.25kg when both sets hit 15. Never jerk.', why: 'A thick neck reads as dense in a T-shirt and keeps your head steady when you get hit. Paired with pulldowns so it costs no extra time.' },
    { id: 'cable_row', log: 'kg', rest: 120, mode: 'squeeze', progression: 'double', step: 5, load: 'kg (stack)', track: true, name: 'Seated cable row (close grip)', sets: '3 × 8-12', how: 'Sit tall, let the stack pull your shoulders forward to a full stretch, then drive the elbows back past your ribs and squeeze for a second. No rocking.', why: 'Priority: back thickness, hit 2 of 2 — a different angle from Upper\'s chest-supported row, with a bigger stretch.' },
    { id: 'preacher', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'B', step: 2.5, load: 'kg', name: 'Preacher or Bayesian cable curl', sets: '4 × 10-12', how: 'Preacher: armpits on the pad, lower all the way to a stretch, never bounce (EZ bar or DB if a straight bar hurts your wrists). Bayesian: facing away from a low cable, arm behind you, curl forward.', why: 'Priority: arms. Biceps hit 2 of 2 — the short head and the bottom of the curl, after the incline curl on Upper trained the long head.' },
    { id: 'reardelt', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', superset: 'B', step: 2.5, load: 'kg per hand', name: 'Rear delt fly / reverse pec deck', sets: '4 × 12-20', how: 'Arms slightly bent, sweep out wide and back, lead with the backs of your hands, squeeze a second.', why: 'Priority: shoulders — rear delts make them look round from the side and back, and keep your posture square after all the pressing.' },
    { id: 'hammer', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', step: 2.5, load: 'kg per hand', name: 'Hammer curl', sets: '3 × 10-12', how: 'Palms facing each other, elbows still at your sides, no swinging.', why: 'Priority: arms — the brachialis sits under the biceps and pushes it up, and the forearm makes the arm look thick from the front. Easiest curl on the wrists.' },
  ] },
  { id: 'legs', name: 'Legs', focus: 'Quads and calves, the prehab that keeps you sprinting, and a width finisher', note: 'No heavy hinge today — that was the trap bar on Lower. Quads get the leg press here instead, then the injury-proofing, then your third side-delt hit.', exercises: [
    { id: 'warmup_legs', log: 'tick', rest: 0, progression: 'none', name: 'Warm-up', sets: '5 min', how: '3 min easy bike, leg swings, 10 bodyweight squats, 10 walking lunges. Then one light leg press set × 12.', why: 'Knees and hips warm before heavy quad work.' },
    { id: 'legpress', log: 'kg', rest: 120, mode: 'squeeze', progression: 'double', step: 5, load: 'kg (plates)', track: true, name: 'Leg press', sets: '4 × 8-12', how: 'Feet shoulder-width, middle of the platform. Lower until knees are well bent with your lower back still flat on the pad, drive up without locking hard.', why: 'Your quad builder — on its own day, away from the trap bar, so you can push it hard. 4 sets because this is the main quad work of the week.' },
    { id: 'legext', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'A', step: 5, load: 'kg (stack)', track: true, name: 'Leg extension', sets: '4 × 12-15', how: 'Lean back slightly, extend fully, squeeze the quads a full second, lower slowly.', why: 'Quad size at the knee end (the teardrop) — the leg press cannot reach it.' },
    { id: 'calves', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', superset: 'A', step: 5, load: 'kg', name: 'Calf raise', sets: '4 × 12-15', how: 'Pause in the full stretch at the bottom, drive up, hold the top a second. No bouncing.', why: 'Calves finish the leg, and stiff, springy ankles protect your rehabbing ankle.' },
    { id: 'nordic', log: 'reps', rest: 90, mode: 'prehab', progression: 'bodyweight', name: 'Nordic hamstring curl', sets: '2-3 × 3-5', how: 'Kneel on a pad, ankles anchored (Nordic bench, partner, or under a loaded Smith bar/pulldown pad). Body straight from knees to head, lower as slowly as you can, catch yourself with your hands, push back up. Weeks 1-2: 2 sets only — they cause heavy soreness at first. Progress: reps, then control further down, then hold a plate.', why: 'The best-evidenced hamstring-strain prevention there is — you sprint on Lower — and slow eccentrics add hamstring size too.' },
    { id: 'cablecrunch', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'B', step: 2.5, load: 'kg (stack)', name: 'Cable crunch', sets: '3 × 10-15', how: 'Kneel facing a high cable, rope beside your head. Round your spine, ribs down to hips. Hips stay still. Add weight like any lift.', why: 'Abs hit 2 of 2 — loaded, so they thicken and show through sooner. Three days after the leg raises.' },
    { id: 'cable_lateral', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', superset: 'B', step: 2.5, load: 'kg (stack)', name: 'Single-arm cable lateral raise', sets: '3 × 12-15 each arm', how: 'Cable at hip height on the opposite side, handle crossing in front of you. Lead with the elbow to shoulder height, 2-3 seconds down. The cable keeps tension at the bottom where dumbbells go slack.', why: 'Priority: width. Side-delt hit 3 of 3 — small, quick to recover, so it fits on a leg day and is 3 days from the next one.' },
    { id: 'copenhagen', log: 'reps', unit: 's', rest: 45, mode: 'prehab', progression: 'hold', name: 'Copenhagen side plank', sets: '2 × 15-30s each side', how: 'Side plank with the top leg\'s knee on a bench (short lever), bottom leg hanging. Progress to 30s, then move to the foot on the bench (long lever) and start again at 15s.', why: 'Groin strength — kicking and sprinting load the adductors, and this protects them. 3 minutes.' },
    { id: 'farmer', log: 'kg', unit: 'm', rest: 90, progression: 'double', step: 2.5, load: 'kg per hand', name: 'Farmer carry', sets: '3 × 30-40m', how: 'Heaviest dumbbells you can carry with a tall chest and no leaning. No straps. Add weight when all 3 sets hit 40m unbroken.', why: 'Traps, grip and a trunk that resists bending — the dense-frame look — in one move, last so it tires nothing else.' },
  ] },
];

/** Optional, at home, 5 minutes. Not part of the cycle: finishing it never moves the cycle on. */
export const ANKLE_ROUTINE: Session<'ankle'> = {
  id: 'ankle', name: 'Ankle routine', focus: 'Home, 5 min — Sat or before kickboxing', note: 'Optional. Does not count as a session in the cycle.', exercises: [
    { id: 'ankle_evert', log: 'tick', rest: 0, mode: 'prehab', progression: 'none', name: 'Banded eversion', sets: '2 × 15/side', how: 'Band round the forefoot, anchored to the inside. Turn the sole outwards against it, slowly, without the knee moving.', why: 'The muscles that stop the ankle rolling over.' },
    { id: 'ankle_tib', log: 'tick', rest: 0, mode: 'prehab', progression: 'none', name: 'Tibialis raises', sets: '2 × 15', how: 'Back against a wall, heels a foot out. Lift your toes as high as they go, lower slowly.', why: 'The front of the shin — ankle control and fewer shin splints.' },
    { id: 'ankle_balance', log: 'tick', rest: 0, mode: 'prehab', progression: 'none', name: 'Single-leg balance', sets: '3 × 30s', how: 'Each leg, knee soft. Eyes closed once it is easy.', why: 'Balance is what a sprained ankle loses first, and what stops the next one.' },
    { id: 'ankle_hop', log: 'tick', rest: 0, mode: 'prehab', progression: 'none', name: 'Hop and stick', sets: '2 × 5/side', how: 'Small hop forward on one leg, land soft and hold still for 2 seconds.', why: 'Trains the ankle to catch a landing.' },
  ],
};

export const ALL_SESSIONS: Session<SessId>[] = [...SESSIONS, ANKLE_ROUTINE];
export const sessionById = (id: SessId) => ALL_SESSIONS.find(s => s.id === id);

/** Planned number of sets from "4 × 3-5" → 4, "2-3 × 3-5" → 2 (the lower number); anything without "×" ("10 min") is one. */
export const plannedSets = (e: Ex) => { const m = e.sets.match(/^(\d+)(?:-\d+)?\s*×/); return m ? +m[1] : 1; };
/** The target reps from "4 × 3-5" → "3-5", "3 × 30-40m" → "30-40", "2 × 15-30s" → "15-30". */
export const plannedReps = (e: Ex) => { const m = e.sets.match(/×\s*([\d-]+)/); return m ? m[1] : ''; };

/** The progression model for a weighted exercise: its rep range and weight step. */
export function liftOf(e: Ex) {
  const [lo, hi] = plannedReps(e).split('-').map(Number);
  return { id: e.id, name: e.name, lo: lo || 8, hi: hi || lo || 12, step: e.step ?? 2.5, unit: e.load ?? 'kg', bw: e.bw, since: e.since, sets: plannedSets(e), heavy: !!e.heavy };
}

/** Superset position: A1 (first listed) or A2, and its partner. */
export function supersetOf(s: Session<SessId>, e: Ex): { pos: 1 | 2; tag: string; partner: Ex } | null {
  if (!e.superset) return null;
  const grp = s.exercises.filter(x => x.superset === e.superset);
  if (grp.length < 2) return null;
  const pos = grp[0].id === e.id ? 1 : 2;
  return { pos, tag: `${e.superset}${pos}`, partner: grp[pos === 1 ? 1 : 0] };
}
/** Item numbers as the plan writes them: a superset counts as one item. */
export function itemNumbers(s: Session<SessId>): Record<string, number> {
  const out: Record<string, number> = {};
  let n = 0;
  const seen: Record<string, number> = {};
  for (const e of s.exercises) {
    if (e.superset) out[e.id] = (seen[e.superset] ??= ++n);
    else out[e.id] = ++n;
  }
  return out;
}

/** The one form point that matters most on each exercise — shown on every exercise in a workout. */
const CUES: Record<string, string> = {
  mb_shotput: 'Palm under the ball, wrist straight, hip first, arm last.',
  incline: 'Shoulder blades pinned back and down, lower to a deep stretch at chest level.',
  incline_machine: 'Handles start at upper-chest height; control back to a full stretch.',
  fly_low: 'Palms up, sweep up and together to chin height, lower wide.',
  lateral_push: 'Lead with the elbows to shoulder height, no swinging — lighter than you think.',
  pushdown: 'Elbows pinned to your ribs; only the forearms move.',
  ohtri: 'Elbows pointing up and in; let the hands sink deep behind your head.',
  cablecrunch: 'Round your spine — ribs down to the hips. The hips stay still.',
  pullup: 'Elbows down into your back pockets, chest to the bar, full hang at the bottom.',
  row: 'Chest glued to the pad, elbows to your hips, pause the squeeze.',
  cable_row: 'Let the stack stretch you forward, then elbows back past the ribs and squeeze.',
  pulldown: 'Lean back a touch, pull the elbows down to your sides, full stretch at the top.',
  curl: 'Elbows stay back, behind your body; full stretch at the bottom.',
  cable_lateral: 'Lead with the elbow to shoulder height; 2-3 seconds down.',
  hammer: 'Elbows still at your sides, no swinging.',
  neck_pull: 'Slow and full range — never jerk.',
  mb_scoop: 'Power comes from the back foot and hip turning, not the arms.',
  ohp: 'Back flat on the pad, elbows slightly forward, press up and in.',
  lateral: 'Lead with the elbows to shoulder height, no swinging — lighter than you think.',
  reardelt: 'Lead with the backs of your hands; squeeze the back of the shoulders.',
  farmer: 'Tall chest, no leaning, short quick steps.',
  preacher: 'Armpits on the pad, lower all the way, never bounce.',
  legraise: 'Curl the pelvis up to the ribs — no swinging.',
  sprint: 'Lean forward, drive the knees, push the ground back behind you.',
  jump: 'Land soft and quiet; step down, never jump down.',
  trap: 'Brace hard, push the floor away, hips and chest rise together.',
  legpress: 'Lower back stays flat on the pad — only go as deep as it stays there.',
  legcurl: 'Hips pressed into the pad, curl hard, lower slowly.',
  legext: 'Squeeze the quads hard at the top for a full second.',
  calves: 'Pause in the full stretch at the bottom — no bouncing.',
  nordic: 'Body straight from knees to head; lower as slowly as you can.',
  copenhagen: 'Hips high, body in one straight line.',
};

const MODE_TEXT: Record<Mode, [string, string]> = {
  explode: ['Explode', 'Every rep as fast as possible, full rest. Stop the set the moment speed drops.'],
  throw: ['Throw', 'The ball leaves your hands at full speed. Let it drop or catch the rebound softly, then reset. Every throw is max intent — a ball you can\'t throw fast is too heavy.'],
  heavy: ['Heavy', 'Controlled down, drive up fast. No squeezing, never to failure: stop 1-2 reps short.'],
  squeeze: ['Squeeze', '2-3 seconds down to a full stretch, squeeze for a second at the top. Stop 1-2 reps short; last set to failure.'],
  prehab: ['Prehab', 'Slow and controlled, stop 2+ reps short, never sore for the next session.'],
};

/** The mode tag and how to do the reps, plus the exercise's form cue. Exercises with no tag still get their cue. */
export function focusOf(e: Ex): { label?: string; text?: string; cue?: string } | null {
  const cue = CUES[e.id];
  if (e.mode) { const [label, text] = MODE_TEXT[e.mode]; return { label, text, cue }; }
  return cue ? { cue } : null;
}

export const ALL_EXERCISES = ALL_SESSIONS.flatMap(s => s.exercises.map(e => ({ ...e, sess: s.id })));

/** Ramp-up sets before a heavy lift, from the day's working weight: ~50% × 5, 70% × 3, 85% × 1 (pull-ups: bodyweight, then half the added weight; trap bar: empty bar first). */
export function warmupSets(e: Ex, working: number | undefined): string | null {
  if (!e.heavy || e.log !== 'kg') return null;
  const step = e.step ?? 2.5;
  const r = (x: number) => Math.max(0, Math.floor(x / step) * step);
  const f = (x: number) => (Number.isInteger(x) ? String(x) : String(+x.toFixed(2)));
  const bar = e.emptyBar ? 'Empty bar × 5 · ' : '';
  if (!working) return e.bw ? 'Bodyweight × 5, then half the added weight × 3' : `${bar}about 50% × 5, 70% × 3, 85% × 1 of today's weight`;
  if (e.bw) return `Bodyweight × 5 · +${f(r(working / 2))}kg × 3`;
  return `${bar}${f(r(working * 0.5))}kg × 5 · ${f(r(working * 0.7))}kg × 3 · ${f(r(working * 0.85))}kg × 1`;
}
/** The feeder set on the first exercise for a muscle not yet worked today (leg curl, preacher curl). */
export function feederSet(e: Ex, working: number | undefined): string | null {
  if (!e.feeder) return null;
  const step = e.step ?? 2.5;
  if (!working) return '1 feeder set at about 50% × 8';
  const kg = Math.max(0, Math.floor((working * 0.5) / step) * step);
  return `1 feeder set: ${Number.isInteger(kg) ? kg : +kg.toFixed(2)}kg × 8`;
}

/** The whole game, in four steps — the first thing on the Plan. */
export const THE_GAME: [string, string][] = [
  ['Turn up', '5 lifts a week, 45-60 min each, in order: Upper → Lower → Push → Pull → Legs. Kickboxing goes back on top when your break ends.'],
  ['Beat the numbers', 'Lift what the app pre-fills; it adds weight when you\'ve earned it.'],
  ['Eat the number', '3,400 kcal / 180g protein (3,900 on kickboxing days). Weigh in 3-4 mornings a week and judge the weekly average, never one day. Waist at the navel every 2 weeks.'],
  ['Sleep 8 hours, give it time', 'Visible change takes 8-12 weeks. Photo every 4 weeks.'],
];

/** Sets and reps by goal, and how to do the reps — one fold on the Plan. */
export const SETS_BY_GOAL: [string, string][] = [
  ['Explosive', '3-5 reps or throws as fast as possible · 3 sets · 1:30-3 min rest · stop when speed drops'],
  ['Strength (heavy lift)', '3-8 reps · 4 sets · 2:30-3 min rest · stop 1-2 reps short, never to failure'],
  ['Muscle (size work)', '8-20 reps · 3-4 sets · 1-2 min rest · 2-3s down, squeeze at top, last set to failure'],
  ['Abs', '10-15 reps · 3 sets · 1 min rest · twice a week'],
  ['Prehab (Nordics, Copenhagen, neck, ankle)', 'Low sets, slow, never to failure'],
];
export const HOW_REPS: [string, string][] = [
  ...(['explode', 'throw', 'heavy', 'squeeze', 'prehab'] as Mode[]).map(m => [MODE_TEXT[m][0].toUpperCase(), MODE_TEXT[m][1]] as [string, string]),
  ['SUPERSET (A1/A2)', 'One set of A1, one set of A2, rest, repeat. Only muscles that share nothing get paired, so neither costs the other. Most pairs go straight from A1 into A2 and rest after A2. The heavy pair on Upper (incline + pull-up) rests 90s after EACH, so every heavy set still gets ~3 min.'],
];

export const WARMUP_SETS: [string, string][] = [
  ['Heavy lift', 'Three ramp sets, ~1 min rest between, ~2 min before set 1: ~50% × 5 · 70% × 3 · 85% × 1-2 (at 37.5kg: 17.5 × 5 · 25 × 3 · 30 × 1). The workout shows them on the day\'s weight.'],
  ['Weighted pull-up', 'Bodyweight × 5, then half the added weight × 3.'],
  ['Trap bar', 'Empty bar × 5 first, then the ramp.'],
  ['Med ball throws', '2 easy throws per side at ~70% effort.'],
  ['Sprints', 'The build-up runs are the warm-up.'],
  ['Upper\'s heavy pair', 'Alternate the ramp sets too: incline 50% · pull-up bodyweight · incline 70% · pull-up half · incline 85% — then the working sets.'],
  ['Everything else', 'No warm-up sets — the exercises before it have warmed the area.'],
  ['Keep them easy', 'Warm-up sets are not logged and should feel easy. If the 85% single feels heavy, keep today\'s weight instead of chasing reps.'],
];

/** Before you train: pre-workout food, behind a tap on the Plan. */
export const BEFORE_TRAINING: [string, string][] = [
  ['Warm-up', '5-7 min easy cardio, the session\'s warm-up moves, then the warm-up sets (see Warm-up sets — not logged).'],
  ['Main meal 1-2 hours before', 'Carbs + lean protein, low fat/fibre: chicken and a rice pouch, bagel with ham, oats with yoghurt.'],
  ['Snack 30-60 min before (if 3+ hours since eating)', 'Banana, bagel or rice cakes with honey/jam, or dates. Add yoghurt or whey if no protein for 3-4 hours.'],
  ['Caffeine (optional)', '200-250mg (about 2.5-3mg per kg) 30-60 min before. A double espresso is only ~130-150mg, so use a caffeine tablet or a pre-workout with a stated dose if you want it exact. None after ~3pm if training late.'],
  ['Water', '500ml in the hour before, sip through the session. Pinch of salt on kickboxing days.'],
  ['Creatine', '5g monohydrate every day, any time.'],
  ['After', '40g+ protein and plenty of carbs within ~2 hours.'],
  ['Skip', 'Long static stretching before lifting, heavy fatty meals before, training fasted on heavy days.'],
];

/** Adjusting food from the weekly average weight and waist. Eat today applies the ±150 from the weigh-in trend (intake.ts). */
export const ADJUSTING_FOOD: [string, string][] = [
  ['Target', '+0.5-1kg a month on the weekly average weight.'],
  ['Every 2 weeks', 'Compare this week\'s average to the one 2 weeks ago. Up less than 0.25kg → add 150 kcal a day (carbs). Up more than 0.5kg, or waist up 1cm+ → take 150 kcal a day off. In between → change nothing. Eat today adds or takes the 150 for you from your weigh-ins; the waist check is yours.'],
  ['Protein', 'Stays at 180g (about 2g per kg). More doesn\'t build more muscle; spend extra calories on carbs.'],
  ['Abs', 'Abs show from low body fat, not ab training. Expect a cut at some point to get "ripped"; a bulk won\'t do it.'],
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
  ['The cycle', 'Upper → Lower → Push → Pull → Legs, one a day, in that order. Miss a day and carry on where you left off — nothing gets skipped. No big muscle is trained two days running: if a missed day would put one back to back, the app picks the next session that doesn\'t (side delts, calves and abs recover fast and are exempt). No leg session on, or the day before, a kickboxing day.'],
  ['Order', 'Throws and speed work first, fast, full rest. Then the heavy lift. Then size work. Prehab and carries last.'],
  ['The heavy lift (marked)', '4 sets, stop 1-2 reps short, never to failure. 3-5 reps on pull-ups and trap bar, 6-8 on the incline and shoulder press. 2:30-3 min rest; on Upper the incline and pull-up alternate with 90s between, which gives each ~3 min.'],
  ['Size work', '2-3 seconds down, a beat in the stretch, squeeze at the top. Stop 1-2 short, LAST set to failure.'],
  ['Wrists and bench', 'No barbell bench on purpose (your wrists). Incline dumbbells build the same chest. Palms in a little, wraps on heavy presses. Sharp pain or swelling: stop that exercise and get it looked at.'],
  ['Deload', 'When 2+ lifts go backwards two sessions running, or joints ache, take one week at half the sets, same weights, stopping 4+ reps short. If neither happens, deload every 6-8 weeks anyway — the plan runs to the end of January, so the first one lands in late January.'],
];

/**
 * "How to train for muscle" — the evidence behind the rules, short. Shown collapsed under How to run it.
 * Numbers are for this plan; keep them in step with SESSIONS.
 */
export const TRAINING: [string, string][] = [
  ['Effort', 'Growth rises the closer a set ends to failure. Sets 0-3 reps from failure do most of the work; sets stopped well short still do something, just less. Going all the way to failure vs stopping 1-2 short gives similar growth, so: stop 1-2 short on most sets, last set of each size exercise to failure, never the heavy lifts.'],
  ['Reps', 'About 5-30 all build muscle if near failure. 6-12 is the time-efficient middle. Strength needs heavier work too, hence one heavy lift a day at 3-8.'],
  ['Sets per muscle per week', 'Growth keeps rising with more weekly sets, with diminishing returns; 10-20 hard sets is the practical range. Aim for at least 10 hard sets per muscle a week (ACSM 2026). Counting a muscle that only assists as half a set, this plan gives: biceps ~16 · back 13 · triceps ~12 · side delts ~12 · chest 10 (upper-chest biased) · rear delts ~10 · quads 10 · hamstrings 10 · abs 7 · glutes 6 · calves 4. Glutes and calves sit under 10 on purpose — the time went to your priorities. No session gives one muscle more than ~10. A lagging muscle gets 2-3 more sets, not a new exercise.'],
  ['How often', 'At least twice a week per muscle (ACSM 2026). Same total sets either way for size, but spreading them keeps each session short and every set good, and helps strength. Every upper muscle is hit twice (side delts three times), never on back-to-back days. Legs are split in two — the heavy hinge on Lower, quads on Legs — so the trap bar and leg press never share a session and both get your full effort.'],
  ['Rest', '2-3 min on heavy lifts. On isolation, resting longer than ~1 min gives slightly more growth; past ~90s adds nothing measurable. Supersets of unrelated muscles save time with no measurable cost to growth or strength.'],
  ['The stretch', 'Training hard at long muscle lengths looks to matter a lot (incline curls, overhead extensions, seated leg curls and Nordics are in here for that). Lower for 2-3 seconds, pause a beat in the stretch, never cut the bottom off a rep. 2-3 half reps at the bottom are fine when full reps run out.'],
  ['Lift with intent', 'Controlled down, as fast as you can up, even when the weight moves slowly.'],
  ['Progress', 'Same exercises, more reps then more weight. If a lift stalls for 3 sessions, check food and sleep first; then swap to a close variation or cut its sets by a third.'],
  ['Recovery', '8 hours sleep, 180g protein over 4 meals. A week off mid-programme didn\'t change muscle growth in a 2024 trial but cost some strength, so deloads are for fatigue, not a growth boost. Soreness isn\'t the goal.'],
  ['Fight transfer', 'In elite boxers, punch impact tracks jump, squat and bench power. Lifting and throwing raise the ceiling; bag work, sparring and grappling practice decide how much of it you can use.'],
  ['Honest bit', 'These are averages from meta-analyses, mostly on young men. Consistency over months beats any detail.'],
];
