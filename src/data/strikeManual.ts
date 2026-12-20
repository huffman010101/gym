/*
 * Combat → Striking → Every strike. The kickboxing technique manual: why power
 * goes missing, the guard, every punch and kick (setup, sequence, power,
 * speed, the fault, a drill), the knee-raise question, hook wrist pain, what
 * the research says about speed and power, and how to put it into class.
 * Written for an orthodox stance (left foot forward) — southpaws mirror it.
 */

export interface StrikeGroup { title: string; tag: string; items: [string, string][] }

export const STRIKE_FIX = [
  'Power is the floor → hip → shoulder → fist chain. If your rear heel does not turn on a cross or your lead foot does not pivot on a hook, you are punching with your arm.',
  'Stay loose until the last instant, then tense everything on impact, then loose again. Tense the whole way and you are slow AND weak.',
  'Hit THROUGH the target — aim 10cm behind it — with the arm still slightly bent. Fully extended at contact means you are pushing, not hitting.',
  'Kicks come from turning the hip over, not from swinging the leg. Step out, pivot the standing foot, and the leg follows.',
  'Wrist hurts on hooks? Your wrist is bending at impact. Straight wrist, top two knuckles, palm facing you at close range, proper wraps. Details below.',
];

export const STRIKE_POWER_LEAKS: [string, string][] = [
  ['1. Arm punching', 'The fist moves before the hip. Fix: on the bag, one round of crosses and hooks only, watching the heel turn on every rep. Film side-on.'],
  ['2. Tense from the start', 'A tight shoulder brakes its own punch. Fix: hands relaxed, fists half-closed in the guard, squeeze only at impact. Exhale sharply ("tss") with every strike — it times the squeeze for you.'],
  ['3. Hitting at the end of your range', 'If your arm is locked straight when it lands, the force has already peaked. Fix: one more half-step in, and aim through the target.'],
  ['4. Feet in the wrong place', 'Too narrow (no base), too square (no rotation), or on your heels (no push). Fix: stance shoulder-width plus a bit, weight on the balls of both feet, knees soft.'],
  ['5. Falling into the shot', 'Head past the lead knee, weight thrown forward. Feels hard, lands soft, and you get countered. Fix: rotate around your spine like a door on a hinge.'],
  ['6. Leaking through the wrist', 'A wrist that bends at impact absorbs the force (and hurts). Fix: the wrist section below, and land with the top two knuckles.'],
  ['7. Too light to hit hard', 'Effective mass — how much of your body is behind the shot — is a big part of impact. The heavy lifts and the muscle you are adding put more of you behind every strike.'],
];

export const STRIKE_GUARD: [string, string][] = [
  ['Rear hand', 'Glove touching your cheek/jaw, thumb near the temple. It never leaves unless it is punching, and it comes straight back.'],
  ['Lead hand', 'Eyebrow height, about a fist in front of the face, slightly angled in — it is your rangefinder and first block.'],
  ['Elbows', 'Down and in, covering the ribs and liver. Flared elbows open the body and slow every punch.'],
  ['Chin', 'Tucked, eyes looking through your eyebrows. On punches, the shoulder of the punching arm rises to cover the chin.'],
  ['When you punch', 'The OTHER hand stays home. Dropping the rear hand on a jab, or the lead on a cross, is the most common way people get caught.'],
  ['When you kick', 'The arm on the kicking side swings down and back for balance and power (Thai style); the other hand covers your chin and face. Both hands dropping is the fault.'],
  ['Why it drops', 'Tired shoulders, and watching your own strike. Fixes: hands-up shadowboxing rounds (3 min with the gloves glued to your face between strikes), a partner tapping your head every time it drops, and the shoulder work in Gym already builds the endurance.'],
  ['Look at', 'Their chest and shoulders, not their hands or feet. Everything starts from the chest and hips, so you see it earlier.'],
];

export const PUNCHES: StrikeGroup[] = [
  { title: 'Jab', tag: 'Your fastest weapon — speed and range first, power second', items: [
    ['Setup', 'From the guard, no wind-up. The hand leaves from where it is.'],
    ['The sequence', 'Small push off the rear foot as the lead hand fires straight out. Turn the fist palm-down in the last third. Lead shoulder rises to cover your chin. Snap back faster than it went out — straight back to the face.'],
    ['Power version', 'Step in with it: lead foot lands as the jab lands, so your bodyweight travels with the fist. Sit down slightly into the stance on impact.'],
    ['Speed', 'Relaxed arm, half-closed fist, squeeze at the end. Double and triple it — the second jab lands because they reacted to the first.'],
    ['The fault', 'Pawing (no snap, arm just reaches) and dropping the hand on the way back.'],
    ['Drill', '3 min on the bag: jab only, every one returning to the cheek. Then step-in jabs from outside range.'],
  ] },
  { title: 'Cross', tag: 'The power straight', items: [
    ['Setup', 'Off the jab, or as a counter over their jab.'],
    ['The sequence', 'Rear foot pushes the floor and the rear heel turns OUT (like stubbing a cigarette) → rear hip drives forward → shoulder follows → fist arrives last, palm down. Lead hand pulls back to your cheek as the cross goes out.'],
    ['Power', 'Weight shifts from about 50/50 to 60/40 onto the lead leg — nose over the lead knee, never past it. Rotate around your spine. Arm slightly bent at impact, driving 10cm through.'],
    ['Speed', 'The hip leads, the arm whips. Think of a tea-towel snap: loose, then crack. Exhale on impact.'],
    ['The fault', 'Flat rear heel, chin lifting, and leaning forward to reach.'],
    ['Drill', 'Mirror: freeze at full extension. Check heel up and turned, rear shoulder under your chin, lead hand on your face.'],
  ] },
  { title: 'Lead hook', tag: 'The knockout punch — a turn, not a swing', items: [
    ['Setup', 'Close range, after a cross (your weight is already on the lead leg and loaded to turn back), or off a step to the left.'],
    ['The sequence', 'Lead heel pivots OUT (toes turn in) → lead hip turns → shoulder → the bent arm comes round as one fixed frame. Arm at about 90°, elbow at shoulder height for the head, fist level with the elbow.'],
    ['Power', 'All of it is the pivot. The arm does nothing but stay rigid at impact. Turn your hips as if you are throwing your whole body through their head and stop yourself with the rear leg.'],
    ['Fist position', 'Close range: palm facing you (vertical fist) — it lines the wrist up and is easier on it. Longer range: palm down. Experiment on the bag; for most people with wrist pain, vertical fixes it immediately.'],
    ['Speed', 'Short. The hand travels maybe 30cm. If your hand goes out wide first, they see it and it loses power.'],
    ['The fault', 'Swinging from the shoulder with flat feet, elbow dropped below the fist, and reaching — too far away for a hook.'],
    ['Drill', 'Cross → lead hook on the bag, 3 rounds: the cross loads the lead leg, the hook unloads it. Count "turn-turn" not "punch-punch".'],
  ] },
  { title: 'Rear hook', tag: 'Power from the back hip, at close range', items: [
    ['The sequence', 'Same heel turn and hip drive as the cross, but the arm stays bent at 90° and comes round. Lead hand guards the face.'],
    ['When', 'In close after a lead hook, or when they lean to their right. Shorter range than the cross.'],
    ['The fault', 'Winding up (dropping the hand behind you first). It must leave from your cheek.'],
  ] },
  { title: 'Body hook (liver)', tag: 'The fight-ender most people never throw', items: [
    ['Target', 'Lead (left) hook to their right side, just under the ribs — the liver. Rear hook to the left side works on the spleen too.'],
    ['The sequence', 'Drop your level by bending the KNEES (not the waist), elbow tucked close to your own hip, palm facing up or facing you, and dig up and in under the ribs with the same lead-foot pivot.'],
    ['Power', 'Lift with the legs as you turn. The angle is upward, under the ribcage.'],
    ['The fault', 'Bending forward at the waist — your head drops into their knees and uppercuts.'],
    ['Setup', 'Go high first (jab, cross) to raise their guard, then dig to the body. Head-body-head is the classic.'],
  ] },
  { title: 'Uppercuts', tag: 'Close range, through the middle of the guard', items: [
    ['The sequence', 'Dip slightly by bending the knees, then drive UP with the legs while turning the hip. Palm faces you. The fist travels a short, tight line close to your own body.'],
    ['Rear uppercut', 'The harder one: rear heel turns like the cross, hip turns up and forward.'],
    ['Lead uppercut', 'Shift weight onto the lead leg first, then drive up off it. Short.'],
    ['When', 'When they duck, lean forward, or cover up with a high guard. Hook → uppercut is the classic.'],
    ['The fault', 'Dropping the hand low to wind up — that is a scoop, and it leaves your face open.'],
  ] },
  { title: 'Overhand', tag: 'The counter over their jab', items: [
    ['The sequence', 'Slip your head to the left (off the line of their jab) while your rear hand comes over the top in an arc, landing downwards on the side of the head. Rear heel turns like the cross.'],
    ['When', 'Against a lazy jab or someone who drops their lead hand when they jab.'],
    ['The fault', 'Looping it wide without moving your head — you just walk into their cross.'],
  ] },
  { title: 'Straight punches to the body', tag: 'The jab and cross that drop the guard', items: [
    ['The sequence', 'Bend the KNEES to bring your head down to their chest height — never bend at the waist. Fire the jab or cross straight into the solar plexus or the ribs, chin tucked behind the lead shoulder, then come back up into stance.'],
    ['Why', 'Body shots make them lower the hands, and the head opens. Body jab to measure, cross to the body, then the same cross upstairs.'],
    ['The fault', 'Bending forward at the waist: your head drops onto their knee and uppercut.'],
    ['Drill', 'Bag: 1 body - 1 head - 2 head; 2 body - 2 head. Level change with the legs on every body shot.'],
  ] },
  { title: 'Shovel hook', tag: 'Half hook, half uppercut — under the elbow', items: [
    ['The sequence', 'Elbow tight against your own hip, palm facing up and in, the fist travelling at about 45° — up and across into the liver or under the ribs. Dip on that side and turn the hip and shoulder up through it.'],
    ['When', 'In close, when their elbows cover the sides — it slips under them. Lead shovel to the body is one of the best inside shots there is.'],
    ['The fault', 'The elbow flaring out turns it into a weak, wide hook.'],
  ] },
  { title: 'Check hook', tag: 'The counter for someone charging in', items: [
    ['The sequence', 'As they rush in, throw the lead hook while you pivot on the lead foot and swing the rear foot round behind you (90° or more). They run into the hook and past where you were.'],
    ['When', 'Against pressure fighters and anyone who lunges. Perfect for a long fighter: they have to rush to reach you.'],
    ['The fault', 'Throwing the hook without the pivot — you stay in their path and eat the rest of the combination.'],
    ['Drill', 'Partner walks forward with pads, you jab, jab, then check hook and pivot. Shadowbox it against an imaginary charge.'],
  ] },
  { title: 'Spinning backfist', tag: 'A surprise shot — use it rarely', items: [
    ['The sequence', 'Step the lead foot across (or pivot on it), whip round, SPOT the target over your rear shoulder first, then the rear arm swings round with the back of the fist or forearm. Hands up again at once.'],
    ['When', 'After a kick that misses and turns you, or when they circle the same way every time. Legal in most kickboxing; check your gym\'s rules.'],
    ['The fault', 'Spinning without looking — you show your back to a fighter you can\'t see.'],
  ] },
  { title: 'Superman punch', tag: 'The rear straight with a fake kick', items: [
    ['The sequence', 'Chamber the rear knee as if to kick, kick it BACK down behind you, and use that push to drive the rear straight forward from long range.'],
    ['When', 'After you\'ve kicked them a few times — they react to the knee and drop the hands. Once or twice a fight; overuse and they time it.'],
    ['The fault', 'Jumping straight up — you lose the forward drive and land off balance.'],
  ] },
];

export const KICKS: StrikeGroup[] = [
  { title: 'Rear roundhouse — body', tag: 'The hardest strike you own', items: [
    ['Setup', 'Off a punch combination (jab-cross-KICK) so they are covering their head. From slightly outside punching range.'],
    ['The sequence', '1. Lead foot steps OUT about 45° to the left, landing on the ball of the foot, toes pointing out — this opens the hip. 2. Pivot on that ball of the foot so the heel turns towards the target. 3. The rear hip turns OVER (your kicking hip ends up on top), the leg swings through like a baseball bat, slightly bent. 4. Your kicking-side arm swings down and back; the other hand covers your face.'],
    ['Where you hit with', 'The shin — the lower half, just above the ankle up to mid-shin. Never the foot or the instep (that is how toes and feet break).'],
    ['Power', 'It is the hip turning over and the pivot of the standing foot, not the leg. Kick THROUGH the target as if it is 30cm behind them. Rise slightly onto the ball of the standing foot.'],
    ['Speed', 'No chamber, no backstep, no wind-up. The step-out and the swing are one movement. Relax the leg until impact.'],
    ['Recovery', 'Either let it swing through (Thai style, full turn back to stance) or bring it back down the same line. Either way, land back in stance with the hands up.'],
    ['The fault', 'Not stepping out (hips cannot turn), a flat standing foot (no pivot), and kicking with a straight, stiff leg from the knee.'],
  ] },
  { title: 'Rear roundhouse — low kick (thigh)', tag: 'Dead-legging them', items: [
    ['Target', 'The outside of their lead thigh, about a hand-width above the knee, or the inside of the thigh when they step forward.'],
    ['The sequence', 'Same step-out and pivot, but the shin comes DOWN at about 45°, chopping through the thigh. The hip still turns over.'],
    ['Power', 'Cut down through it like an axe through a log. Turn the hip over hard.'],
    ['Setup', 'Jab-cross then low kick: the cross shifts their weight onto that leg so they cannot lift it to check.'],
    ['The fault', 'Kicking from too far (you hit with the foot) or too close (you hit with the knee).'],
  ] },
  { title: 'Calf kick', tag: 'Short, fast, and very hard to check', items: [
    ['The sequence', 'A smaller step out, the shin turns downward into the side of their lead calf, less hip turn-over than the thigh kick. Quick in, quick out.'],
    ['Why', 'Faster than the full low kick and lands below where most people check. A few of them change how someone moves.'],
    ['Setup', 'Behind the jab, or when they step their lead foot forward and plant it.'],
  ] },
  { title: 'Rear roundhouse — head kick', tag: 'High risk, high reward', items: [
    ['The difference', 'Here the knee DOES rise first — up and across your body — then the hip turns over and the shin travels upward through the head. A deeper step out and more pivot.'],
    ['Range of motion', 'Needs hip mobility: the 90/90 switches and adductor rock-backs in Gym → Daily routine build it. Do not force head kicks on cold hips.'],
    ['Setup', 'After body kicks have brought their hands down, or behind a jab that blinds them.'],
    ['The fault', 'Leaning back so far you fall away from it; throw it from too close and you hit with the thigh.'],
  ] },
  { title: 'Switch kick (lead roundhouse)', tag: 'The lead-leg body kick to the liver', items: [
    ['The sequence', 'A small, fast switch: lead foot slides back as the rear foot slides forward (feet only swap a little), then kick with what is now the rear leg. Same step-out, pivot and hip turnover as the rear kick.'],
    ['Target', 'In orthodox vs orthodox, your left kick lands on their right side — the liver.'],
    ['Speed', 'Make the switch tiny and quick; a big switch is a telegram. Disguise it as a step or after a jab.'],
    ['The fault', 'Switching your guard too — the hands stay where they are.'],
  ] },
  { title: 'Teep (push kick)', tag: 'The jab of the legs', items: [
    ['The sequence', 'Knee rises straight up to your chest FIRST (here you do chamber), then drive the hips forward and push the ball of the foot (or heel) through their stomach or hips. Lean back slightly to stay balanced, hands up.'],
    ['Lead teep', 'Fast, to stop them coming forward or to measure range. Think jab.'],
    ['Rear teep', 'More power: the hip drives further forward. Can push them onto the ropes or off balance.'],
    ['The fault', 'Kicking with the leg from the knee (a flick) instead of driving with the hip; leaving the leg out to be caught.'],
  ] },
  { title: 'Knees', tag: 'Close range — the clinch and the stepping knee', items: [
    ['Straight knee', 'Rise onto the ball of the standing foot, drive the hips FORWARD (not just the knee up), and hit with the point of the knee into the body. Toes pointed down.'],
    ['From the clinch', 'Grip behind their head (hands on top of each other, not interlocked fingers), elbows squeezing in, pull their head and posture down as the knee drives up. The pull is half the power.'],
    ['Stepping knee', 'When they duck in or charge: step in, hips forward, knee up through the middle.'],
    ['The fault', 'Leaning back with the hips behind you — the knee then has no bodyweight in it.'],
    ['Flying knee', 'When they duck in or drop their head: step forward with the rear foot, jump off it and drive the opposite knee up through the chin or chest, hands framing or pulling the head. High reward, easy to time — use it as a surprise.'],
  ] },
  { title: 'Lead low kick (inside and outside)', tag: 'Fast, short, and it sets up everything', items: [
    ['Inside low kick', 'From stance, a small step of the rear foot if you need it, then the lead shin or instep chops the inside of their lead thigh. Short and fast — it breaks their stance and their base.'],
    ['Outside low kick', 'Small skip or step to bring the hips round, then the lead shin into the outside of their lead thigh. Turn the hip over like any roundhouse.'],
    ['When', 'After the jab, or to answer their jab. Against a fighter in the opposite stance the lead legs line up — the inside kick is always there.'],
    ['The fault', 'Flicking it with no hip: they feel nothing and catch it.'],
  ] },
  { title: 'Side kick', tag: 'A long, straight stopping kick', items: [
    ['The sequence', 'Lift the knee across your body, pivot the standing foot so the heel points at them, then drive the HEEL straight out, hips and shoulders in a line behind it. Retract on the same line.'],
    ['Targets', 'Body and the lead thigh (the oblique kick to the knee is banned in most rule sets and wrecks knees in sparring — don\'t).'],
    ['When', 'As they step in — your long legs make it a wall. It works like a teep with more power.'],
  ] },
  { title: 'Spinning back kick', tag: 'The body shot that ends fights', items: [
    ['The sequence', 'Turn on the lead foot (heel toward them), spot the target over your rear shoulder, then drive the rear HEEL straight back into their body — a straight line like a donkey kick, not a swing round.'],
    ['When', 'When they step in after your kick or they follow you; also as a counter to their body kick. Hands stay up through the turn.'],
    ['The fault', 'Swinging the leg wide (it becomes a slow spinning hook kick) or turning without looking.'],
    ['Drill', 'Slow on the bag, 5 each side, freeze at full extension: heel, hip and shoulder in one line.'],
  ] },
  { title: 'Question mark kick', tag: 'Looks like a body kick, lands on the head', items: [
    ['The sequence', 'Start exactly like a body kick (knee up, hip turning), then as their arm drops to block, rotate the hip further over and whip the foot UP to the head.'],
    ['When', 'Only after you\'ve landed body kicks — the body kick is what sells it. Needs good hip mobility (see Hips & power).'],
  ] },
  { title: 'Axe kick', tag: 'Over the top of the guard', items: [
    ['The sequence', 'The leg rises high (straight or bent knee) outside their guard, then drives DOWN with the heel onto the head, shoulder or collarbone.'],
    ['When', 'Rarely, against a fighter who covers with a tight high guard and stands square. It needs hamstring flexibility — and it leaves you open if it misses.'],
  ] },
];

export const KNEE_QUESTION: [string, string][] = [
  ['Short answer', 'It depends on the kick. For the rear body and low roundhouse: no — do not lift the knee straight up first. For the teep, the knees, the head kick and a side kick: yes.'],
  ['Why not on the roundhouse', 'Lifting the knee to the front first (a "chamber") stops the hip turning over, so the kick loses the whole-body swing that makes it hard. Step out, pivot, turn the hip — the knee rises naturally AS the hip turns.'],
  ['Why yes on the teep and knees', 'They travel straight forward, so the knee rising first IS the shortest path and loads the hip to drive through.'],
  ['The head kick', 'The knee rises up and across your body first so the shin can come up and over their guard.'],
  ['Disguise', 'Some kickboxers raise the knee first on lead-leg kicks so the kick could be a teep, a body kick or a head kick — that is a deliberate trick for faking, not the power version. Learn the power version first.'],
];

export const HOOK_WRIST: [string, string][] = [
  ['Why it hurts', 'Almost always the wrist bending at impact — usually towards the little-finger side or backwards — because the fist lands on the last three knuckles or the hook is too wide. Light gloves, loose wraps and a hard bag make it worse.'],
  ['1. Straight wrist', 'Knuckles, back of the hand and forearm in one straight line. Press your fist into a wall in hook position and look: if the wrist kinks, the bag will kink it harder.'],
  ['2. Top two knuckles', 'Land with the index and middle-finger knuckles. Landing on the little-finger side is the most common cause of hook wrist pain.'],
  ['3. Turn the fist', 'At close range throw the hook palm-facing-you (vertical fist). It lines the wrist up behind the knuckles. Save palm-down for longer hooks once the pain has gone.'],
  ['4. Keep it tight', 'Elbow at about 90°, hand not wider than your shoulder. A wide hook lands with the thumb side and the forearm twisting.'],
  ['5. Make a real fist at impact', 'Relaxed hand until the last moment, then squeeze — fingers rolled tight, thumb across the middle of the index and middle fingers, never tucked inside.'],
  ['6. Wraps', '4.5m (180-inch) wraps: three or four loops round the wrist first, then the knuckles, then crosses between the fingers, finishing on the wrist. The wrist support is the point.'],
  ['7. Gloves', '16oz for bag work and sparring at your size. 10-12oz gloves on a heavy bag are a wrist injury waiting to happen.'],
  ['8. Build the wrist', 'Wrist curls and reverse curls 2 × 20 light, twice a week, plus the incline hammer curls already on Pull day. Knuckle push-ups on a mat, starting with 5.'],
  ['When to see someone', 'Pain on the thumb side of the wrist, in the hollow at the base of the thumb, after a hard punch or a fall needs an X-ray — a scaphoid fracture is easy to miss and heals badly if ignored. Pain lasting over two weeks, swelling, or a weak grip: GP or physio. Rest it from hooks meanwhile.'],
];

export const SPEED: [string, string][] = [
  ['Relaxed is fast', 'Tight muscles fight each other. Fighters who hit hardest relax, tense for an instant at impact, then relax again — the research below calls this a "double peak". Shadowbox at 70% effort, loose, and the speed comes.'],
  ['No telegraph', 'The real speed is how late they see it. No dropping the hand, no wind-up, no shoulder dip, no breath-hold before. Film yourself from the front: anything that moves before the strike is a telegram.'],
  ['Fast out, faster back', 'Retracting quickly makes the next strike come quicker and keeps you safe. Combinations come from the snap back.'],
  ['Shorter paths', 'Straight punches beat looping ones. The jab beats everything. Keep hooks tight.'],
  ['Feet make you fast', 'Being in range at the right moment matters more than hand speed. Small steps, balls of the feet, never crossing.'],
  ['Reaction is reading', 'Experts are not much faster at reacting to a light. They read the chest, shoulders and hips earlier. Watch the chest, and spar or do partner drills — that is how you learn the cues.'],
  ['The engine', 'Rate of force development comes from the power work already in your Gym plan: explosive pull-ups, speed push-ups, sprints and jumps, then the heavy lifts. Strength raises the ceiling; technique uses it.'],
  ['Drills', 'Double-end bag or reflex ball for timing; partner pad "calls" where they show a pad and you hit it within a beat; 10-second max-speed bursts on the bag (all-out, then 50s rest) for hand speed.'],
];

export const RESEARCH: [string, string][] = [
  ['Most of the punch comes from below the shoulder', 'An often-quoted Soviet study (Filimonov, 1985) estimated a straight punch at roughly 38% legs, 37% trunk and 24% arm. The exact numbers are old and debated, but every later study agrees on the direction: legs and trunk rotation drive the punch.'],
  ['Relax, then stiffen at impact', 'McGill and colleagues (2010) measured elite MMA fighters and found a "double peak" of muscle activation: a burst to start the strike, relaxation while the limb travels for speed, then a second burst at impact to stiffen the body and add mass behind it.'],
  ['Effective mass', 'Reviews of punching force (Lenetsky and colleagues, 2013-2015) point to "effective mass" — how much of your body is rigidly behind the fist at impact — as a key driver alongside hand speed. That is why a stiff wrist, a braced core and a planted foot matter.'],
  ['Strength and power relate to impact', 'In elite boxers, Loturco and colleagues (2016) found jump-squat and bench-press power strongly related to punching impact. Getting stronger and more explosive in the gym does carry over — with technique to transfer it.'],
  ['Kicks', 'Kick studies show the same chain: the speed is built from the hip and trunk and passed down the leg, which is why the standing-foot pivot and hip turnover matter more than the leg muscles.'],
  ['The honest bit', 'Most combat-sports studies are small. Treat the details as guidance; the big ideas — ground up, relax then snap, train power and strength — are consistent across all of them.'],
];

export const STRIKE_PLAN: [string, string][] = [
  ['One fix per class', 'Do not try all of this at once. ★ This Session gives you one focus per kickboxing class; this page is the reference for how to do each thing.'],
  ['Weeks 1-2: the punch chain', 'Every class and every bag round: heel turn on the cross, lead-foot pivot on the hook, hand back to the face. Fix the wrist (fist position, wraps, 16oz gloves).'],
  ['Weeks 3-4: the kick', 'Step out, pivot, turn the hip over on every roundhouse. Teep with the knee up first. Low kick after jab-cross.'],
  ['Weeks 5-6: speed and setups', 'Relaxed 70% shadowboxing with sharp exhales, 10-second speed bursts, head-body combinations, the switch kick.'],
  ['Saturday', 'If you do the optional Saturday conditioning, make it the heavy-bag version: 6 × 3-minute rounds, each round one theme from above.'],
  ['At home, 10 minutes', 'Shadowbox 3 rounds in front of a mirror on any rest day: round 1 guard only, round 2 punches, round 3 kicks. Film one round a week.'],
  ['Check it', 'Film a bag round side-on every two weeks. Look for: heel turning, head over the lead knee not past it, hands returning, standing-foot pivot on kicks.'],
];

/* ---------- Added 2026-12: hips, movement, drills, and two sessions a week ---------- */

export const HIP_ROTATION: [string, string][] = [
  ['The one idea', 'Your hips do not turn on their own — your FEET turn them. Push the floor with the ball of the foot, spin the heel, and the hip has no choice but to turn. Think "heel out", not "turn the hips".'],
  ['Feel it first — the heel test', 'Stand in your stance, back heel off the floor. Push through the ball of the back foot and spin the heel outwards, like stubbing out a cigarette. Your back hip and belt buckle swing round to face forward. That is the whole movement. 20 slow reps, no arms.'],
  ['Hips first, then shoulders — the whip', 'The belt buckle turns a split second BEFORE the chest, then the shoulder, then the fist arrives last. Hips and shoulders turning together as one block is a push, not a whip. Feel it: hands on hips, turn the hips while holding the shoulders back for a beat, then let them snap through.'],
  ['Turn around a pole, do not lunge', 'Imagine a pole running from the top of your head to the floor through your middle. Turn around it. On a cross your nose ends over your lead knee — never past it. Lunging forward feels hard and lands soft.'],
  ['Soft knees, right width', 'Locked knees block the turn; keep both slightly bent and let the back knee turn in with the heel. Feet a bit wider than your shoulders and not on one line — on a tightrope you cannot rotate.'],
  ['Cross', 'Back heel out, back hip drives FORWARD at the target (not just round), lead hip goes back — like closing a door with your hip. Finish with the belt buckle facing the target and the back shoulder under your chin.'],
  ['Lead hook', 'Shift a touch of weight onto the lead leg, then the lead heel turns OUT (toes point in) and the lead hip slams round through the target like shutting a car door with your hip. The arm is a locked frame that just rides along.'],
  ['Uppercut', 'The hip turns AND lifts: bend the knees a little, then drive up through the legs as the hip turns. The fist travels up because the body did.'],
  ['Roundhouse kick', 'Step out, then pivot on the ball of the standing foot until the heel points at the target (90-180°). The kicking hip rolls OVER so it ends on top, belly button turned past the target. The kick is that roll — the leg just goes along.'],
  ['Teep', 'The odd one out: the hips drive straight FORWARD (a thrust), not round. Knee up, then push the hip through.'],
  ['Turn and come back', 'Power is turning hard AND stopping. The hip snaps back into stance straight away — staying turned leaves you open and makes the next shot slow.'],
  ['What goes wrong', 'Flat back heel · arm moving before the hip · leaning forward · turning only the shoulders · locked knees · feet too narrow or in a line. Film yourself side-on: the heel tells you everything.'],
];

export const HIP_DRILLS: [string, string][] = [
  ['Heel turns — 20 per side', 'The heel test above, slow, then faster. Every day: it takes a minute and it is the drill that makes rotation automatic.'],
  ['Hips-only shadowboxing — 1 round', 'Hands on your hips. Throw "crosses" and "hooks" with just the feet and hips. You should be able to feel the power without any arms.'],
  ['Slow-motion shadowboxing — 1 round', 'Every punch at 20% speed with the full foot pivot, feeling the order: foot, hip, chest, shoulder, fist. Slow is where the pattern is learnt.'],
  ['Turn-only bag round', '3 minutes of single crosses and hooks at 50% power. Watch your back heel on every one. No combinations.'],
  ['Kick pivot drill — 10 per side', 'Hold a wall or chair. Slow roundhouse: step out, pivot the standing foot fully, roll the hip over, hold the finish for a second. Then on the bag at half power.'],
  ['Mobility that unlocks it', 'Tight hips cannot rotate. The 90/90 switches, couch stretch and adductor rock-backs in Gym → Daily routine are your rotation mobility — do them on class days.'],
];

export const MOVEMENT: [string, string][] = [
  ['Stance', 'Lead foot pointing at them, back foot at about 45° on the ball, feet a bit wider than shoulders, weight 50/50, knees soft. Light on your feet, not bouncing high.'],
  ['Step, then drag', 'Move the foot nearest the direction first, then the other the same distance. Forward = lead foot first; back = back foot first. Never cross your feet; your stance width never changes.'],
  ['In and out', 'Step in with your first shot, step out after your last. Standing in front of them after a combination is where you get hit.'],
  ['Angles', 'After a combination, pivot on the lead foot (swing the back leg round 45-90°) or step off to the side. Now you can hit them and they cannot hit straight back.'],
  ['Never straight back', 'Backing up in a line gets you walked onto the ropes. Circle away from their power hand or pivot off.'],
  ['Kicking range', 'Kicks need a step more distance than punches. Step in to kick (small lead step, then kick) or switch kick; kick from where they cannot punch you.'],
  ['Rhythm and feints', 'Change pace. Half-steps and shoulder feints draw a reaction; hit what they open.'],
  ['Movement drills', 'One footwork-only shadow round every session: forward, back, side to side, pivots. In group, a partner mirror drill (one leads, one follows) is ideal. Skipping 3 rounds builds the bounce.'],
];

export const POWER_SPEED_DRILLS: [string, string][] = [
  ['Power singles — punches', '10 crosses and 10 lead hooks on the bag, ONE shot at a time, full reset between each, maximum turn. Power is learnt one rep at a time, not in long combinations.'],
  ['Power singles — kicks', '10 roundhouses each side on the bag, full reset, full pivot and hip roll. Then 10 low kicks each side.'],
  ['Speed bursts', '10 seconds of the fastest straight punches you can throw, hands back to the face every time, then 50 seconds easy. 5 rounds. Loose shoulders, sharp exhale.'],
  ['Snap rounds', 'A round of jab-cross at 70% where the ONLY focus is snapping the hand back faster than it went out.'],
  ['Kick-check-kick', 'With a partner in group: they kick, you check, you kick straight back. Builds the habit of answering.'],
  ['Pads on your fix', 'In the 1-to-1, ask for 2-3 rounds of pads on the one thing you are fixing — pads reward clean technique with a loud pop.'],
  ['Shin conditioning', 'Kicking the bag regularly conditions the shin slowly and safely — see Combat → Toughness. Never hit hard objects to "toughen" them.'],
];

export const TWO_SESSIONS: [string, string][] = [
  ['What each session is for', '1-to-1 = LEARNING: the coach fixes your technique. Group = REPS and pressure: drills, partner work, sparring, where the fix has to hold up. Use them differently.'],
  ['Before the 1-to-1', 'Pick ONE thing — from ★ This Session, or what felt wrong in group — and tell the coach in the first minute. "My hook feels weak" gets you a better session than "whatever you think".'],
  ['During it', 'Ask: "What is the one thing I should fix?" and "What should it feel like?". Ask them to film one round on your phone. Get 2-3 rounds of pads on the fix.'],
  ['Straight after', 'Write the coach\'s correction down (rate it in ★ This Session). Corrections forgotten by the next day did not happen.'],
  ['In group', 'Bring that one correction into every drill. Ask your partner to watch for it ("is my heel turning?"). Spar at 50% working the fix, not trying to win.'],
  ['Between sessions — 15 minutes, 2-3 times', 'Round 1: footwork only. Round 2: the fix, slow. Round 3: the fix at speed. Then 20 heel turns per side. Mirror or film. This is where most of the progress is made.'],
  ['Every 4 weeks', 'Film the same three combinations on the bag, side-on, and compare with last month. That is your real progress check.'],
  ['Do not', 'Chase a new combination every week · drill when exhausted (that grooves bad habits) · spar to win · skip the warm-up.'],
  ['Recovery', 'Two classes plus four lifts is a lot. Set your class days below or in Gym, and the app keeps legs away from the day before a class and adds 500 kcal on class days.'],
];

/**
 * Tips from the greats (2026-12-20, owner: "add the best tips from people like Bas Rutten"). Paraphrased from their
 * well-known teaching, not quotes; written for him as a SOUTHPAW (right foot forward).
 */
export const FROM_THE_GREATS: [string, string][] = [
  ['Bas Rutten — the liver shot', 'His trademark. Dip a little, turn the body and drive the shot UP under the ribs on their right side, not flat into the elbow. Against an orthodox fighter your rear LEFT lines up with that side: the left straight or left uppercut to the body and the left body kick are your liver shots. Against a southpaw, it is your lead right hook to the body. Drill: 1-2 to the head, then the same left to the body — they lift the guard, the body opens.'],
  ['Bas Rutten — breathe out on every strike', 'The short sharp "tss" on every punch and kick. The exhale tightens the abs at impact (a counter to the body hurts less), keeps you from holding your breath, and keeps you relaxed between shots. Every bag round: every strike gets a sound.'],
  ['Bas Rutten — call-out rounds', 'His workout rounds have someone shouting combinations in real time and you react. Fights are reaction, not a memorised script. Drill: a partner (or a call-out timer) shouts numbers — 1 jab, 2 cross, 3 hook, 4 uppercut, K kick — and you throw on the call, hands back after every one.'],
  ['Ramon Dekkers — body hook into low kick', 'The Dutch pressure classic: hook to the body, then the low kick on the same side while they cover up. Southpaw version: right hook to the body, then the left low kick. The hook drops their hands and weight; the kick lands on a planted leg.'],
  ['The Dutch style (Hoost, Aerts) — finish with a kick', 'Punch in combination and END with a low kick. The kick takes you out of their punching range and makes the last shot of every exchange yours. Southpaw: right jab, left cross, right hook, left low kick.'],
  ['Cus D\'Amato — head off the centre line', 'Move your head as you punch and straight after, never stand in front of them on a line. Slip outside their straight (as a southpaw: slip to your left, outside their right hand) and you are in position to counter with the left. Drill: a slip rope or a hanging tennis ball, 2 rounds before bag work.'],
  ['Cus D\'Amato — fear is fuel', 'Everyone feels it before a spar or fight — the hero and the coward feel the same thing; what they do with it differs. Nerves are your body getting ready. Breathe out long, move first, and let the first exchange settle you.'],
  ['Lomachenko — angles, not straight back', 'After a combination, pivot or step off to the side instead of backing up in a line. A southpaw pivoting on the lead (right) foot to his left ends up outside their lead foot, where you can hit and they cannot. His father had him do years of folk dance for the footwork — rhythm is trainable.'],
  ['Every southpaw coach — win the foot battle', 'Get your lead (right) foot OUTSIDE theirs against an orthodox fighter. From there your left straight and left kick go down the middle and their right hand has to travel further. Lose the foot battle and you walk into their right hand.'],
  ['Bruce Lee — no telegraph', 'The punch starts with the hand, then the body follows — no wind-up, no shoulder dip, no breath-in first. Full detail in "How to get faster" below.'],
  ['How to use these', 'One a week, not all at once: pick one, tell your coach in the 1-to-1, rep it in group, and make it the theme of your home bag class.'],
];

/** Elbows — Muay Thai rules (most kickboxing rules ban them). */
export const ELBOWS: StrikeGroup[] = [
  { title: 'Elbows', tag: 'The shortest, sharpest weapon — Muay Thai rules', items: [
    ['Horizontal elbow', 'Like a short hook: the hand stays near your own head, the hip and shoulder turn, the point of the elbow slices across the brow or jaw. Turn the foot as you would for a hook.'],
    ['Uppercut elbow', 'Up the middle between their gloves: elbow rises vertically past your own face, the forearm close to your head. Great when they duck in or cover with a tight high guard.'],
    ['Downward / diagonal elbow', 'From above onto the brow or the top of the head, dropping your bodyweight into it — the counter when they duck or charge in low. (Straight down 12-6 elbows are banned in MMA; diagonal is fine in Muay Thai.)'],
    ['Spinning back elbow', 'Pivot on the lead foot, look over the rear shoulder, and the rear elbow swings round at head height. Close range only, as a surprise after a missed strike.'],
    ['In the clinch', 'Free one hand from the clinch and elbow as they pull back — or push them off with one arm and elbow into the space you create.'],
    ['The fault', 'Throwing from too far: the elbow only lands at kissing distance. Step in, or catch them stepping in.'],
    ['Drill', 'Bag at close range: 2-3 — elbow; 1 — step in — uppercut elbow. Your home bag class rounds use them.'],
  ] },
];

/** Defence — every attack and its answer. Generic: "the side the strike comes from" works in either stance. */
export const DEFENCE: StrikeGroup[] = [
  { title: 'Defence principles', tag: 'Read these first — they stop most of the damage', items: [
    ['Distance is the first defence', 'Out of range, nothing lands. Use your reach to stay just outside theirs, and step back or angle off when they come.'],
    ['Eyes open, chin down', 'You can\'t defend what you don\'t see. Look at the chest; tuck the chin behind the shoulder when you\'re close.'],
    ['Hands back after every strike', 'Most knockdowns land while a hand is on the way back, or still out.'],
    ['Defend and hit in one beat', 'A block, slip or check with no counter just invites the next shot. Every defence ends in a strike.'],
    ['Never back up straight', 'Straight back in a line is where people get finished. Angle off, pivot, or step in and tie up.'],
    ['Stay relaxed', 'A tense guard tires fast and you react slower. Breathe out, shoulders down.'],
  ] },
  { title: 'Against punches', tag: 'Parry, slip, roll, cover, catch', items: [
    ['Jab', 'Parry it with the hand on the side it comes from — a small push of the palm, not a reach — or catch it on the palm, or step back out of range. Then counter with your own straight.'],
    ['Cross / rear straight', 'Slip OUTSIDE it (head moves to the side the punch comes from, by bending the knees and turning the shoulders), which leaves you set for your own counter. Or parry with the rear hand and fire back.'],
    ['Hooks', 'High guard: forearm against the side of the head, elbow tight, glove against the ear — as if answering a phone. Or roll under: a U-shape with the knees, under the punch and up on the other side, hands up throughout.'],
    ['Uppercuts', 'Close the elbows, catch it on the forearms or the palm, or pull the hips back so it misses. Don\'t duck forward into it.'],
    ['Body shots', 'Drop the elbow onto the hip on that side, turn slightly into it and breathe out hard. Don\'t bend forward.'],
    ['Combinations', 'Cover up tight, then get out: pivot, step off, or step in and clinch. Don\'t freeze in the shell.'],
  ] },
  { title: 'Against kicks', tag: 'Check, block, catch, move', items: [
    ['Low kick', 'Check: lift the leg on the side it\'s coming, knee up and turned OUT so their shin meets yours, not your thigh. Or step back so it misses, or step IN and punch as they kick.'],
    ['Body kick', 'Check high (knee and elbow close together) or catch it: let it land on the arm, then scoop the leg — one arm under, one over. Then punch, sweep their standing leg, or push them over.'],
    ['Head kick', 'High guard: the arm on that side up, forearm against your head and the elbow down. Better: lean back out of range, or move to the inside.'],
    ['Teep', 'Parry it to the side (scoop with the rear hand), or step off at an angle so it goes past. Catch it and they are on one leg.'],
    ['Spinning kicks', 'Step in and smother them, or step out of range. They are slow to come back — counter as they land.'],
  ] },
  { title: 'Against the clinch and knees', tag: 'Inside position and posture', items: [
    ['Frame early', 'Forearm across their collarbone or hand on their bicep or hip to keep the space; it stops the knee before it starts.'],
    ['Win the inside', 'Swim your arms inside theirs (pummel). Hands inside = you control their head and posture.'],
    ['Posture up', 'Head UP, hips forward and close to theirs. A bent-over head is where the knees go.'],
    ['Break it', 'Push their head away with the forearm and step out at an angle, or turn them and knee first.'],
  ] },
  { title: 'Drilling defence', tag: 'Defence only becomes a reflex under pressure', items: [
    ['Slip rope / tennis ball', 'Two rounds before bag work: slip and roll under the rope, eyes on the ball.'],
    ['Partner tap drill', 'Partner throws light punches and kicks at 30%; you only defend, then defend + one counter.'],
    ['Defence-only rounds', 'One round of shadowboxing where every strike you throw first has a defence (slip-2, check-2-kick).'],
    ['Light sparring', 'Spar at 30-50% and win the round on not getting hit. Your 1-to-1 coach can feed you the attacks you struggle with.'],
    ['On the street', 'The best defence is not being there: walk away, keep a hand up in a "fence" (palms open, between you and them) and leave as soon as you can. UK law allows only reasonable force to protect yourself — a fight you could have walked away from is one you can be charged for.'],
  ] },
];

/** Using his reach (195cm). Strategy → Fighting as the taller man has the tactics; this is the how. */
export const REACH: [string, string][] = [
  ['Why tall fighters waste it', 'They stand at a range where both people can hit. Your edge only exists at the distance where YOU land and THEY don\'t — about half a step further out than feels natural.'],
  ['Find your range', 'Stand at a distance where your jab lands at full extension with a small step. That is your home range. Every time they step into it, you hit; every time they step past it, you leave or tie up.'],
  ['Punch long, properly', 'Extend fully: turn the shoulder in so it rises to the chin, turn the fist over, and the rear foot heel turns. Don\'t lean the head forward to reach — the reach comes from the shoulder and the hip turn, not the waist.'],
  ['Stance', 'Slightly longer and more side-on than a short fighter\'s, weight a touch back. It keeps the head away and lets you teep and step back fast.'],
  ['Long guard / the frame', 'Lead hand extended toward their face or shoulders to block their view and measure range (palm or glove out). It stops them walking in and sets up the rear straight.'],
  ['The jab and teep are your walls', 'Jab to the head, jab to the body, teep to the belly. Each time they come in, one of them meets them. Most of your rounds should be these two.'],
  ['Make them reach, then counter', 'Step back just out of range as they throw, and come back with the straight as their hand comes home (the pull counter). Long fighters own this.'],
  ['Leave at an angle', 'After a combination, step back and to the side, or pivot. They have to chase you around your jab again.'],
  ['Drill', 'Partner (or cone) range drill: 3 min where you only jab, teep and step out. Partner tries to walk in; you score when you hit and they don\'t.'],
];

/**
 * Hip flexibility for kicking (2026-12-20, owner: "how my hips need to be more flexible"). Short static holds only
 * after training or as a separate session — long holds right before power work cost output (Behm/Chaabene).
 */
export const HIP_FLEX: [string, string][] = [
  ['What limits your kicks', 'Head and body kicks need four things: the standing hip to open (abduction), the kicking hip to turn over (internal rotation), long hip flexors and adductors, and loose hamstrings. Tall fighters usually lose on adductors and hamstrings. Also: a standing foot that doesn\'t pivot makes any hip look stiff — check that first (Every strike → Rear roundhouse).'],
  ['Test it (every 4 weeks)', 'Film a slow head kick side-on and hold it at the top; measure your side split (hands on the floor, how far the feet go); 90/90 sit — can you sit upright with both knees at 90° without hands? Same three tests, same place, so you see the change.'],
  ['Before training — 5 min, moving', 'Leg swings front-back and side-to-side 10 each; hip circles (knee drawn in big circles) 8 each way; Cossack squat 6 each side; slow kick-and-hold to the bag at waist height 5 each side. No long static holds here.'],
  ['After training or at night — 10-12 min', 'Each 2 × 45-60s, breathing slowly: frog stretch (adductors); couch stretch (hip flexor, back knee against a wall); pigeon or 90/90 forward lean (outer hip); half split (hamstring); seated straddle, walking the hands forward (adductors). 4-6 days a week.'],
  ['Make it usable — active flexibility', 'Passive range doesn\'t lift your leg in a fight; strength at the end of the range does. Standing knee-raise holds and slow kicks held at the top 3 × 5s each side; side-lying leg raises 2 × 10; Cossack squats with your 12kg weight 2 × 8 each side.'],
  ['Contract-relax for the splits', 'In the side straddle: ease into a mild stretch, push the legs into the floor for 5s (no movement), relax and sink a little further. Three times, then hold 30s. The fastest way to gain split range — twice a week, never cold.'],
  ['How long it takes', 'Noticeable change in 4-6 weeks of near-daily work, a big one in 3-6 months. Stop if it\'s a sharp or pinching pain in the front of the hip — that\'s the joint, not the muscle.'],
  ['Where it lives', 'The moving warm-up is already in your home bag class; the static stretches fit the evening after the Daily routine (Gym → Daily routine).'],
];

/**
 * Takedowns for a striker. Kickboxing (K-1) rules ban them; Muay Thai allows catch-and-sweep and clinch dumps;
 * MMA and self-defence allow everything. The wrestling technique is above in the Takedowns tab.
 */
export const STRIKER_TAKEDOWNS: [string, string][] = [
  ['Know the rules', 'Kickboxing (K-1 rules): no takedowns or sweeps — a catch is allowed for a moment only. Muay Thai: catch-and-sweep and clinch trips/dumps are legal and score. MMA and self-defence: everything below plus the wrestling shots above.'],
  ['Catch and sweep (Muay Thai)', 'Catch their body kick (arm under, then the other arm over the leg), step OUTSIDE their standing leg, then sweep that leg out from the calf with your shin or foot while you push the caught leg up and across. They fall to the side they\'re kicking with.'],
  ['Catch and dump', 'With the kick caught, step forward toward them and drive their leg up and back — they hop on one leg and fall back. Or simply punch the face while they\'re on one leg.'],
  ['Clinch dump', 'In the clinch, step one foot to the side, turn your hips and pull their head and shoulders down and round the way you turned. Off-balance them with a knee first so their weight is on one leg.'],
  ['Strike to shot (MMA)', 'Takedowns land when they react to strikes: 1-2 — they cover — level change into the double leg. The jab is the doorway: jab to the head, then drop under their raised arms.'],
  ['Tall fighter\'s takedowns', 'A deep double leg is harder at 195cm. Your best options: the snap-down to front headlock (grab the head as they come in, snap it to the floor, go behind), the body lock trip from the clinch, and the outside trip — long legs reach further.'],
  ['Where to learn it', 'A wrestling, Sanda, MMA or BJJ class once a week teaches takedowns safely — they need a live partner and mats. At home: penetration steps and sprawls (Drills tab), no throws onto a hard floor.'],
];
