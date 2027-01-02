/*
 * Combat: everything about striking that is not one strike (those are in strikes.ts). Stance, hips, power, range and the
 * questions he asked. Written for HIM: southpaw, tall, against the usual left-foot-forward opponent.
 */

export const STRIKE_FIX = [
  'Power goes floor → hip → shoulder → fist. If the heel does not turn, you are punching with your arm.',
  'Loose until it lands, tight for an instant, loose again. Aim 10cm behind the target.',
  'Kicks come from turning the hip over. Step out, pivot the standing foot, and the leg follows.',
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

export const STANCE: [string, string][] = [
  ['Feet', 'A bit wider than your shoulders, right foot in front pointing at them, left foot at 45° with the heel slightly up. Not in one line: you cannot turn on a tightrope.'],
  ['Knees and weight', 'Both knees soft, weight even on the balls of the feet. In Muay Thai sit slightly more on the back foot so the front leg can lift to check.'],
  ['Right hand', 'Eyebrow height, about a fist and a half in front of the face. It measures distance and is the first block.'],
  ['Left hand', 'Touching the cheek. It leaves only to punch and comes straight back.'],
  ['Elbows', 'Down and in, over the ribs. Flared elbows open your liver, which is on your right side, the side nearest them.'],
  ['Chin and eyes', 'Chin tucked, looking through your eyebrows at their chest. Everything starts from the chest and hips, so you see it earlier.'],
  ['When you punch', 'The OTHER hand stays home. Dropping it is how most people get caught.'],
  ['When you kick', 'The arm on the kicking side swings down and back. The other one covers your face.'],
  ['Why the hands drop', 'Tired shoulders and admiring your own work. Do 3-minute shadow rounds with the gloves glued to your face between strikes, and have a partner tap your head every time they drop.'],
];

export const VS_ORTHODOX: [string, string][] = [
  ['Win the outside foot', 'Get your right foot outside their left foot. Your left hand then has a straight road to the chin and their right hand has further to go. Lose it and everything they throw arrives first.'],
  ['Circle to your right', 'That is away from their right hand. Circling left walks you into it. It is the most common mistake a southpaw makes.'],
  ['The lead-hand fight', 'The two front hands clash all night. Paw at theirs, tap it down, and go over or round it.'],
  ['The shots you get for free', 'Left straight down the middle, left body kick and left hook to the liver, right hook over their lead hand. Their right side is open to your left side.'],
  ['What they get for free', 'Their right straight and right body kick, straight into YOUR liver side. Elbows tight, and never stand still in front of them.'],
  ['Another southpaw', 'Now you are the one who is not used to it. The straight shots are harder to land, so use the jab more and kick the outside of the front leg.'],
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

export const MOVEMENT: [string, string][] = [
  ['The rule', 'Push off the foot opposite to where you are going. The near foot moves first, the other follows the same distance. Never cross your feet, never let them touch.'],
  ['In and out', 'Step in with your first shot, step out after your last. Standing in front of them after a combination is where you get hit.'],
  ['Angles', 'After a combination, pivot on the right foot or step off to your right. Now you can hit them and they have to turn first.'],
  ['Never straight back', 'Backing up in a line walks you onto the ropes. Two steps back at most, then out to the side.'],
  ['Kicking range', 'A kick needs a step more distance than a punch. Small step, then kick, from where their hands cannot reach you.'],
  ['Feints', 'A half-step or a twitch of the shoulder. Hit what they open.'],
  ['Move light, plant fast', 'Light on the balls of the feet while moving, then plant just before you hit.'],
  ['Pie drill, 3 minutes', 'They are the centre of a pie. Small steps round it, belt buckle always facing the centre. Then shadowbox across three imaginary lanes.'],
];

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
  ['Drill: heel turns, 20 per side', 'The heel test above, slow, then faster. Every day: it takes a minute and it is the drill that makes rotation automatic.'],
  ['Drill: hips-only shadowboxing, 1 round', 'Hands on your hips. Throw "crosses" and "hooks" with just the feet and hips. You should be able to feel the power without any arms.'],
  ['Drill: slow-motion shadowboxing, 1 round', 'Every punch at 20% speed with the full foot pivot, feeling the order: foot, hip, chest, shoulder, fist. Slow is where the pattern is learnt.'],
  ['Drill: turn-only bag round', '3 minutes of single crosses and hooks at 50% power. Watch your back heel on every one. No combinations.'],
  ['Drill: kick pivots, 10 per side', 'Hold a wall or chair. Slow roundhouse: step out, pivot the standing foot fully, roll the hip over, hold the finish for a second. Then on the bag at half power.'],
  ['Mobility that unlocks it', 'Tight hips cannot rotate. The 90/90 switches, couch stretch and adductor rock-backs in Gym → Daily routine are your rotation mobility — do them on class days.'],
];

export const POWER_SPEED: [string, string][] = [
  ['Power singles', '10 left crosses, 10 right hooks, then 10 kicks each side. ONE at a time, full reset, full turn. Stop when they get weaker.'],
  ['Speed bursts', '10 seconds of the fastest straight punches you can throw, 50 seconds easy, 5 rounds. Shoulders loose, sharp breath out.'],
  ['Snap rounds', 'Jab-cross at 70% for a round. The only thing that matters is the hand coming back faster than it went.'],
  ['Kick-check-kick', 'With a partner: they kick, you check, you kick straight back.'],
  ['No telegraph', 'The real speed is how late they see it. No wind-up, no dropped hand, no held breath first. Film yourself from the front: anything that moves before the strike gives it away.'],
  ['Reading beats reacting', 'Good fighters are not much quicker at reacting. They read the chest and hips earlier, and you learn that from partner drills and sparring.'],
  ['Check it every two weeks', 'Film a bag round from the side. Heel turning, head not past the front knee, hands coming home, standing foot pivoting.'],
];

export const HIP_FLEX: [string, string][] = [
  ['What limits your kicks', 'Head and body kicks need four things: the standing hip to open (abduction), the kicking hip to turn over (internal rotation), long hip flexors and adductors, and loose hamstrings. Tall fighters usually lose on adductors and hamstrings. Also: a standing foot that doesn\'t pivot makes any hip look stiff — check that first (Every strike → Left body kick).'],
  ['Test it (every 4 weeks)', 'Film a slow head kick side-on and hold it at the top; measure your side split (hands on the floor, how far the feet go); 90/90 sit — can you sit upright with both knees at 90° without hands? Same three tests, same place, so you see the change.'],
  ['Before training — 5 min, moving', 'Leg swings front-back and side-to-side 10 each; hip circles (knee drawn in big circles) 8 each way; Cossack squat 6 each side; slow kick-and-hold to the bag at waist height 5 each side. No long static holds here.'],
  ['After training or at night — 10-12 min', 'Each 2 × 45-60s, breathing slowly: frog stretch (adductors); couch stretch (hip flexor, back knee against a wall); pigeon or 90/90 forward lean (outer hip); half split (hamstring); seated straddle, walking the hands forward (adductors). 4-6 days a week.'],
  ['Make it usable — active flexibility', 'Passive range doesn\'t lift your leg in a fight; strength at the end of the range does. Standing knee-raise holds and slow kicks held at the top 3 × 5s each side; side-lying leg raises 2 × 10; Cossack squats with your 12kg weight 2 × 8 each side.'],
  ['Contract-relax for the splits', 'In the side straddle: ease into a mild stretch, push the legs into the floor for 5s (no movement), relax and sink a little further. Three times, then hold 30s. The fastest way to gain split range — twice a week, never cold.'],
  ['How long it takes', 'Noticeable change in 4-6 weeks of near-daily work, a big one in 3-6 months. Stop if it\'s a sharp or pinching pain in the front of the hip — that\'s the joint, not the muscle.'],
  ['Where it lives', 'The moving warm-up is already in your home bag class; the static stretches fit the evening after the Daily routine (Gym → Daily routine).'],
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

export const KNEE_QUESTION: [string, string][] = [
  ['Short answer', 'It depends on the kick. For the rear body and low roundhouse: no — do not lift the knee straight up first. For the teep, the knees, the head kick and a side kick: yes.'],
  ['Why not on the roundhouse', 'Lifting the knee to the front first (a "chamber") stops the hip turning over, so the kick loses the whole-body swing that makes it hard. Step out, pivot, turn the hip — the knee rises naturally AS the hip turns.'],
  ['Why yes on the teep and knees', 'They travel straight forward, so the knee rising first IS the shortest path and loads the hip to drive through.'],
  ['The head kick', 'The knee rises up and across your body first so the shin can come up and over their guard.'],
  ['Disguise', 'Some kickboxers raise the knee first on lead-leg kicks so the kick could be a teep, a body kick or a head kick — that is a deliberate trick for faking, not the power version. Learn the power version first.'],
];

/**
 * Tips from the greats (2026-12-20, owner: "add the best tips from people like Bas Rutten"). Paraphrased from their
 * well-known teaching, not quotes; written for him as a SOUTHPAW (right foot forward).
 */
export const FROM_THE_GREATS: [string, string][] = [
  ['Bas Rutten — the liver shot', 'His trademark. Dip a little, turn the body and drive the shot UP under the ribs on their right side, not flat into the elbow. Against an orthodox fighter your rear LEFT lines up with that side: the left straight or left uppercut to the body and the left body kick are your liver shots. The liver is always on your left as you face them, so against another southpaw it is still your left, with their elbow nearer to it. Drill: 1-2 to the head, then the same left to the body — they lift the guard, the body opens.'],
  ['Bas Rutten — breathe out on every strike', 'The short sharp "tss" on every punch and kick. The exhale tightens the abs at impact (a counter to the body hurts less), keeps you from holding your breath, and keeps you relaxed between shots. Every bag round: every strike gets a sound.'],
  ['Bas Rutten — call-out rounds', 'His workout rounds have someone shouting combinations in real time and you react. Fights are reaction, not a memorised script. Drill: a partner (or a call-out timer) shouts numbers — 1 jab, 2 cross, 3 hook, 4 uppercut, K kick — and you throw on the call, hands back after every one.'],
  ['Ramon Dekkers — body hook into low kick', 'The Dutch pressure classic: hook to the body, then the low kick on the same side while they cover up. Southpaw version: right hook to the body, then the left low kick. The hook drops their hands and weight; the kick lands on a planted leg.'],
  ['The Dutch style (Hoost, Aerts) — finish with a kick', 'Punch in combination and END with a low kick. The kick takes you out of their punching range and makes the last shot of every exchange yours. Southpaw: right jab, left cross, right hook, left low kick.'],
  ['Cus D\'Amato — head off the centre line', 'Move your head as you punch and straight after, never stand in front of them on a line. Slip to your left, outside their right hand, and you are in position to counter with the left. Drill: a slip rope or a hanging tennis ball, 2 rounds before bag work.'],
  ['Cus D\'Amato — fear is fuel', 'Everyone feels it before a spar or fight — the hero and the coward feel the same thing; what they do with it differs. Nerves are your body getting ready. Breathe out long, move first, and let the first exchange settle you.'],
  ['Lomachenko — angles, not straight back', 'After a combination, pivot or step off to the side instead of backing up in a line. A southpaw pivoting on the lead (right) foot to his left ends up outside their lead foot, where you can hit and they cannot. His father had him do years of folk dance for the footwork — rhythm is trainable.'],
  ['Every southpaw coach — win the foot battle', 'Get your lead (right) foot OUTSIDE theirs against an orthodox fighter. From there your left straight and left kick go down the middle and their right hand has to travel further. Lose the foot battle and you walk into their right hand.'],
  ['Bruce Lee — no telegraph', 'The punch starts with the hand, then the body follows — no wind-up, no shoulder dip, no breath-in first. Film yourself from the front: anything that moves before the strike is a tell.'],
  ['How to use these', 'One a week, not all at once: pick one, tell your coach in the 1-to-1, rep it in group, and make it the theme of your home bag class.'],
];

export const RESEARCH: [string, string][] = [
  ['Most of the punch comes from below the shoulder', 'An often-quoted Soviet study (Filimonov, 1985) estimated a straight punch at roughly 38% legs, 37% trunk and 24% arm. The exact numbers are old and debated, but every later study agrees on the direction: legs and trunk rotation drive the punch.'],
  ['Relax, then stiffen at impact', 'McGill and colleagues (2010) measured elite MMA fighters and found a "double peak" of muscle activation: a burst to start the strike, relaxation while the limb travels for speed, then a second burst at impact to stiffen the body and add mass behind it.'],
  ['Effective mass', 'Reviews of punching force (Lenetsky and colleagues, 2013-2015) point to "effective mass" — how much of your body is rigidly behind the fist at impact — as a key driver alongside hand speed. That is why a stiff wrist, a braced core and a planted foot matter.'],
  ['Strength and power relate to impact', 'In elite boxers, Loturco and colleagues (2016) found jump-squat and bench-press power strongly related to punching impact. Getting stronger and more explosive in the gym does carry over — with technique to transfer it.'],
  ['Kicks', 'Kick studies show the same chain: the speed is built from the hip and trunk and passed down the leg, which is why the standing-foot pivot and hip turnover matter more than the leg muscles.'],
  ['The honest bit', 'Most combat-sports studies are small. Treat the details as guidance; the big ideas — ground up, relax then snap, train power and strength — are consistent across all of them.'],
];

export const EACH_CLASS: [string, string][] = [
  ['Before', 'Pick ONE thing, from the card above or what felt wrong last time, and tell the coach in the first minute. "My hook feels weak" gets you a better hour than "whatever you think".'],
  ['During', 'Ask "what is the one thing I should fix?" and "what should it feel like?". Get a round filmed on your phone.'],
  ['Straight after', 'Write the correction down and rate yourself on the card above. What you have forgotten by tomorrow did not happen.'],
  ['In sparring', '50%, working on the fix. Not trying to win.'],
  ['Between classes, 15 minutes', 'Round 1 footwork, round 2 the fix slowly, round 3 the fix at speed, then 20 heel turns a side. This is where most of the progress is made.'],
  ['Every 4 weeks', 'Film the same three combinations from the side and compare.'],
  ['Do not', 'Chase a new combination every week, drill when exhausted, or skip the warm-up.'],
];

export const SKIP_ROPE: [string, string][] = [
  ['1. No rope', 'Jump off one foot, land on the other, tap the free toe. Alternate.'],
  ['2. Exaggerate', 'Side to side with the toe tap until the rhythm is smooth.'],
  ['3. Shrink it', 'Same thing on the spot, smaller and smaller, until you are just bouncing.'],
  ['4. Add the rope', 'Two small hops a side first, then one.'],
  ['5. Add style', 'Shuffle, side swings, crossovers. Light feet, loose grip. 5-15 minutes builds calves and forearms.'],
];

export const FIRST_CLASS: [string, string][] = [
  ['Respect', 'The wai: hands together, a small bow, "sawadee krub". Coaches, partners and the ring.'],
  ['Stance', 'Squarer than boxing, a little more weight on the back foot, so you can lift the front leg to check.'],
  ['Shorter jab', 'Less lean than in boxing, so you stay balanced to kick and check.'],
  ['Holding pads', 'Firm, close to your body, a little push back into each shot.'],
  ['Mouthguard, every time', 'A custom one fits best. Wraps on, 16oz for sparring.'],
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
