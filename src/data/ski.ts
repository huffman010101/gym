/*
 * TEMPORARY section. Owner, 2026-12-26: first "a temporary section… how I can be good at skiing", then "things to practise as an
 * intermediate… more parallel skiing and finding it harder to lean shins in boots… don't really need a plan… general tips to get my
 * form good and then suggested exercises which are optional". So: no plan, no first-day basics, drills optional.
 * Everything lives in this file, pages/Ski.tsx, lib/ski.ts and SKI_VIDEOS in videos.ts. How to remove it is in CLAUDE.md → Skiing.
 * Skill and drill ids match SKI_VIDEOS.
 */
export interface SkiSkill { id: string; name: string; why: string; steps: string[]; feel: string; fault: string; pass: string }
export interface SkiDrill { id: string; name: string; fixes: string; how: string; dose: string; hard?: boolean }

export const SKI_POINTS = [
  'Stand on the outside ski. In every turn you should be able to lift the inside one.',
  'Bend from the ankles first, so your shins stay on the boots. Do not lean from the waist.',
  'Turn with your feet and legs. Chest and hands stay facing down the hill.',
  'Finish every turn. Round turns control your speed, not braking.',
];

export const SKI_FORM: SkiSkill[] = [
  { id: 'stance', name: 'Stacked and ready', why: 'Good position means your weight is over the middle of your feet, so you can press forward or back when you need to.',
    steps: ['Feet hip-width. Not glued together: you need room to tip both legs.', 'Bend ankles, then knees, then hips. Your back and your shins end up at about the same angle.', 'Hips over your feet, not behind them.', 'Hands forward and wide, always in view.'],
    feel: 'Whole foot on the floor of the boot, with light shin contact. Like your fighting stance, ready to move either way.', fault: 'Bending the knees but not the ankles. It looks low, but your hips are behind your feet and your thighs burn.', pass: 'You can do a small hop at any moment without moving your body first.' },
  { id: 'outside', name: 'Balance on the outside ski', why: 'The biggest difference between a decent skier and a very good one. Most parallel problems disappear once this is right.',
    steps: ['As the new turn starts, let your weight move onto the ski that will be on the outside.', 'Let the inside leg shorten and go light.', 'Keep your chest over the outside foot as you come round.', 'Hold it right to the end of the turn, then swap.'],
    feel: 'Pressure along the inside edge of the outside foot, from big toe to heel.', fault: 'Leaning your whole body into the hill. It feels fast, but the weight falls onto the inside ski and the outside one slides away.', pass: 'You can lift the tail of the inside ski at any point in the turn, both ways.' },
  { id: 'parallel', name: 'Truly parallel, no hidden wedge', why: 'Many intermediates still push one ski out for a moment at the start of the turn. It is quick, so film yourself from below to catch it.',
    steps: ['Finish the old turn balanced on the outside ski.', 'Rise a little, up and forward down the hill, so both skis flatten.', 'Tip both skis at the same time. Start with the new inside knee: move it into the turn first.', 'Be patient while the skis point down the hill. Do not push the tails round.'],
    feel: 'Both skis change edge at the same moment, like flicking one switch.', fault: 'Rushing the start. Nerves about pointing downhill make you push the outside ski out, and that is the wedge.', pass: 'On video, your skis are the same angle at the start of ten turns in a row.' },
  { id: 'shape', name: 'Round turns', why: 'Z-shaped turns go fast, brake, fast, brake. Round ones keep one steady speed and look far better.',
    steps: ['Top of the turn: tip the skis and wait.', 'Middle: build the pressure on the outside ski as they come round.', 'End: keep turning until you point across the hill, then let the pressure go smoothly.', 'Going too fast? Finish the turn further round. Do not slam the edges on.'],
    feel: 'A smooth C, with the same speed at the end as at the start.', fault: 'Doing all the work in the last third, with a hard skid at the bottom.', pass: 'Your tracks look like joined-up letter Cs.' },
  { id: 'separation', name: 'Quiet top half', why: 'When your shoulders turn, they drag your weight off the outside ski. Still shoulders let the legs work fast.',
    steps: ['Point your chest and both hands mostly down the hill in short turns, a little less in long ones.', 'Turn your thighs in your hip sockets, under a still body.', 'Keep your shoulders level with the slope.'],
    feel: 'A little twist through your middle at the end of the turn. It unwinds and starts the next one for you.', fault: 'The inside hand drops back, and the shoulder and hip follow it.', pass: 'Film from below: your jacket zip keeps pointing at the camera in short turns.' },
  { id: 'angles', name: 'Hips in, chest out', why: 'This is how good skiers get big edge angles and still hold on hard snow.',
    steps: ['Get your balance on the outside ski first.', 'Let your knees and hips move into the turn.', 'Tip your chest slightly the other way, over the outside ski.', 'More speed allows more angle. Do not force it when slow.'],
    feel: 'A pinch at the side of your waist, above the outside hip.', fault: 'Tipping over like a motorbike with a straight body.', pass: 'The outside ski grips on a firm red without chattering.' },
  { id: 'carve', name: 'Edges from the ankles', why: 'A carve is the ski bending and turning on its edge, with no sideways slide.',
    steps: ['Use a wide, easy blue at a medium speed.', 'Roll your ankles inside the boots, then let the knees follow. Do not twist your feet.', 'Wait. The shape of the ski does the turning.', 'Add hip angle only once the tracks are clean.'],
    feel: 'On rails, with no scraping sound.', fault: 'Twisting the skis to make them turn sooner. That starts a skid.', pass: 'Two thin lines in the snow through a whole turn, both ways.' },
  { id: 'poles', name: 'Rhythm and pole tap', why: 'The tap times the change of edges and keeps your hands and body moving forward.',
    steps: ['As one turn ends, swing the downhill pole forward from the wrist.', 'Touch the snow, change edges and turn around it.', 'Keep that hand moving forward straight after. Do not leave it behind.'],
    feel: 'Tap, tip, turn. Tap, tip, turn.', fault: 'Reaching with the whole arm, which swings your shoulders round.', pass: '20 turns on one steady beat.' },
];

export const SKI_TERRAIN: SkiSkill[] = [
  { id: 'short', name: 'Short turns', why: 'Control on narrow and steeper runs.',
    steps: ['Pick a corridor about as wide as one piste-basher track.', 'Chest down the hill, pole tap every turn.', 'Turn the legs under you, then a firm, short edge at the end.', 'Let that edge bounce you into the next turn.'],
    feel: 'Top half still, bottom half busy.', fault: 'Each turn a bit shorter and faster than the last.', pass: '15 turns in the corridor at one speed.' },
  { id: 'steep', name: 'Steep runs without sitting back', why: 'Fear pulls you back towards the hill, and your shins come off the boots exactly when you need them.',
    steps: ['Pick your first three turns before you go.', 'Reach down the hill with the pole and move your body with it.', 'Close your ankles as the skis point downhill, so you keep up with them.', 'Finish the turn fully before the next.'],
    feel: 'Your chest is further down the hill than feels sensible.', fault: 'Holding on to the old turn and leaning into the slope.', pass: 'Shins still on the boots when your skis point straight down.' },
  { id: 'ice', name: 'Ice', why: 'Good outside-ski balance is most of the answer.',
    steps: ['Get on the outside ski early and build the edge slowly.', 'Keep your chest over that ski.', 'On a really shiny patch, glide over it and turn on the softer snow after.'],
    feel: 'Patient, with soft ankles.', fault: 'Jamming the edges on, which breaks the grip.', pass: 'You cross a patch without your hands flying up.' },
  { id: 'moguls', name: 'Moguls', why: 'They show up any back-seat habit straight away.',
    steps: ['Turn on top of the bump, where the tips and tails are free.', 'Pull your feet back under you as you go over it, so the tips drop and stay on the snow.', 'Slide down the back to control speed.', 'Look two bumps ahead.'],
    feel: 'Legs like suspension, head level.', fault: 'Getting thrown back by the first one and never catching up.', pass: '5 to 8 linked turns, still balanced at the end.' },
  { id: 'powder', name: 'Powder', why: 'Stay on open, marked runs unless you have a guide and avalanche kit.',
    steps: ['Weight closer to even on both skis, but still a bit more on the outside.', 'Keep some speed.', 'Slow, round, bouncy turns, tipping both skis together.'],
    feel: 'One wide platform instead of two skis.', fault: 'Leaning back to keep the tips up. It burns your thighs and kills the steering.', pass: '6 smooth turns in a row.' },
];

/* ── Shins and boots ── */
export const SHIN_POINTS = [
  'Bend the ankle, do not lean. Think "knees over toes, hips still over feet".',
  'Aim for contact all the time and pressure when you need it. You do not have to crush the front of the boot.',
  'If you really try and still cannot, it is often the boot or a stiff ankle, not you. The tests below tell you which.',
];

export const SHIN_TESTS: { q: string; how: string; bad: string }[] = [
  { q: '1. Is it your ankle?', how: 'Barefoot, toes facing a wall. Keep the heel down and touch the wall with your knee. Move your foot back until you only just can, then measure big toe to wall. Do both sides.',
    bad: 'Around 10 cm is about average. Well under that, or one side much shorter, means your ankle runs out before the boot bends. Do the knee-to-wall drill, and ask a boot fitter about a small heel lift, the usual fix.' },
  { q: '2. Does your heel lift?', how: 'Boots buckled as below, standing. Push your knees forward hard.',
    bad: 'If the heel comes up, first do the instep buckle again. If it still lifts, the boot is probably too big, or your ankle is too stiff (test 1).' },
  { q: '3. Can you bend the boot?', how: 'Same position. Push both shins forward slowly in a warm room.',
    bad: 'If the cuff hardly moves indoors, the boot is too stiff for you, and plastic gets stiffer in the cold. Swap a hire boot for a softer one. A fitter can soften your own pair.' },
  { q: '4. Is there a gap?', how: 'Stand up tall. Try to slide a finger between your shin and the tongue.',
    bad: 'You should feel light contact even standing tall. A gap means loose top buckles, a loose strap or a cuff too wide for your leg. Your shin then bangs into it instead of resting on it.' },
  { q: '5. All fine? Then it is habit.', how: 'If the boots pass, you are sitting back without feeling it.',
    bad: 'Use the shin drills and film yourself from the side. Your knees should be over your toes, not above your heels.' },
];

export const BOOT_STEPS = [
  'One thin, tall sock, pulled flat. No leggings or thermals inside the boot.',
  'Stand up, kick your heel back, then push your knees forward a few times. This seats the heel.',
  'Instep buckle first (the one over the bend of your foot). It holds the heel down.',
  'Then the two cuff buckles, snug on the shin, while you are pushing forward.',
  'Strap tight, straight against the liner. It closes the gap at the top.',
  'Toe buckle just closed. It only keeps snow out, and doing it up hard makes your feet numb.',
  'Do it all again after the first run, once the liner has warmed up.',
];

export const SHIN_ONSNOW: [string, string][] = [
  ['Start of the turn', 'The moment that matters most. As the skis tip downhill they speed up, so close your ankles and go with them.'],
  ['Pull your feet back', 'If you feel yourself behind, do not throw your chest forward. Slide both feet back underneath you. It is quicker and keeps your hips in place.'],
  ['Lift your toes', 'Pull your toes up gently inside the boot. It switches on the front of your shin and closes the ankle.'],
  ['Hands', 'If your hands drop to your hips, your weight goes back with them. Keep them ahead of your knees.'],
  ['Slope too hard?', 'If you lose your shins on a red, practise on a blue. Nobody learns this while scared.'],
];

export const SHIN_BANG = 'Sore or bruised shins usually come from a gap, a boot that is too big, or falling back and then hitting the front. Even contact hurts less than banging. Check for bunched socks, tighten the strap and see a boot fitter. Rest it if it is bruised. One sharp, sore spot on the bone, or pain at night, needs a doctor.';

/* ── Optional drills ── */
export const DRILL_POINTS = [
  'All optional. Pick one that matches what feels wrong today.',
  'Do it for two runs on an easy blue, then ski one normal run and see if it stuck.',
  'Check uphill before you start, and keep to the side. You will be slower than everyone else.',
];

export const SKI_DRILLS: { id: string; name: string; drills: SkiDrill[] }[] = [
  { id: 'shins', name: 'Shins forward', drills: [
    { id: 'press', name: 'Press and release', fixes: 'Not feeling the boots', how: 'Ski slowly across the hill. Bend your ankles until the shins press the boot, hold for 2 seconds, then ease back to light contact. Your hips should not move backwards.', dose: '5 presses each way across' },
    { id: 'tailhops', name: 'Tail hops', fixes: 'Sitting back', how: 'Going gently across the hill, hop just the tails off the snow and leave the tips down. If you are in the back seat, you cannot do it.', dose: '5 hops each way, then 1 before each turn' },
    { id: 'steps', name: 'Thousand steps', fixes: 'Being stuck on your heels', how: 'Take small, quick steps from ski to ski the whole way round the turn, moving the tips the way you want to go. Keep your weight over your feet.', dose: '6 to 8 turns' },
  ] },
  { id: 'outside', name: 'Outside ski', drills: [
    { id: 'stork', name: 'Stork turns', fixes: 'Weight on the wrong ski', how: 'Lift the tail of the inside ski and keep its tip on the snow, all the way through the turn. The tip staying down also keeps you forward.', dose: '10 turns' },
    { id: 'touch', name: 'Touch the outside boot', fixes: 'Leaning into the hill', how: 'In every turn, reach down the outside leg towards the top of that boot. Your chest moves over the right ski by itself.', dose: '10 turns' },
    { id: 'javelin', name: 'Javelin turns', fixes: 'Shaky balance on the outside ski', how: 'Lift the inside ski and point it across the front of the outside one while you turn. Only once stork turns are easy.', dose: '6 turns, slow, on a quiet slope', hard: true },
  ] },
  { id: 'parallel', name: 'Cleaner parallel', drills: [
    { id: 'inside', name: 'Lead with the inside knee', fixes: 'The hidden wedge', how: 'Start each turn by tipping the new inside knee into the turn before you do anything else. The outside ski follows and stays matched.', dose: '10 turns' },
    { id: 'garlands', name: 'Garlands', fixes: 'Rushing the start of the turn', how: 'Go across the hill. Flatten both skis so they drift downhill, then tip them back uphill before the full turn. Repeat it all the way across.', dose: '4 waves each way' },
    { id: 'hockey', name: 'Hockey stops', fixes: 'Skis not turning together', how: 'Glide straight, rise a little, turn both feet across the hill at once and edge. Chest stays facing down. Do more on your bad side.', dose: '4 good side, 8 bad side' },
    { id: 'pivot', name: 'Pivot slips', fixes: 'Shoulders turning with the skis', how: 'Side-slip straight down the hill. Without changing direction, turn the skis to face the other way, still sliding. The top half never moves.', dose: '8 in a narrow line', hard: true },
  ] },
  { id: 'edges', name: 'Edges and carving', drills: [
    { id: 'rails', name: 'Railway tracks', fixes: 'Skidding every turn', how: 'On a very gentle slope, roll both ankles one way, then the other, and nothing else. Feet hip-width. Look back for two thin lines.', dose: '2 runs' },
    { id: 'poledrag', name: 'Drag both poles', fixes: 'Dropping the inside shoulder', how: 'Let both pole tips drag on the snow beside you through the whole turn. If the outside one lifts off, you are leaning in.', dose: '10 turns' },
    { id: 'outrigger', name: 'Outrigger', fixes: 'Not enough edge angle', how: 'Bend the outside leg less and the inside leg a lot, and let the inside hip drop towards the snow while your chest stays over the outside ski.', dose: '6 turns on a wide blue', hard: true },
    { id: 'hopturns', name: 'Hop turns', fixes: 'Slow, weak short turns', how: 'Start standing on the flat. Hop, turn the skis in the air and land softly on both edges with your shins on the boots. Then take it to a slope.', dose: '3 sets of 6', hard: true },
  ] },
  { id: 'home', name: 'At home', drills: [
    { id: 'kneewall', name: 'Knee to wall', fixes: 'Ankles that will not bend', how: 'Foot a few centimetres from the wall, heel down. Push the knee over your middle toes to touch the wall, pause and come back. No bouncing, and stop if it pinches at the front of the ankle.', dose: '2 × 15 each side, most days' },
    { id: 'bootflex', name: 'Boot flexes', fixes: 'Not knowing what right feels like', how: 'Wear your ski boots indoors, on carpet. Close the ankles, feel the shins load, keep your heels down and hips over your feet. Then do it with your eyes shut.', dose: '2 × 15 slow' },
    { id: 'boxsquat', name: 'Single-leg squat to a box', fixes: 'A weak outside leg', how: 'Stand on one leg, sit back to a bench with control, stand up. Knee in line with your toes.', dose: '3 × 6 each side. Skip it near Legs day' },
    { id: 'bound', name: 'Sideways bound and stick', fixes: 'Wobbling on one leg', how: 'Jump sideways off one leg, land on the other and freeze for 2 seconds. Leave it out if an ankle is sore.', dose: '3 × 5 each side' },
    { id: 'wallsit', name: 'Wall sit', fixes: 'Burning thighs', how: 'Back flat on a wall, thighs near level, knees over ankles.', dose: '3 × 45 to 60 seconds' },
  ] },
];

export const SKI_FIXES: [string, string][] = [
  ['My thighs are on fire', 'You are sitting back, so your thighs hold you up all day. Bend the ankles, slide your feet back under you. Try: tail hops.'],
  ['I cannot feel my shins on the boots', 'Do the five tests in Shins & boots first. Then try: press and release.'],
  ['One ski still wedges out', 'You are pushing the start of the turn. Rise, tip the inside knee, wait. Try: lead with the inside knee.'],
  ['The outside ski slides away', 'You are leaning into the hill. Bring your chest over that ski. Try: touch the outside boot.'],
  ['One side is much worse', 'Normal, everyone has one. Do the drill twice on that side for every once on the good one.'],
  ['My inside ski gets in the way', 'There is too much weight on it. Try: stork turns.'],
  ['I speed up down the run', 'You start the next turn too early. Finish across the hill, then go.'],
  ['My skis chatter on hard snow', 'Too much edge, too late. Start the edge earlier and softer, and bend your ankles so your legs can absorb.'],
  ['It falls apart on reds', 'The slope is ahead of the skill. Get it right on a blue ten times first, then take it back up.'],
  ['My feet go numb', 'Undo the toe buckle, keep the instep one firm, and open everything on the lift. If it goes on, change the boots.'],
];

export const SKI_SAFETY: [string, string][] = [
  ['People below you have priority', 'You come from behind, so you go round them with room.'],
  ['Look uphill before you set off', 'Every time you start, join or cross a run.'],
  ['Tell the hire shop your real weight, height and level', 'They set how easily the ski comes off in a fall. Tell them if you have moved up a level.'],
  ['Stop when your legs go', 'Form goes first, then knees. Finish on a good run.'],
];

/** Checked 2026-12-26. */
export const SKI_LINKS: { to: string; label: string; why: string }[] = [
  { to: 'https://www.gov.uk/guidance/winter-sports-stay-safe-on-the-slopes', label: 'GOV.UK: insurance and safety on the slopes', why: 'A GHIC does not pay for mountain rescue or getting you home. You need travel insurance with winter sports on it.' },
  { to: 'https://assets.fis-ski.com/image/upload/fis-prod/assets/10_FIS_Rules.pdf', label: 'The 10 FIS rules of the slope', why: 'The code used to decide who was at fault in a collision.' },
  { to: 'https://www.euronews.com/2025/11/25/ski-helmets-are-now-mandatory-in-italy-why-the-law-changed-and-how-it-affects-visitors', label: 'Italy: helmets and liability insurance', why: 'Both are compulsory there, with fines. Check the rules for your country before you go.' },
];
