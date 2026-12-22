import type { Sess } from '../lib/cycle';

/*
 * Gym → ★ Plan: a 7-day rotation, not tied to weekdays (v111, 2026-12-21). The owner: "make it push pull shoulders legs
 * rest then whatever u want in that specific order" — Push (heavy incline) · Pull (heavy pull-up, biceps) · Shoulders (heavy
 * seated press) · Legs · rest · Chest, Back & Arms (second chest/back session + the second arm hit) · rest. Every upper muscle
 * twice a round, legs once; incline and machine press together on Push, a lighter incline on Day 6 (v114, "I like having machine
 * press and incline press in the same session"); heavy incline and heavy seated press never on the same day. Med ball throws and the farmer carry are in at his request; still no barbell bench, push press or
 * weighted dips (wrists).
 * Every exercise is defined once here: how it is logged, its rest, its weight step, its mode tag,
 * how it progresses and whether the lift tracker follows it (`track`). The tracker's list (LIFTS)
 * and the cycle's lift → session map are derived from this, so change it here only.
 * `since` = the date a tracked lift's rep range last changed (older sets stop counting toward
 * bests/stalls). Ids are permanent — workout history and the tracker are keyed on them.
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
/** A session that can be started: the four in the cycle, plus the optional home extras (outside the cycle). */
export type SessId = Sess | 'ankle' | 'bag' | 'neck';

/** log: 'kg' = weight + reps · 'reps' = reps only · 'tick' = just tick it off. unit labels the reps column ('m', 's'). rest in seconds. */
export interface Ex {
  id: string; log: 'kg' | 'reps' | 'tick'; unit?: string; rest: number; name: string; sets: string; how: string; why: string;
  progression: Progression; mode?: Mode; heavy?: boolean; optional?: boolean;
  /** kg exercises: smallest weight jump, what the kg means, bodyweight added (pull-ups), tracked in the lift tracker */
  step?: number; load?: string; bw?: boolean; track?: boolean; since?: string; moved?: boolean;
  /** First time only: estimate the start weight from this exercise's history (same movement, different rep range). */
  seed?: string;
  /** Superset group within a session ('A'): the first listed is A1, the second A2. Each member's `rest` runs after its own set — 0 on A1 means straight into A2. */
  superset?: string;
  /** Warm-up extras: a feeder set at ~50% × 8, or an empty-bar set before the ramp. */
  feeder?: boolean; emptyBar?: boolean;
  /** Timed rounds (bag work): seconds of work. Tapping a set starts a round timer; it ticks itself and starts the rest. */
  round?: number;
  /** Reps in reserve where the mode tag doesn't say it (untagged exercises). */
  rir?: string;
}
export interface Session<I extends SessId = Sess> { id: I; name: string; focus: string; note: string; exercises: Ex[] }

const NEW = '2026-12-05';
/** Incline and seated press moved from 6-8 to 4-6 for strength (owner, 2026-12-20). */
const STRENGTH = '2026-12-20';
/** Machine press moved to straight after the heavy incline (owner, v114): less weight is expected, so older sets don't count as a stall. */
const MOVED = '2026-12-23';

export const SESSIONS: Session[] = [
  { id: 'push', name: 'Push', focus: 'Day 1 · chest (heavy incline), triceps, side delts · ~60 min', note: 'Wrist-friendly: dumbbells, cables and med ball only. Incline and machine press back to back, then side delts while you are still fresh because shoulder width is your priority.', exercises: [
    { id: 'warmup_push', log: 'tick', rest: 0, progression: 'none', name: 'Warm-up', sets: '5-7 min', how: '3 min easy bike or rower. Band pull-aparts 2 × 15, arm circles both ways, 10 slow push-ups on the handles. Then 2 easy throws per side, then the warm-up sets on the incline.', why: 'Warm shoulders press more and stay healthy — your wrists and elbows like it too.' },
    { id: 'mb_shotput', log: 'kg', rest: 90, mode: 'throw', progression: 'ballistic', step: 1, load: 'kg ball', name: 'Med ball shot-put throw (rear hand)', sets: '3 × 3 each side', how: 'Fighting stance, side-on to a wall about 1m away. 3-4kg ball (soft wall ball or slam ball) resting in the rear-hand palm at the shoulder. Turn the back foot, hip, then shoulder through and push the ball into the wall like a cross. Let it drop. Reset every throw. No med ball, or wrists complain: landmine punch press — same movement with one hand on the end of a landmine bar.', why: 'Rear-hand power from the hips, and nothing lands on the wrists.' },
    { id: 'incline', log: 'kg', rest: 180, mode: 'heavy', progression: 'double', heavy: true, step: 2.5, load: 'kg per hand', track: true, since: STRENGTH, name: 'Incline DB press', sets: '4 × 4-6', how: 'Bench at 30°. Wrists stacked over elbows, palms slightly in if it suits. Lower slowly to a stretch, press up and slightly together. Getting them up: dumbbells on thighs, lie back, kick each knee up. At the end bring them to your chest and sit up. Never drop them out to the sides.', why: 'Your main chest lift — upper chest is what makes a chest look big in a T-shirt, and dumbbells let your wrists find their own angle.' },
    { id: 'chestpress', log: 'kg', rest: 90, mode: 'squeeze', progression: 'double', step: 5, load: 'kg (machine)', track: true, since: MOVED, moved: true, name: 'Machine chest press (or flat DB press)', sets: '3 × 8-10', how: 'Handles at mid-chest, neutral (vertical) grip if it has one. Control back to a full stretch, drive out without locking hard.', why: 'Straight after the incline, how you like it: the machine balances the weight for you, so a tired chest can still be pushed hard and safely. Mid and lower chest, no barbell on your wrists. Expect a little less than when you did it fresh.' },
    { id: 'lateral_push', seed: 'lateral', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'A', step: 2.5, load: 'kg per hand', name: 'Lateral raise', sets: '4 × 12-15', how: 'Light. Slight lean forward, lead with the elbows to shoulder height, 2-3 seconds down. No swinging.', why: 'Side delts on chest day too — shoulder width is the biggest part of the look.' },
    { id: 'ohtri', log: 'kg', rest: 60, mode: 'squeeze', superset: 'A', progression: 'double', step: 2.5, load: 'kg (stack)', track: true, name: 'Overhead cable triceps extension', sets: '3 × 10-12', how: 'Facing away, rope behind your head, elbows up and in. Lower to a deep stretch, extend to lockout.', why: 'The stretched position grew the triceps more than pushdowns in a 2022 trial, so it goes first, while they are fresh.' },
    { id: 'pushdown', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'B', step: 2.5, load: 'kg (stack)', name: 'Triceps pushdown', sets: '3 × 10-12', how: 'Rope or bar, elbows pinned to your ribs, full lockout, control back up. Only the forearms move.', why: 'Triceps are two-thirds of the arm.' },
    { id: 'machine_crunch', log: 'kg', rest: 60, mode: 'squeeze', superset: 'B', progression: 'double', step: 5, load: 'kg (stack)', name: 'Machine crunch', sets: '3 × 10-15', how: 'Seat set so the machine bends where your lower ribs meet your stomach. Curl your ribs down towards your hips, hold a second, then 2-3 seconds back until the abs are stretched. Arms and hips only hold on, they do not pull. Machine taken: kneeling cable crunch.', why: 'The easiest ab exercise to load heavier over time, and heavier crunches work the six-pack harder. Its own station, so it pairs cleanly with pushdowns.' },
  ] },
  { id: 'pull', name: 'Pull', focus: 'Day 2 · back (heavy pull-up), biceps · ~60 min', note: 'Explosive pull-ups, then the heavy weighted pull-ups, then back volume, then biceps.', exercises: [
    { id: 'warmup_pull', log: 'tick', rest: 0, progression: 'none', name: 'Warm-up', sets: '5-7 min', how: '3 min easy rower. 30s dead hang, 2 × 8 scap pull-ups, band pull-aparts 2 × 15. Then the warm-up sets on the weighted pull-up.', why: 'Wakes the lats and grip up before explosive and heavy pulling.' },
    { id: 'explosive_pullup', log: 'reps', rest: 120, mode: 'explode', progression: 'ballistic', name: 'Explosive pull-up', sets: '3 × 3', how: 'From a dead hang, pull as fast as you can, chest towards the bar. Lower under control, reset. Stop when a rep slows.', why: 'Pulling power for the clinch.' },
    { id: 'pullup', log: 'kg', rest: 180, mode: 'heavy', progression: 'double', heavy: true, step: 2.5, load: 'kg added', bw: true, track: true, name: 'Weighted pull-up', sets: '4 × 3-5', how: 'Slightly wider than shoulders, full hang, elbows down into your back pockets, chest to the bar, 2-3 seconds down. Dip belt. Neutral-grip handles if wrists/elbows complain.', why: 'The strength lift for your back and the best lat builder there is.' },
    { id: 'row', log: 'kg', rest: 120, mode: 'squeeze', progression: 'double', step: 2.5, load: 'kg per hand', track: true, name: 'Chest-supported row', sets: '3 × 8-10', how: 'Face-down on a bench at 30-45°. Let the shoulder blades stretch forward, drive elbows to your hips, pause the squeeze.', why: 'Back thickness with no lower-back load.' },
    { id: 'pulldown', log: 'kg', rest: 90, mode: 'squeeze', progression: 'double', step: 5, load: 'kg (stack)', name: 'Lat pulldown (or single-arm cable pulldown)', sets: '3 × 10-12', how: 'Lean back slightly, pull to upper chest driving elbows down, full stretch at the top.', why: 'Lat width — the V-shape.' },
    { id: 'bayesian', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', step: 2.5, load: 'kg (stack)', name: 'Bayesian cable curl', sets: '3 × 12-15 each arm', how: 'Low cable behind you, face away and take a step forward so the arm is pulled back behind your body. Curl forward and up without the elbow travelling, lower slowly to the full stretch. Light: the start is the hardest part.', why: 'The long head at a stretch, with the cable loading the bottom of the curl where dumbbells go slack.' },
    { id: 'incline_hammer', log: 'kg', rest: 90, mode: 'squeeze', progression: 'double', step: 2.5, load: 'kg per hand', name: 'Incline hammer curl', sets: '3 × 10-12', how: 'Bench at 45-60°, arms hanging straight down behind you, palms facing each other. Curl without letting the elbows drift forward, 2-3 seconds down to a full stretch. Start a step lighter than standing hammers.', why: 'Brachialis and forearms at a stretch — thickness you see from the front and side. The neutral grip is the kindest curl for your wrists.' },
  ] },
  { id: 'shoulders', name: 'Shoulders', focus: 'Day 3 · heavy seated press, delts, abs · ~60 min', note: 'Just shoulders, plus the ab wheel. Two days after the heavy incline, so the two heavy presses never meet. No shrugs — the farmer carry and the trap bar train your traps.', exercises: [
    { id: 'warmup_sh', log: 'tick', rest: 0, progression: 'none', name: 'Warm-up', sets: '5-7 min', how: '3 min easy bike or rower. Band dislocates 2 × 10, band external rotations 2 × 12 each arm, one light set of 15 lateral raises. Then 2 easy landmine punch presses per side, then the warm-up sets on the press.', why: 'Shoulders are the joint that gets cranky first — five minutes here keeps them training.' },
    { id: 'landmine_press', log: 'kg', rest: 90, mode: 'explode', progression: 'ballistic', step: 2.5, load: 'kg (plates on the bar)', name: 'Landmine punch press', sets: '3 × 5 each side', how: 'Split stance, rear leg on the same side as the pressing hand, bar end at your shoulder in a neutral grip. Drive off the back foot, turn the hip and punch the bar up and out as fast as you can, then lower under control. Light enough that every rep is fast — stop the set when a rep slows.', why: 'Upper-body power from the ground up, the same chain as a cross. Neutral grip, so it is easy on your wrists — not a push press.' },
    { id: 'ohp', log: 'kg', rest: 180, mode: 'heavy', progression: 'double', heavy: true, step: 2.5, load: 'kg per hand', track: true, since: STRENGTH, name: 'Seated DB shoulder press', sets: '4 × 4-6', how: 'Back supported, dumbbells from ear height, elbows slightly forward, palms a little in. Press up and in, straight back down.', why: 'Your heavy shoulder lift — no barbell on a bent-back wrist.' },
    { id: 'lateral', seed: 'lateral_push', log: 'kg', rest: 0, mode: 'squeeze', superset: 'A', progression: 'double', step: 2.5, load: 'kg per hand', track: true, name: 'Lateral raise', sets: '4 × 12-20', how: 'Light, lead with the elbows, 2-3 seconds down. Last set to failure.', why: 'The muscle that most decides shoulder width.' },
    { id: 'reardelt', log: 'kg', rest: 90, mode: 'squeeze', superset: 'A', progression: 'double', step: 2.5, load: 'kg per hand', name: 'Rear delt fly / reverse pec deck', sets: '3 × 12-15', how: 'Arms slightly bent, sweep out wide and back, lead with the backs of your hands, squeeze a second.', why: 'Rear delts make the shoulders look round from every angle.' },
    { id: 'cable_lateral', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', step: 2.5, load: 'kg (stack)', name: 'Single-arm cable lateral raise', sets: '4 × 12-15 each arm', how: 'Cable at hip height on the opposite side, handle crossing in front of you. Lead with the elbow to shoulder height, 2-3 seconds down. The cable keeps tension at the bottom where dumbbells go slack.', why: 'More side-delt sets with the tension in a different part of the rep. Cables and dumbbells grew side delts equally in a 2025 trial, so if the cable is busy, use dumbbells.' },
    { id: 'ab_wheel', rir: '1-2: stop when the lower back starts to sag', log: 'reps', rest: 60, progression: 'bodyweight', name: 'Ab wheel rollout', sets: '3 × 6-12', how: 'On your knees, hands on the wheel under your shoulders. Squeeze your glutes and pull the ribs down, roll out slowly as far as you can WITHOUT the lower back sagging, pause, then pull back with the abs. Start with a wall in front to stop the wheel short, and move it back as you get stronger. All 3 sets at 12 → standing rollouts to a wall. No wheel: a barbell with round plates, or a body saw on a cable.', why: 'Anti-extension: the deep abs that keep your trunk rigid when you punch, kick and take a shot — and it loads the six-pack in its stretch. Here on Shoulders so abs land on days 1, 3 and 6 — never two days running.' },
  ] },
  { id: 'legs', name: 'Legs', focus: 'Day 4 · speed, then heavy, then size, then prehab · ~85 min', note: 'Once a cycle, with a rest day straight after. Never on or the day before kickboxing — the app moves it. No leg press: the trap bar is the heavy lift and the split squats and leg extensions carry the quads. Never skip the jumps, sprints, trap bar or split squats; short on time, cut the Copenhagen, then the fourth leg extension set. The farmer carry finishes it.', exercises: [
    { id: 'warmup', log: 'tick', rest: 0, progression: 'none', name: 'Warm-up + build-up runs', sets: '10 min', how: 'Easy jog, leg swings, A-skips, then 3-4 runs of ~40m at 60, 70, 80, 90%.', why: 'Cold hamstrings plus sprints is how you tear something.' },
    { id: 'jump', log: 'reps', rest: 90, mode: 'explode', progression: 'ballistic', name: 'Box jump', sets: '3 × 3', how: 'Arm swing, explode up, land soft and quiet. STEP DOWN, never jump down (your ankle). Full reset between reps. A higher box only if you still land tall, not in a deep squat.', why: 'Jump power for kicks and for closing distance. Jump and squat power went with harder punches in elite amateur boxers.' },
    { id: 'sprint', log: 'tick', rest: 120, mode: 'explode', progression: 'ballistic', name: 'Acceleration sprints', sets: '4 × 20m', how: 'Lean forward ~45°, drive the knees, push the ground back, rise gradually over 15-20m. Walk back, then rest to 2:00.', why: 'Starting speed for closing distance and getting out of range.' },
    { id: 'trap', log: 'kg', rest: 180, mode: 'heavy', progression: 'double', heavy: true, emptyBar: true, step: 5, load: 'kg', track: true, name: 'Trap bar deadlift', sets: '4 × 3-5', how: 'Stand inside the bar, chest up, lats tight. Brace, push the floor away, hips and chest rise together. Reset the brace every rep. Straps only when grip actually fails, so your grip still gets trained.', why: 'Your whole-body strength lift with the least strain on the back.' },
    { id: 'bss', log: 'kg', unit: 'reps/leg', rest: 90, mode: 'squeeze', progression: 'double', step: 2.5, load: 'kg per hand', track: true, since: '2026-12-20', name: 'Bulgarian split squat', sets: '4 × 6-10 each leg', how: 'Rear foot on a bench, dumbbells at your sides (straps if grip goes). Front foot far enough out that the shin stays near vertical, drop until the back knee is just off the floor, drive through the front heel. One leg, then straight into the other, then rest 1:30.', why: 'Quads and glutes one leg at a time — kicking, cutting and moving happen on one leg, and with the leg press gone it is your main quad builder — 4 sets, both legs.' },
    { id: 'legcurl', log: 'kg', rest: 75, mode: 'squeeze', progression: 'double', feeder: true, step: 5, load: 'kg (stack)', track: true, name: 'Seated leg curl (lying if no seated)', sets: '3 × 10-12', how: 'Hips pressed into the pad, curl hard, squeeze, lower over 2-3 seconds.', why: 'Hamstrings — size, sprint speed and protection against pulls. Seated trains them at a longer length.' },
    { id: 'legext', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'A', step: 5, load: 'kg (stack)', track: true, name: 'Leg extension', sets: '4 × 12-15', how: 'Lean back slightly, extend fully, squeeze the quads a full second, lower slowly.', why: 'Quad size — the teardrop above the knee.' },
    { id: 'calves', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', superset: 'A', step: 5, load: 'kg', name: 'Calf raise', sets: '3 × 12-15', how: 'Pause in the full stretch at the bottom, drive up, hold the top a second. No bouncing.', why: 'Calves finish the leg, and springy ankles protect against sprains.' },
    { id: 'nordic', log: 'reps', rest: 90, mode: 'prehab', progression: 'bodyweight', name: 'Nordic hamstring curl', sets: '3 × 3-5', how: 'Kneel on a pad, ankles anchored (Nordic bench, partner, or under a loaded Smith bar/pulldown pad). Body straight from knees to head, lower as slowly as you can, catch yourself with your hands, push back up. Your first 2 weeks of Nordics: 2 sets only — they cause heavy soreness at first. After that, all 3 (that third set is what takes hamstrings to 10 a week). Progress: reps, then control further down, then hold a plate.', why: 'The best-evidenced hamstring-strain prevention there is — sprints and kicks load the hamstrings hard.' },
    { id: 'copenhagen', log: 'reps', unit: 's', rest: 45, mode: 'prehab', progression: 'hold', name: 'Copenhagen side plank', sets: '2 × 15-30s each side', how: 'Side plank with the top leg\'s knee on a bench (short lever), bottom leg hanging. Progress to 30s, then move to the foot on the bench (long lever) and start again at 15s.', why: 'Groin strength — kicking and cutting load the adductors, and this protects them.' },
    { id: 'farmer', rir: '1-2: put them down before your grip opens', log: 'kg', unit: 'm', rest: 90, progression: 'double', step: 2.5, load: 'kg per hand', name: 'Farmer carry', sets: '3 × 30-40m', how: 'Heaviest dumbbells you can carry with a tall chest and no leaning. No straps. Add weight when all 3 sets hit 40m unbroken.', why: 'Grip for grappling, traps, and your trunk resisting a side-bend.' },
  ] },
  { id: 'chestback', name: 'Chest, Back & Arms', focus: 'Day 6 · second chest and back session (lighter incline), plus arms, abs · ~75 min', note: 'No heavy lift: every set 1-2 reps short, last set of each to failure (not the incline). A rest day on both sides, so the arms get their second hit of the cycle here.', exercises: [
    { id: 'warmup_cb', log: 'tick', rest: 0, progression: 'none', name: 'Warm-up', sets: '5 min', how: '3 min easy rower or bike. Band pull-aparts 2 × 15, band dislocates 2 × 10, then 2 easy throws per side and one light set of 12 on the incline and the row.', why: 'Shoulders and upper back warm before the second chest and back session.' },
    { id: 'mb_scoop', log: 'kg', rest: 90, mode: 'throw', progression: 'ballistic', step: 1, load: 'kg ball', name: 'Rotational med ball scoop toss', sets: '3 × 3 each side', how: 'Side-on to a wall about 1m away, 4-6kg ball held at the back hip, arms long. Sink into the back hip, then rotate hips, torso, arms in that order and throw into the wall at chest height. Catch the rebound softly or let it drop. Both sides, start with your weaker side.', why: 'The same chain as a hook and a round kick — power from the back foot and hip turning.' },
    { id: 'incline_light', seed: 'incline', rir: '1-2, no failure', log: 'kg', rest: 120, progression: 'double', step: 2.5, load: 'kg per hand', name: 'Incline DB press (lighter day)', sets: '3 × 6-8', how: 'Same bench and same path as the heavy day, about 5kg a hand lighter. 2-3 seconds down to the stretch, press up fast. Stop with 1-2 reps left every set — it is practice for the heavy day, not a second heavy day.', why: 'Your main lift twice a round: strength goes up faster when you practise the lift more often. It also puts more of your chest work on the upper chest.' },
    { id: 'tbar_row', log: 'kg', rest: 120, mode: 'squeeze', progression: 'double', step: 2.5, load: 'kg (plates)', track: true, name: 'Chest-supported T-bar row, wide grip', sets: '3 × 8-12', how: 'Chest on the pad, wide handles, overhand grip. Let the shoulder blades spread at the bottom, then pull to the lower chest with the elbows flared about 60-70° and squeeze the shoulder blades together for a second. No chest pad? A landmine T-bar with a wide handle — chest up, back flat, no jerking.', why: 'The heaviest upper-back row you can do without loading the lower back: mid traps, rhomboids and rear delts — the thickness between and above the shoulder blades. Heavy and wide is the best of both for strength and the look.' },
    { id: 'cable_row', log: 'kg', rest: 90, mode: 'squeeze', progression: 'double', step: 5, load: 'kg (stack)', name: 'Seated cable row', sets: '2 × 10-12', how: 'Neutral handle, sit tall. Let the shoulder blades reach forward to a full stretch, drive the elbows back past your ribs, squeeze a second. No rocking.', why: 'Lats and mid back, elbows in. Two sets — the T-bar row before it is the heavy one.' },
    { id: 'pecdeck', log: 'kg', rest: 0, mode: 'squeeze', superset: 'A', progression: 'double', step: 5, load: 'kg (stack)', name: 'Pec deck (or flat cable fly)', sets: '3 × 12-15', how: 'Handles at chest height, slight bend in the elbows. Open to a deep stretch, bring the hands together, squeeze a full second. Shoulders down and back the whole time.', why: 'Chest stretch and squeeze with no front delts or triceps — so your shoulders stay fresh for the next Push. The incline already covers upper chest.' },
    { id: 'straight_pd', log: 'kg', rest: 60, mode: 'squeeze', superset: 'A', progression: 'double', step: 2.5, load: 'kg (stack)', name: 'Straight-arm cable pulldown', sets: '3 × 12-15', how: 'Rope or bar on a high cable, arms nearly straight, slight hinge forward. Sweep the hands down to your thighs by driving the elbows down, stretch the lats at the top.', why: 'Lats with no biceps — the second lat hit, and your arms stay fresh for the curls after it.' },
    { id: 'facepull', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', step: 2.5, load: 'kg (stack)', name: 'Face pull', sets: '3 × 12-15', how: 'Rope at face height, pull apart towards your forehead, elbows high, knuckles to the ceiling. Light, two-second squeeze.', why: 'Rear delts and shoulder health. On this day so rear delts get a rest day either side, not a third day running.' },
    { id: 'preacher', log: 'kg', rest: 0, mode: 'squeeze', progression: 'double', superset: 'B', feeder: true, step: 2.5, load: 'kg', name: 'Preacher curl', sets: '3 × 10-12', how: 'Armpits on the pad, lower all the way to a stretch, never bounce. EZ bar or one dumbbell at a time if a straight bar hurts your wrists.', why: 'Arms in front of you bias the short head and the bottom of the curl — the opposite end to the Bayesian curl\'s stretch.' },
    { id: 'sa_pushdown', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', superset: 'B', step: 2.5, load: 'kg (stack)', name: 'Single-arm cable pushdown', sets: '3 × 12-15', how: 'Elbow pinned to your side, full lockout, slow on the way up.', why: 'The second triceps hit of the cycle, easy on the wrists.' },
    { id: 'legraise', rir: '0-2', log: 'reps', rest: 60, progression: 'bodyweight', name: 'Hanging leg raise', sets: '3 × 10-15', how: 'Curl the pelvis up towards your ribs, lower slowly, no swing. Bent knees until straight legs are possible. Straps if grip goes first.', why: 'Lower abs — the third ab hit of the cycle.' },
    { id: 'machine_crunch', log: 'kg', rest: 60, mode: 'squeeze', progression: 'double', step: 5, load: 'kg (stack)', name: 'Machine crunch', sets: '3 × 10-15', how: 'Seat set so the machine bends where your lower ribs meet your stomach. Curl your ribs down towards your hips, hold a second, then 2-3 seconds back until the abs are stretched. Arms and hips only hold on, they do not pull. Machine taken: kneeling cable crunch.', why: 'The second loaded ab day of the round. The leg raise goes first because it needs fresh grip and control.' },
  ] },
];

/** Optional, at home, 5 minutes. Not part of the cycle: finishing it never moves Push/Pull/Shoulders/Legs on. */
export const ANKLE_ROUTINE: Session<'ankle'> = {
  id: 'ankle', name: 'Ankle routine', focus: 'Home, 5 min — rest days or before kickboxing', note: 'Optional. Does not count as a session in the cycle.', exercises: [
    { id: 'ankle_evert', log: 'tick', rest: 0, mode: 'prehab', progression: 'none', name: 'Banded eversion', sets: '2 × 15/side', how: 'Band round the forefoot, anchored to the inside. Turn the sole outwards against it, slowly, without the knee moving.', why: 'The muscles that stop the ankle rolling over.' },
    { id: 'ankle_tib', log: 'tick', rest: 0, mode: 'prehab', progression: 'none', name: 'Tibialis raises', sets: '2 × 15', how: 'Back against a wall, heels a foot out. Lift your toes as high as they go, lower slowly.', why: 'The front of the shin — ankle control and fewer shin splints.' },
    { id: 'ankle_balance', log: 'tick', rest: 0, mode: 'prehab', progression: 'none', name: 'Single-leg balance', sets: '3 × 30s', how: 'Each leg, knee soft. Eyes closed once it is easy.', why: 'Balance is what a sprained ankle loses first, and what stops the next one.' },
    { id: 'ankle_hop', log: 'tick', rest: 0, mode: 'prehab', progression: 'none', name: 'Hop and stick', sets: '2 × 5/side', how: 'Small hop forward on one leg, land soft and hold still for 2 seconds.', why: 'Trains the ankle to catch a landing.' },
  ],
};

/**
 * Optional, at home: a boxing session on the bag plus a short band and bell finisher (2026-12-20 spec from the owner).
 * Not part of the cycle. Max 2 a week, skipped in deload weeks, never the day before Legs if done hard.
 */
export const HOME_BAG: Session<'bag'> = {
  id: 'bag', name: 'Home: bag class', focus: 'Home, ~55 min — a coached Muay Thai class for a southpaw (max 2 a week)', note: 'Run it like a class: warm-up, explosive primer, 2 shadow rounds, 6 bag rounds, then prehab and the cool-down. Four classes rotate (the class card above has tonight\'s combos round by round, and the round timer shows them while the bell runs). Optional, and it doesn\'t move the gym cycle on. Max 2 a week, never the day before Legs if you go hard, skip it in deload weeks. Eat ~300 kcal extra today (Eat today adds it). Kit: your freestanding bag (base filled, on a mat — set-up under the class card), wraps and 14-16oz gloves, a long-sleeve top for elbows, skipping rope, the 12kg weight, resistance bands.', exercises: [
    { id: 'rope', log: 'tick', round: 120, rest: 30, progression: 'none', name: 'Skipping rope', sets: '2 × 2 min', how: 'Round 1 easy bounce on the balls of your feet, wrists turning the rope. Round 2: boxer skip (light foot to foot), and 3 × 10s fast bursts. No rope: bounce and shuffle in place.', why: 'Raises heart rate and body temperature — warm muscle is faster and harder to strain.' },
    { id: 'bag_mobility', log: 'tick', rest: 0, progression: 'none', name: 'Dynamic stretches', sets: '4 min', how: 'Moving, no long holds: neck — slow half-circles ×5 each way · arm circles 10 forwards, 10 back · wrist and ankle circles 10 each way · standing open books (thoracic rotation) 8/side · hip circles ×10 each way · leg swings front-back 10/side and across 10/side (hold the wall) · world\'s greatest stretch (deep lunge, elbow to instep, rotate the arm up) 5/side · cossack squats 5/side · 5 slow kicks to waist height each side and 5 slow teeps each side.', why: 'Opens the hips for kicks and the upper back for punching. Long static holds (over ~60s a muscle) before power work cost some power, so they wait until the cool-down.' },
    { id: 'bag_jumps', log: 'tick', rest: 60, mode: 'explode', progression: 'none', name: 'Explosive primer: jumps', sets: '3 rounds', how: 'Each round: 3 broad jumps (swing the arms, jump as far as you can, land soft and STICK for 2 seconds) + 3 lateral skater bounds each side (push off one leg sideways, land on the other, stick 2 seconds). Full rest between rounds — every rep max intent. Weak ankle sore? Swap the bounds for 2 × 10 pogo hops on both feet.', why: 'Leg power is what drives punches and kicks — jump and squat-jump power is strongly linked to punch impact in elite boxers. Done fresh, a few max jumps also make the strikes after them sharper. The sticks train your ankle to catch a landing.' },
    { id: 'kb_swing', log: 'kg', rest: 60, mode: 'explode', progression: 'ballistic', step: 4, load: 'kg kettlebell or DB', name: 'Speed swing (12kg)', sets: '3 × 10', how: 'Feet a bit wider than hips. Hike the 12kg (or a dumbbell held by one end) back between your legs, then snap your hips forward so it floats to chest height. 12kg is light for you: make every rep as FAST as possible. When that is easy: single-arm swings 2 × 8 each side, switching hands at the top.', why: 'Hip snap is where punches and kicks get their power — trained fast, with nothing on your wrists.' },
    { id: 'shadow', log: 'tick', round: 120, rest: 30, progression: 'none', name: 'Shadowboxing', sets: '2 × 2 min', how: 'About 60%, loose. Each round has its own drill from tonight\'s class (footwork, slips, rolls, parries or checks) — it shows on the round timer. Defence is half of every round: after combos, slip, roll or check, then fire back.', why: 'Grooves the movement and the defence before the bag, where you can\'t practise slipping.' },
    { id: 'bag_tech', log: 'tick', round: 180, rest: 60, progression: 'none', name: 'Bag rounds 1-2: technique', sets: '2 × 3 min', how: 'About 70%, sharp and relaxed. The combos for each round are in tonight\'s class — work them in order, then mix them. After every combo: step off at an angle or pivot.', why: 'Technique is where most of your striking gains are while classes are off.' },
    { id: 'bag_power', log: 'tick', round: 180, rest: 60, mode: 'explode', progression: 'none', name: 'Bag rounds 3-4: power', sets: '2 × 3 min', how: 'Full power single shots and short combos from tonight\'s class, with a full reset between each: stance, guard, one breath. Expect only 15-25 strikes a round — quality over number.', why: 'Power is trained with full intent and full resets, not when you\'re tired.' },
    { id: 'bag_cond', log: 'tick', round: 180, rest: 60, progression: 'none', name: 'Bag rounds 5-6: conditioning', sets: '2 × 3 min', how: 'Mostly 10 seconds all-out, 20 seconds moderate, to the bell (6 bursts a round) — tonight\'s class says which strikes. Breathe out on every strike; keep the shape when tired.', why: 'Hand speed and gas tank, kept short because you are building muscle.' },
    { id: 'band_facepull', log: 'tick', rest: 0, mode: 'prehab', progression: 'none', superset: 'A', name: 'Band face pull', sets: '2 × 15', how: 'Band anchored at face height. Pull apart towards your forehead, elbows high, squeeze the back of the shoulders a second.', why: 'Rear delts and upper back after a lot of punching forward.' },
    { id: 'band_er', log: 'tick', rest: 45, mode: 'prehab', progression: 'none', superset: 'A', name: 'Band external rotation', sets: '2 × 12 each side', how: 'Band at elbow height, elbow pinned to your side (towel under it), rotate the forearm out slowly and back.', why: 'Rotator cuff — keeps the shoulders healthy for punching and pressing.' },
    { id: 'neck_band', log: 'tick', rest: 30, mode: 'prehab', progression: 'none', name: 'Neck with band', sets: '2 × 12-15 each way', how: 'Band round your head, anchored at head height. Face the anchor (extension), back to it (flexion), then each side (left, right). Slow, small range, never jerk.', why: 'Neck strength for taking a shot, without a bench and plate.' },
    { id: 'bag_ankle', log: 'tick', rest: 0, mode: 'prehab', progression: 'none', name: 'Ankle routine', sets: '4 min', how: 'Banded eversion 2 × 15/side · tibialis raises 2 × 15 · single-leg balance 3 × 30s each leg, eyes closed once easy. (The hops were in the jumps.)', why: 'Your weak ankle — done here, it needs no separate session.' },
    { id: 'bag_cooldown', log: 'tick', rest: 0, progression: 'none', name: 'Cool-down stretches', sets: '5 min', how: 'Now hold each 30-45s, breathing slowly: couch stretch (hip flexor, back knee against the sofa) each side · 90/90 or pigeon (hip rotation) each side · frog or wide straddle (groin) · standing hamstring each side · doorway chest stretch · cross-body shoulder each side · calf against the wall each side.', why: 'Hip flexors, groin and hips are what limit kick height — held stretches after training, done regularly, are how it improves over months.' },
  ],
};

/** Neck work, at home on the two rest days (owner's choice, 2026-12-22: it took ~9 min of two gym sessions). */
export const NECK_ROUTINE: Session<'neck'> = {
  id: 'neck', name: 'Neck routine', focus: 'Home, ~8 min — both rest days (Day 5 and Day 7)', note: 'Replaces the neck work in the gym, so it only works if you do it. Needs a resistance band. If you did the bag class that day, its band neck work already covers this.', exercises: [
    { id: 'neck_flex', log: 'tick', rest: 30, mode: 'prehab', progression: 'none', name: 'Neck flexion (front)', sets: '2 × 12-15', how: 'Band anchored at head height behind you, looped round your forehead over a folded towel. Tuck the chin, then nod forward slowly and return. No band: palm on your forehead, push back against it for 20s.', why: 'The front of the neck is the weak side for most people, and it stops the head snapping back from a punch.' },
    { id: 'neck_ext', log: 'tick', rest: 30, mode: 'prehab', progression: 'none', name: 'Neck extension (back)', sets: '2 × 12-15', how: 'Face the anchor, band round the back of your head. Start with the chin slightly down and move back to neutral, no further. Slow, never jerk.', why: 'The biggest neck muscles — most of the visible thickness.' },
    { id: 'neck_side', log: 'tick', rest: 30, mode: 'prehab', progression: 'none', name: 'Neck side bend', sets: '2 × 12-15 each side', how: 'Stand side-on to the anchor, band round the side of your head. Tilt the ear to the shoulder away from the anchor, shoulders still. Both sides. All sets easy at 15: step further from the anchor, then use a thicker band. Pinching or pain into the arm: stop.', why: 'Sideways strength is what resists hooks, and it gives width from the front.' },
  ],
};

export const EXTRAS: Session<SessId>[] = [NECK_ROUTINE, ANKLE_ROUTINE, HOME_BAG];
/** The optional home sessions: they never move the cycle on or count as a gym workout. */
export const isExtra = (id: string) => id === 'ankle' || id === 'bag' || id === 'neck';
/** Extras too small to eat for (intake.ts). */
export const isMini = (id: string) => id === 'ankle' || id === 'neck';
export const ALL_SESSIONS: Session<SessId>[] = [...SESSIONS, ...EXTRAS];
export const sessionById = (id: SessId) => ALL_SESSIONS.find(s => s.id === id);

/** Planned number of sets from "4 × 3-5" → 4, "2-3 × 3-5" → 2 (the lower number); anything without "×" ("10 min") is one. */
export const plannedSets = (e: Ex) => { const m = e.sets.match(/^(\d+)(?:-\d+)?\s*×/); return m ? +m[1] : 1; };
/** The target reps from "4 × 3-5" → "3-5", "3 × 30-40m" → "30-40", "2 × 15-30s" → "15-30". */
export const plannedReps = (e: Ex) => { const m = e.sets.match(/×\s*([\d-]+)/); return m ? m[1] : ''; };

const STEPS = 'gymforge_steps';
/** The smallest weight jump for an exercise: his own setting (ⓘ in a workout) when made, else the plan's. */
export function stepOf(e: Pick<Ex, 'id' | 'step'>): number {
  try { const v = JSON.parse(localStorage.getItem(STEPS) || '{}')[e.id]; if (v > 0) return v; } catch { /* use the plan's */ }
  return e.step ?? 2.5;
}
export function setStep(id: string, step: number) {
  try { localStorage.setItem(STEPS, JSON.stringify({ ...JSON.parse(localStorage.getItem(STEPS) || '{}'), [id]: step })); } catch { /* quota */ }
}

/** The progression model for a weighted exercise: its rep range and weight step (a getter, so a changed step applies at once). */
export function liftOf(e: Ex) {
  const [lo, hi] = plannedReps(e).split('-').map(Number);
  return { id: e.id, name: e.name, lo: lo || 8, hi: hi || lo || 12, get step() { return stepOf(e); }, unit: e.load ?? 'kg', bw: e.bw, since: e.since, moved: e.moved, sets: plannedSets(e), heavy: !!e.heavy };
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
  cable_row: 'Sit tall, stretch forward, elbows back past the ribs, squeeze.',
  wide_row: 'Elbows out wide, bar to the lower chest, squeeze the shoulder blades together.',
  tbar_row: 'Chest on the pad, elbows out wide, squeeze the shoulder blades together.',
  pecdeck: 'Deep stretch, hands together, squeeze a full second.',
  straight_pd: 'Arms long, drive the elbows down to your thighs.',
  mb_shotput: 'Palm under the ball, wrist straight, hip first, arm last.',
  incline: 'Shoulder blades pinned back and down, lower to a deep stretch at chest level.',
  chestpress: 'Shoulders kept back; don\'t let them roll forward at the end.',
  incline_light: 'Same path as the heavy day; 1-2 reps left on every set.',
  lateral_push: 'Lead with the elbows to shoulder height, no swinging — lighter than you think.',
  pushdown: 'Elbows pinned to your ribs; only the forearms move.',
  ohtri: 'Elbows pointing up and in; let the hands sink deep behind your head.',
  machine_crunch: 'Ribs down to the hips, hold a second, slow back to the stretch.',
  explosive_pullup: 'Dead hang, then pull as fast as possible, chest to the bar.',
  pullup: 'Elbows down into your back pockets, chest to the bar, full hang at the bottom.',
  row: 'Chest glued to the pad, elbows to your hips, pause the squeeze.',
  pulldown: 'Lean back a touch, pull the elbows down to your sides, full stretch at the top.',
  facepull: 'Pull to your forehead with the elbows high; knuckles to the ceiling at the end.',
  curl: 'Elbows stay back, behind your body; full stretch at the bottom.',
  cable_lateral: 'Lead with the elbow to shoulder height; 2-3 seconds down.',
  incline_hammer: 'Arms hang straight down, palms in; elbows stay back, full stretch.',
  neck_flex: 'Chin tucked first, then nod.',
  neck_ext: 'Back to neutral, no further.',
  neck_side: 'Shoulders still, ear to shoulder.',
  mb_scoop: 'Power comes from the back foot and hip turning, not the arms.',
  ohp: 'Back flat on the pad, elbows slightly forward, press up and in.',
  lateral: 'Lead with the elbows to shoulder height, no swinging — lighter than you think.',
  reardelt: 'Lead with the backs of your hands; squeeze the back of the shoulders.',
  farmer: 'Tall chest, no leaning, short quick steps.',
  preacher: 'Armpits on the pad, lower all the way, never bounce.',
  bayesian: 'Arm behind you, elbow still — curl from the stretch, slow down.',
  sa_pushdown: 'Elbow pinned to your side, full lockout, slow on the way up.',
  legraise: 'Curl the pelvis up to the ribs — no swinging.',
  ab_wheel: 'Ribs down, glutes tight — the lower back never sags.',
  sprint: 'Lean forward, drive the knees, push the ground back behind you.',
  jump: 'Land soft and quiet; step down, never jump down.',
  trap: 'Brace hard, push the floor away, hips and chest rise together.',
  legpress: 'Lower back stays flat on the pad — only go as deep as it stays there.',
  legcurl: 'Hips pressed into the pad, curl hard, lower slowly.',
  legext: 'Squeeze the quads hard at the top for a full second.',
  calves: 'Pause in the full stretch at the bottom — no bouncing.',
  nordic: 'Body straight from knees to head; lower as slowly as you can.',
  copenhagen: 'Hips high, body in one straight line.',
  bss: 'Front shin near vertical, back knee just off the floor, drive through the front heel.',
  landmine_press: 'Back foot, hip, then arm — punch the bar up and out fast.',
  rope: 'Light on the balls of your feet; the wrists turn the rope.',
  shadow: 'Feet first — every punch from a balanced stance, hands back to your face.',
  bag_power: 'Turn the back foot and hip, exhale sharply on impact, full reset.',
  bag_tech: 'Hands back to your face after every strike; chin down.',
  bag_cond: 'Fast and loose — snap the punch back faster than it went out.',
  kb_swing: 'Snap the hips; the bell floats, the arms do nothing.',
  band_facepull: 'Elbows high, pull to the forehead.',
  band_er: 'Elbow pinned to your side; only the forearm turns.',
  neck_band: 'Slow, small range — never jerk.',
};

/**
 * What each exercise trains, for counting hard sets (docs/training-reference.md §2: primary 1.0, helper 0.5).
 * Throws, jumps, sprints, the landmine punch press, warm-ups and home extras are power or practice — not counted.
 * scripts/check-plan.mjs (run by `npm run build`) uses this; every counted exercise in SESSIONS must be listed.
 */
export type Muscle = 'chest' | 'front_delts' | 'side_delts' | 'rear_delts' | 'lats' | 'mid_back' | 'traps' | 'biceps' | 'triceps' | 'forearms'
  | 'quads' | 'hamstrings' | 'glutes' | 'adductors' | 'calves' | 'abs' | 'neck';
export const WORK: Record<string, [Muscle[], Muscle[]]> = {
  incline: [['chest'], ['front_delts', 'triceps']], chestpress: [['chest'], ['front_delts', 'triceps']], fly: [['chest'], []], incline_light: [['chest'], ['front_delts', 'triceps']],
  lateral_push: [['side_delts'], []], pushdown: [['triceps'], []], ohtri: [['triceps'], []], machine_crunch: [['abs'], []],
  pullup: [['lats'], ['biceps', 'rear_delts', 'mid_back']], row: [['mid_back', 'lats'], ['rear_delts', 'biceps']],
  pulldown: [['lats'], ['biceps', 'rear_delts', 'mid_back']], facepull: [['rear_delts'], ['mid_back']], curl: [['biceps'], ['forearms']],
  cable_lateral: [['side_delts'], []], incline_hammer: [['biceps'], ['forearms']],
  trap: [['glutes', 'hamstrings'], ['quads', 'traps']], bss: [['quads', 'glutes'], ['adductors']], legpress: [['quads'], ['glutes']],
  legcurl: [['hamstrings'], []], legext: [['quads'], []], calves: [['calves'], []], nordic: [['hamstrings'], []], copenhagen: [['adductors'], []],
  ohp: [['front_delts'], ['side_delts', 'triceps']], lateral: [['side_delts'], []], reardelt: [['rear_delts'], ['mid_back']],
  farmer: [['forearms', 'traps'], ['abs']], preacher: [['biceps'], ['forearms']], sa_pushdown: [['triceps'], []],
  bayesian: [['biceps'], ['forearms']], legraise: [['abs'], []], ab_wheel: [['abs'], []],
  cable_row: [['mid_back', 'lats'], ['rear_delts', 'biceps']], wide_row: [['mid_back', 'traps'], ['rear_delts', 'biceps']], tbar_row: [['mid_back', 'traps'], ['rear_delts', 'biceps']], pecdeck: [['chest'], []], straight_pd: [['lats'], []],
};
/** Reps in reserve — the target on every working set (docs/training-reference.md §4). Warm-ups and ticks have none. */
export function rirOf(e: Ex): string | null {
  if (e.rir) return e.rir;
  switch (e.mode) {
    case 'heavy': return '1-2, never failure';
    case 'squeeze': return '1-2, last set 0';
    case 'explode': case 'throw': return 'stop at the first slow rep';
    case 'prehab': return '2+';
  }
  return null;
}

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
  const step = stepOf(e);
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
  const step = stepOf(e);
  if (!working) return '1 feeder set at about 50% × 8';
  const kg = Math.max(0, Math.floor((working * 0.5) / step) * step);
  return `1 feeder set: ${Number.isInteger(kg) ? kg : +kg.toFixed(2)}kg × 8`;
}

/** The whole game, in four steps — the first thing on the Plan. */
export const THE_GAME: [string, string][] = [
  ['Turn up', 'Five sessions in a 7-day rotation: Push, Pull, Shoulders, Legs, rest, Chest, Back & Arms, rest. Kickboxing goes back on top on Tuesdays from 20 January.'],
  ['Beat the numbers', 'Lift what the app pre-fills; it adds weight when you\'ve earned it.'],
  ['Eat the number', '3,100 kcal / 180-200g protein (+300 on kickboxing and home bag days) — a recomp: gain muscle while losing fat, slowly. Weigh in every morning and judge the 14-day trend, never one day. Waist at the navel every week.'],
  ['Sleep 8 hours, give it time', 'Visible change takes 8-12 weeks. Photo every 4 weeks.'],
];

/** Sets and reps by goal, and how to do the reps — one fold on the Plan. */
export const SETS_BY_GOAL: [string, string][] = [
  ['Explosive', '3-5 reps or throws as fast as possible · 3 sets · 1:30-3 min rest · stop when speed drops'],
  ['Strength (heavy lift)', '3-6 reps · 4 sets · 3 min rest · stop 1-2 reps short, never to failure'],
  ['Muscle (size work)', '8-20 reps · 3-4 sets · 1-1:30 rest · 2-3s down, squeeze at top, last set to failure'],
  ['Abs', '6-15 reps · 3 sets · 1 min rest · three times a week: machine crunch (Push), ab wheel (Shoulders), leg raise + machine crunch (Chest, Back & Arms)'],
  ['Prehab (Nordics, Copenhagen, neck, ankle)', 'Low sets, slow, never to failure'],
];
export const HOW_REPS: [string, string][] = [
  ...(['explode', 'throw', 'heavy', 'squeeze', 'prehab'] as Mode[]).map(m => [MODE_TEXT[m][0].toUpperCase(), MODE_TEXT[m][1]] as [string, string]),
  ['SUPERSET (A1/A2)', 'One set of A1, straight into A2, rest, repeat. Only muscles that share nothing get paired, so neither costs the other. The rest timer starts after A2.'],
];

export const WARMUP_SETS: [string, string][] = [
  ['Heavy lift', 'Three ramp sets, ~1 min rest between, ~2 min before set 1: ~50% × 5 · 70% × 3 · 85% × 1-2 (at 40kg: 20 × 5 · 27.5 × 3 · 32.5 × 1). The workout shows them on the day\'s weight.'],
  ['Weighted pull-up', 'Bodyweight × 5, then half the added weight × 3.'],
  ['Trap bar', 'Empty bar × 5 first, then the ramp.'],
  ['Med ball throws', '2 easy throws per side at ~70% effort.'],
  ['Sprints', 'The build-up runs are the warm-up.'],
  ['First exercise for a muscle not yet worked today', '1 feeder set at ~50% × 8 (leg curl, preacher curl). Everything else: no warm-up sets.'],
  ['Keep them easy', 'Warm-up sets are not logged and should feel easy. If the 85% single feels heavy, keep today\'s weight instead of chasing reps.'],
];

/** Before you train: pre-workout food, behind a tap on the Plan. */
export const BEFORE_TRAINING: [string, string][] = [
  ['Warm-up', '5-7 min easy cardio, the session\'s warm-up moves, then the warm-up sets (see Warm-up sets — not logged).'],
  ['Main meal 1-2 hours before', 'You train in the afternoon, so this is lunch. Carbs + lean protein, low fat/fibre: chicken and a rice pouch, bagel with ham, oats with yoghurt.'],
  ['Snack 30-60 min before (if 3+ hours since eating)', 'Banana, bagel or rice cakes with honey/jam, or dates. Add yoghurt or whey if no protein for 3-4 hours.'],
  ['Caffeine (optional)', '200-250mg (about 2.5-3mg per kg) 30-60 min before. A double espresso is only ~130-150mg, so use a caffeine tablet or a pre-workout with a stated dose if you want it exact. None after ~3pm if training late.'],
  ['Water', '500ml in the hour before, sip through the session. Pinch of salt on kickboxing days.'],
  ['Creatine', '5g monohydrate every day, any time.'],
  ['After', '40g+ protein and plenty of carbs within ~2 hours.'],
  ['Skip', 'Long static stretching before lifting, heavy fatty meals before, training fasted on heavy days.'],
];

/** Adjusting food from the weekly average weight and waist. Eat today applies the ±150 from the weigh-in trend (intake.ts). */
export const ADJUSTING_FOOD: [string, string][] = [
  ['Start', '3,100 kcal a day — estimated ~250-350 under maintenance. Maintenance is an estimate; the 14-day weight trend decides.'],
  ['Target', 'Weekly average weight flat to −0.25kg a week, waist going down, lifts holding or rising.'],
  ['Every 2-3 weeks', 'Losing faster than 0.35kg a week, or lifts going backwards 2 weeks running → +150 kcal. Weight flat AND waist not down for 4 weeks → −150. Never below 2,800. Eat today applies the weigh-in rules for you (Track → Recomp check has the button for the lifts rule).'],
  ['Protein', '180-200g every day, 4 meals of 40-50g. Fat 70-90g. Carbs the rest, mostly around training.'],
  ['Daily', '8-10k steps, 7-9 hours of sleep, creatine 3-5g.'],
  ['Abs', 'Recomp is slower than a dedicated cut for abs. If abs are not showing after 16 weeks and lifts are fine, switch to an 8-week cut.'],
]

/**
 * The playbook (2026-12-20, owner: "the best routine for building abs, how I can lose weight and gain muscle, get ridiculous
 * strength — all the core things"). One fold on the Plan; it points at the plan's own numbers rather than restating rules.
 */
export const PLAYBOOK: [string, string][] = [
  ['ABS — what makes them show', 'Two things: the muscle (training) and low body fat (food). Abs usually show somewhere around 10-12% body fat for men — it varies. Ab training does not burn the fat over them: in a 2011 trial, 6 weeks of ab exercise did not reduce belly fat. The recomp does that part.'],
  ['ABS — the routine', 'Three times a week, 12 hard sets, already in your sessions. Push: machine crunch 3 × 10-15 (the six-pack through its full range, loaded). Shoulders: ab wheel rollout 3 × 6-12 (anti-extension — the deep core that keeps you rigid when you hit and get hit). Chest, Back & Arms: hanging leg raise 3 × 10-15 (curl the pelvis up for the lower abs), then machine crunch 3 × 10-15 again. Train them like any muscle: 2-3 seconds down, add weight or reps each week, last set close to failure.'],
  ['ABS — the fighting core', 'Rotation power comes from the hips and obliques, and your med ball throws, landmine punch press and every left kick train it. Brace on heavy lifts and on contact: breathe in, tighten as if about to be punched.'],
  ['ABS — skip', 'Hundreds of sit-ups, daily ab circuits, waist trainers, "belly fat burners". Planks past ~60s add little — make it harder (the ab wheel) instead.'],
  ['LOSE FAT + GAIN MUSCLE — how', 'A recomp works best for someone like you: trained, high protein, lifting hard. Eat today\'s number (a small deficit), 180-200g protein, lift to the plan, 8-10k steps, 7-9 hours of sleep. The scale moves slowly (flat to −0.25kg a week) while the waist drops and lifts rise — that is both happening at once.'],
  ['LOSE FAT + GAIN MUSCLE — judge it', 'Weekly average weight, waist at the navel weekly, photos every 4 weeks, and the lifts. One day\'s weight means nothing. Waist not down after 4 weeks → the app takes 150 kcal off; losing too fast or lifts going backwards → it adds 150.'],
  ['LOSE FAT + GAIN MUSCLE — abs first?', 'A recomp is slow for abs. If after 16 weeks your lifts are fine and abs aren\'t showing: an 8-week cut (~500 under maintenance, same protein, same lifting), then back to the recomp.'],
  ['MORE MUSCLE', 'Beat the app\'s numbers (more reps, then more weight), sets 0-3 reps from failure, 10-20 hard sets per muscle a week, protein 180-200g, sleep. Realistically ~0.25-0.5kg of muscle a month at best after 2+ years of training — less on a recomp. Months, not weeks.'],
  ['STRENGTH — what drives it', 'Heavy practice. The heavy lift first every session, fresh, full 2:30-3:00 rest, stopping 1-2 reps short; weight goes up only when every set hits the top. Strength is your nervous system first (practice, technique, intent) and muscle second (the ceiling). Same exercises for months — that is how they get strong.'],
  ['STRENGTH — for fighting', 'Speed-strength: throws, jumps, sprints, explosive pull-ups and the landmine punch press — max intent, full rest, stop the set when speed drops. In elite boxers punch impact tracks jump and squat power; the bag turns it into hitting harder.'],
  ['STRENGTH — what kills it', 'A big deficit, short sleep, grinding heavy lifts to failure, changing exercises every few weeks, skipping deloads.'],
  ['STRENGTH — realistic targets', '10x is not a real thing for anyone; big gains in year one, then ~10-20% a year on the main lifts. 2-3 years out: incline 50kg per hand × 6, seated press 40kg × 6, pull-up + half your bodyweight × 5, trap bar 2.5× bodyweight × 3, farmer carry your bodyweight in total × 40m.'],
]

/**
 * The 2-3 year strength targets (PLAYBOOK "realistic targets"), drawn as bars on Track. `kg` is fixed; `bw` is a
 * multiple of bodyweight (pull-up: added weight; farmer: total for both hands, so per hand is half). Progress is
 * best estimated max (Epley) over the target's, so any rep count counts.
 */
export const STRENGTH_TARGETS: { id: string; label: string; kg?: number; bw?: number; reps: number; unit: string }[] = [
  { id: 'incline', label: 'Incline DB press', kg: 50, reps: 6, unit: 'kg per hand' },
  { id: 'ohp', label: 'Seated DB press', kg: 40, reps: 6, unit: 'kg per hand' },
  { id: 'pullup', label: 'Weighted pull-up', bw: 0.5, reps: 5, unit: 'kg added (half your bodyweight)' },
  { id: 'trap', label: 'Trap bar deadlift', bw: 2.5, reps: 3, unit: 'kg (2.5× bodyweight)' },
  { id: 'farmer', label: 'Farmer carry', bw: 0.5, reps: 40, unit: 'kg per hand × 40m (bodyweight in total)' },
];

/** How weights go up — a worked example on incline DB press (4-6 reps). Matches advise() in LiftTracker. */
export const PROGRESSION_EXAMPLE: [string, string, string][] = [
  ['Week 1', '40kg × 5, 4, 4, 4', 'Not every set at 6 → same weight, one more rep on the lowest set (set 2: aim for 5)'],
  ['Week 2', '40kg × 6, 5, 5, 5', 'Still not all at 6 → same weight, set 2 aims for 6'],
  ['Week 3', '40kg × 6, 6, 6, 6', 'Every set at the top — but 42.5s are a big jump at 4-6 reps, so keep 40kg and push past the range: once every set reaches 7, the jump lands you in range'],
  ['Week 4', '40kg × 7, 7, 7, 7', 'Now the jump fits → 42.5kg next time, aim for 4+'],
  ['Week 5', '42.5kg × 5, 4, 4, 4', 'In the range at the new weight → same, set 2 aims for 5'],
]

/** How to run it — every rule once. */
export const RULES: [string, string][] = [
  ['The rotation', 'Push · Pull · Shoulders · Legs · rest · Chest, Back & Arms · rest, then round again. Not tied to weekdays: each day you train moves you one step on, and a missed day just waits — nothing is skipped. A rest day is skipped if you already had a day off, and there is always a rest day straight after Legs. Each upper muscle twice a round, legs once. Legs never on or the day before kickboxing — the next session goes first and Legs comes on the first day it fits.'],
  ['Order', 'Throws and speed work first, fast, full rest. Then the heavy lift. Then size work. Prehab and carries last. Neck is at home on the rest days.'],
  ['Rest days', '8-min neck routine, 8-10k steps, the daily routine. On Day 7, 20-30 min easy cardio (bike, incline walk — you can still talk): it keeps your engine up until kickboxing is back on 20 January, and easy cardio away from lifting does not cost muscle or strength.'],
  ['The heavy lift (marked)', '4 sets, 3 min rest, stop 1-2 reps short, never to failure. 3-5 reps on pull-ups and trap bar, 4-6 on the dumbbell presses.'],
  ['Size work', '2-3 seconds down, a beat in the stretch, squeeze at the top. Stop 1-2 short, LAST set to failure.'],
  ['Wrists and bench', 'No barbell bench on purpose (your wrists). Incline dumbbells build the same chest. Palms in a little, wraps on heavy presses. Sharp pain or swelling: stop that exercise and get it looked at.'],
  ['Deload', 'When 2+ lifts go backwards two sessions running, or joints ache, take one week at half the sets, same weights, stopping 4+ reps short. If neither happens, deload every 6-8 weeks anyway — the first lands in late January. The app spots both and offers the week on the Plan; Start sets it up (half the sets, last time\'s weights) and the progression ignores those sessions.'],
];

/**
 * "How to train for muscle" — the evidence behind the rules, short. Shown collapsed under How to run it.
 * Numbers are for this plan; keep them in step with SESSIONS.
 */
export const TRAINING: [string, string][] = [
  ['Effort', 'Growth rises the closer a set ends to failure. Sets 0-3 reps from failure do most of the work; sets stopped well short still do something, just less. Going all the way to failure vs stopping 1-2 short gives similar growth, so: stop 1-2 short on most sets, last set of each size exercise to failure, never the heavy lifts.'],
  ['Reps', 'About 5-30 all build muscle if near failure. 6-12 is the time-efficient middle. Strength needs heavier work too, hence one heavy lift a day at 3-6 (≈ 80-90% of your max).'],
  ['Sets per muscle per week', 'Growth keeps rising with more weekly sets, with diminishing returns; 10-20 hard sets is the practical range. Aim for at least 10 hard sets per muscle a week (ACSM 2026). Counting a muscle that only assists as half a set, a 7-day round gives: biceps 16.5 · triceps 16 · lats 15 · mid back 14.5 · rear delts 13.5 · chest 13 · side delts 14 (your priority: 4 sets on Push, 8 on Shoulders, plus the seated press) · abs 13.5 · hamstrings 10 · quads 10 · glutes 8 · front delts 9 · calves 3. Every upper muscle is hit twice a round and nothing is past the useful top end (~20-25). Front delts sit under 10 on paper, but both heavy presses (incline on Push, seated press on Shoulders) hammer them. Glutes and calves are the price of legs once a week. A lagging muscle gets 2-3 more sets, not a new exercise.'],
  ['How often', 'For size, total weekly sets matter more than how they\'re split. For strength, practising a lift more often helps. Every upper muscle gets two sessions a round (the ACSM 2026 default): chest on Push + Chest, Back & Arms (incline presses on both, heavy then lighter), back on Pull + Chest, Back & Arms, delts on Push + Shoulders, biceps on Pull + Chest, Back & Arms, triceps on Push + Chest, Back & Arms. Legs get one big session — your choice; fine for size when the sets are there, a compromise for max leg strength.'],
  ['Rest', '2-3 min on heavy lifts. On isolation, resting longer than ~1 min gives slightly more growth; past ~90s adds nothing measurable. Supersets of unrelated muscles save time with no measurable cost to growth or strength.'],
  ['The stretch', 'Training hard at long muscle lengths looks to matter a lot (incline, Bayesian and preacher curls, overhead extensions, seated leg curls and Nordics are in here for that). Lower for 2-3 seconds, pause a beat in the stretch, never cut the bottom off a rep. 2-3 half reps at the bottom are fine when full reps run out.'],
  ['Lift with intent', 'Controlled down, as fast as you can up, even when the weight moves slowly.'],
  ['Progress', 'Same exercises, more reps then more weight. If a lift stalls for 3 sessions, check food and sleep first; then swap to a close variation or cut its sets by a third.'],
  ['Recovery', '8 hours sleep, 180g protein over 4 meals. A week off mid-programme didn\'t change muscle growth in a 2024 trial but cost some strength, so deloads are for fatigue, not a growth boost. Soreness isn\'t the goal.'],
  ['Fight transfer', 'In elite amateur boxers, punch impact went with jump, squat and bench power; a second study found only leg strength mattered. Either way, your legs drive it. Lifting and throwing raise the ceiling; bag work, sparring and grappling practice decide how much of it you can use.'],
  ['Honest bit', 'These are averages from meta-analyses, mostly on young men. Consistency over months beats any detail.'],
];
