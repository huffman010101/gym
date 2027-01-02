import { MANUAL_VIDEOS, POWER_VIDEOS, STRIKE_VIDEOS, type VidSet } from './videos';

/*
 * Combat → Hit harder and Combat → Toughness → the shin plan (v117, 2026-12-26: "I'm interested in
 * learning proper technique to get hard punches and kicks but also condition my shins to be strong", with videos).
 * Written southpaw: the left side is the power side. The full detail per strike is in strikes.ts.
 */
export interface Lesson { title: string; short: string; art?: string; vids: VidSet; feel: string; reps: string; pass: string }

export const HIT_COURSE: Lesson[] = [
  { title: 'Wrap up and land it straight', short: 'A wrist that does not bend', vids: MANUAL_VIDEOS.Wraps,
    feel: 'Wrist in one line with the forearm, first two knuckles land first. The fist squeezes only at contact.',
    reps: 'Wraps on, 16oz gloves. 3 × 20 slow left crosses at half power, looking at your wrist on each one.',
    pass: '20 in a row with no wrist bend and no pain.' },
  { title: 'Turn the hip', short: 'The heel moves before the hand', vids: MANUAL_VIDEOS['Hip rotation'],
    feel: 'The back heel spins out and the hip has to follow. The shoulder comes after the hip, the fist last.',
    reps: '20 heel turns each side, then 1 round of hips-only shadowboxing with your hands on your hips.',
    pass: 'Filmed from the side, your heel moves before your hand on every one.' },
  { title: 'The left cross', short: 'Your power straight', art: 'cross', vids: STRIKE_VIDEOS.cross,
    feel: 'Loose arm, push off the back foot, hip drives forward, snap back to your face.',
    reps: '5 × 6 single crosses on the bag. Stop, breathe and reset between every one.',
    pass: 'The bag cracks rather than swings, and your hand is back on your cheek.' },
  { title: 'The right hook', short: 'A door shutting, not a swing', art: 'rhook', vids: STRIKE_VIDEOS.rhook,
    feel: 'Elbow level with the fist, arm locked at 90°. The lead foot and hip turn it like shutting a door.',
    reps: '5 × 6 single hooks, then 3 rounds of 1-2-3.',
    pass: 'No wrist pain, and you finish balanced with your chin behind your shoulder.' },
  { title: 'Punch power', short: '10cm behind the surface', art: 'overhand', vids: POWER_VIDEOS.punch,
    feel: 'Relaxed the whole way, tight only for the instant it lands, aimed 10cm behind the surface.',
    reps: '10 crosses and 10 hooks at full power, 15 seconds between each. Twice a week, fresh, never at the end.',
    pass: 'The tenth is as hard as the first. If it fades, stop there.' },
  { title: 'The left round kick', short: 'Hip over, shin lands', art: 'lkick', vids: STRIKE_VIDEOS.lkick,
    feel: 'Step your right foot out, spin its heel to face the bag, roll the left hip over. Land on the lower-middle of the shin, not the foot.',
    reps: '10 slow kicks holding a wall, then 5 × 5 on the bag at half power.',
    pass: 'Your standing heel points at the bag every time and you land back in stance.' },
  { title: 'Kick power', short: 'Through the bag, not at it', art: 'highkick', vids: POWER_VIDEOS.kick,
    feel: 'The left arm swings down as the hip comes through. Kick through the bag, not at it.',
    reps: '3 × 6 single kicks at 80%, full reset. Keep the total inside this week\'s shin plan (Body → Toughness).',
    pass: 'A deep thud, and no sore spot on the shin the next day.' },
  { title: 'Switch kick and low kick', short: 'One beat, then the same hip', art: 'switch', vids: { find: 'muay thai switch kick low kick tutorial', v: [STRIKE_VIDEOS.switch.v[0], STRIKE_VIDEOS.lowkick.v[0]] },
    feel: 'Switch: a small, quick change of feet, then the same hip roll. Low kick: turn the hip down into it.',
    reps: '5 × 4 of each, slow and then sharp.',
    pass: 'The switch is one beat, not two, and your guard stays up.' },
];

export const SHIN_WEEKS: [string, string, string][] = [
  ['Weeks 1-2', '30 kicks each leg · 50% power', 'Sets of 10 at body height. It should sting a little and be gone the next day.'],
  ['Weeks 3-4', '40 each leg · 60%', 'Same height. Clean shin contact matters more than the noise.'],
  ['Weeks 5-6', '50 each leg · 70%', 'Add a few low kicks on the padded part of the bag.'],
  ['Weeks 7-8', '50 each leg · last 10 at 80%', 'Halve it for one week if your shins are still tender between sessions.'],
  ['Weeks 9-12', '50-60 each leg · 15-20 at 85-90%', 'Add Thai pads at kickboxing. Keep shin guards on for sparring.'],
  ['After that', 'Keep two kicking sessions a week', 'Bone changes over a year or more. Most of the early gain is the skin and nerves getting used to it.'],
];

export const SHIN_RULES: [string, string][] = [
  ['Move up only if', 'you can press along the whole shin the next morning with no sharp spot. If not, repeat the week.'],
  ['On your bag', 'kick the padded column only. The base is hard, and hitting it is how a shin gets broken.'],
  ['Stop and see a doctor if', 'one spot hurts to press, aches at night or at rest, or gets worse each session. That can be a stress fracture.'],
  ['How sure is this', 'the numbers are a careful coaching ramp, not from a study. Bone does get stronger with gradual load, but nobody has tested one shin programme against another.'],
];
