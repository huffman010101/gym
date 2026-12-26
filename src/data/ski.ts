/*
 * TEMPORARY section (owner, 2026-12-26: "make a temporary section which I can go over regarding skiing technique…
 * how I can be good at skiing"). Everything lives in this file, pages/Ski.tsx and SKI_VIDEOS in videos.ts.
 * How to remove it is in CLAUDE.md → Skiing. Skill ids match SKI_VIDEOS.
 */
export interface SkiSkill { id: string; name: string; why: string; steps: string[]; feel: string; drill: string; fault: string; pass: string }
export interface SkiLevel { id: string; name: string; where: string; skills: SkiSkill[] }

export const SKI_LEVELS: SkiLevel[] = [
  { id: 'first', name: 'First day', where: 'Nursery slope and the magic carpet', skills: [
    { id: 'boots', name: 'Boots on properly', why: 'Loose boots are the hidden reason people cannot turn. The boot is your steering wheel.',
      steps: ['One thin ski sock, pulled flat. Nothing else inside the boot, not even your leggings.', 'Kick your heel back into the boot, then flex your knee forward.', 'Do the ankle buckles first, then the toes lightly, then the top. Strap last.', 'Stand up and flex: toes brush the front when straight and pull back when you bend.'],
      feel: 'Heel locked down, toes able to wiggle.', drill: 'Walk 5 minutes in the hire shop. A pressure point there is agony by lunch, so swap them.', fault: 'Taking a size too big because it feels comfy.', pass: 'You flex forward and your heel does not lift.' },
    { id: 'stance', name: 'The stance', why: 'Leaning back is the number one mistake. The front of the ski steers, and it only works with weight on it.',
      steps: ['Feet hip-width, skis parallel.', 'Bend ankles, knees and hips together, a little of each.', 'Shins touch the front of the boots.', 'Hands forward and wide, where you can see both.'],
      feel: 'Weight in the middle of your feet, light shin pressure on the boot. A ready position, like your fighting stance.', drill: 'Glide straight on the flat and lift one heel, then the other. If you cannot, you are too far back.', fault: 'Bending only the knees, which sits your hips behind your feet.', pass: 'You can hop both tails off the snow while gliding slowly.' },
    { id: 'stop', name: 'Snowplough and stop', why: 'Your brake. Nothing else happens until this is automatic.',
      steps: ['Start straight, on a very gentle slope with a flat run-out.', 'Tips close, a fist apart. Push both heels out into a pizza slice.', 'Roll both knees slightly in so the inside edges bite.', 'Wider slice and more edge slows you down. Keep it on until you stop.'],
      feel: 'Pressing outwards through both heels evenly.', drill: 'Glide 3 seconds, stop, 10 times. Then stop on a line you picked.', fault: 'Leaning back to brake. It takes the weight off the edges and you speed up.', pass: 'You stop where you chose to, 5 times in a row.' },
    { id: 'turn', name: 'Snowplough turns', why: 'Turning across the hill is how you control speed, not braking.',
      steps: ['Glide in a small snowplough.', 'To go left, press on the RIGHT ski. To go right, press on the left.', 'Look where you want to go, not at your tips.', 'Hold the pressure until you point across the slope, then switch.'],
      feel: 'The big toe side of the outside foot doing the work.', drill: 'Touch your outside knee through each turn. It puts your weight in the right place.', fault: 'Twisting your shoulders round to make the skis turn.', pass: '10 linked turns at the same speed from top to bottom.' },
    { id: 'fall', name: 'Falling and getting up', why: 'You will fall. Doing it well protects your knees.',
      steps: ['Going down: sit to the side, uphill, arms forward. Do not fight it by straightening your legs.', 'Stay down until you have stopped sliding.', 'Turn so both skis are below you and across the slope.', 'Shuffle your feet under your hips and push up off the uphill hand.'],
      feel: 'Skis across the hill, edges dug in, before you try to stand.', drill: 'Practise it twice on purpose on the nursery slope, both sides.', fault: 'Trying to stand up while still moving. That is a classic knee injury.', pass: 'You are up in under 20 seconds without taking a ski off.' },
    { id: 'lift', name: 'Chairlifts and drag lifts', why: 'Most first-week falls happen here, and everyone is watching.',
      steps: ['Poles in one hand, loops off your wrists, bag straps tucked in.', 'Shuffle to the line, look over your shoulder, sit when it touches your legs.', 'Bar down. Tips up as you arrive.', 'Stand when the ramp says so, glide straight ahead and clear the way.', 'Drag lift: stay standing and let it pull you. Never sit on it.'],
      feel: 'Skis straight and hip-width all the way through.', drill: 'Tell the lift attendant it is your first go. They will slow it down.', fault: 'Stopping right at the top, in everyone\'s way.', pass: 'On and off without the lift stopping.' },
  ] },
  { id: 'parallel', name: 'Parallel', where: 'Green and easy blue runs', skills: [
    { id: 'slip', name: 'Side slip', why: 'Teaches you your edges, and gets you down anything too steep.',
      steps: ['Stand across the slope, skis together, looking downhill.', 'Roll your knees slightly downhill so the skis flatten and slide.', 'Roll them back uphill to grip and stop.'],
      feel: 'Tiny movements at the ankle control the whole thing.', drill: 'Slide 2 metres, stop, 2 metres, stop. Both sides.', fault: 'Leaning into the hill, so the skis slide away.', pass: 'You can stop the slide exactly when you want.' },
    { id: 'parallel', name: 'Snowplough to parallel', why: 'The big step. It comes from balance on the outside ski, not from forcing your feet together.',
      steps: ['Start each turn in a small snowplough.', 'Press hard on the outside ski as you come round.', 'As that ski takes over, let the inside ski slide in beside it.', 'Match them a bit earlier each run, until there is no snowplough left.', 'A little more speed makes it easier. Use a wide, gentle blue.'],
      feel: 'You could lift the inside ski off the snow at any point in the turn.', drill: 'Lift the tail of the inside ski for a second in every turn.', fault: 'Weight on the inside ski. It is why you get stuck in a snowplough.', pass: '10 turns on a blue with both skis matched before the end of each one.' },
    { id: 'hockey', name: 'Hockey stop', why: 'The fast stop. It makes you safe at speed.',
      steps: ['Glide straight at a slow jog.', 'Rise up slightly to take weight off the skis.', 'Turn both feet across the hill together, upper body still facing down.', 'Sink and edge hard, more on the lower ski.'],
      feel: 'Legs turn under a quiet upper body.', drill: 'Learn your better side first, then do 2 on the bad side for every 1 on the good one.', fault: 'Swinging your shoulders round, so you spin uphill.', pass: 'A clean stop both ways within about 3 metres.' },
    { id: 'poles', name: 'Pole plant', why: 'It gives you rhythm and keeps your weight forward.',
      steps: ['Hands forward and in view.', 'As you finish a turn, swing the downhill pole forward from the wrist.', 'Tap it, then turn around it.'],
      feel: 'Tap, turn. Tap, turn.', drill: 'Say "tap" out loud on every turn for one whole run.', fault: 'Reaching with the whole arm, which twists you.', pass: 'A steady beat for 20 turns.' },
  ] },
  { id: 'better', name: 'Getting good', where: 'Blues at speed, then reds', skills: [
    { id: 'carve', name: 'Carving', why: 'Riding the edge instead of skidding. This is what good skiing looks like.',
      steps: ['Wide, easy blue. Moderate speed.', 'Roll your ankles, then knees, into the turn. Do not twist your feet.', 'Keep your chest over the outside ski as the legs tip.', 'Stay patient and let the shape of the ski bring you round.'],
      feel: 'Being on rails, with pressure building under the outside foot.', drill: 'Look back at your tracks. Two thin lines is a carve. A smear is a skid.', fault: 'Tipping your whole body into the hill instead of the legs.', pass: 'Two clean lines through a full turn, both ways.' },
    { id: 'short', name: 'Short turns', why: 'Control on narrow or steeper runs.',
      steps: ['Pick a corridor two piste-bashers wide.', 'Chest and hands point down the hill the whole way.', 'Legs turn quickly underneath you, pole tap every time.', 'Finish each turn across the hill before starting the next.'],
      feel: 'Top half still, bottom half busy.', drill: 'Hold your poles level in front like a tray and keep it facing the valley.', fault: 'Rushing, so each turn is a bit faster than the last.', pass: '15 turns in the corridor without speeding up.' },
    { id: 'steep', name: 'Steeper runs', why: 'It is the same turn, plus the nerve to stay forward.',
      steps: ['Stop at the top and pick your first three turns.', 'Reach down the hill with the pole and move your body with it.', 'Commit to the outside ski early.', 'Finish the turn fully across the slope to kill the speed.'],
      feel: 'Leaning away from the hill, which feels wrong and works.', drill: 'Side-slip the first few metres to test the snow, then do one turn at a time.', fault: 'Sitting back towards the hill when it gets scary. The skis then run away.', pass: 'The same speed at the bottom as after turn two.' },
    { id: 'ice', name: 'Ice', why: 'Every morning and every busy piste has some.',
      steps: ['Do as little as possible on the ice itself: glide over it, balanced.', 'Brake and turn on the softer snow at the sides, or just after.', 'If you must turn, press the outside edge on gradually.'],
      feel: 'Soft ankles, patient.', drill: 'Side-slip across an icy patch to learn that sliding is fine.', fault: 'Panicking and jamming the edges on, which makes them let go.', pass: 'You cross a patch without your arms flying up.' },
    { id: 'moguls', name: 'Moguls (bumps)', why: 'Optional, and hard on the legs. Learn short turns first.',
      steps: ['Turn on top of the bump, where your tips and tails are free.', 'Slide down the back of it to control speed.', 'Knees come up as you meet the next one.', 'Look two bumps ahead.'],
      feel: 'Legs like suspension, head level.', drill: 'One bump, turn, stop. Then two. Then three.', fault: 'Sitting back after the first one.', pass: '5 linked turns.' },
    { id: 'powder', name: 'Powder', why: 'Only inside marked, open runs unless you are with a guide and have avalanche kit.',
      steps: ['Weight even on both skis, feet closer together.', 'Keep some speed and point down the hill more than feels natural.', 'Slow, round, bouncy turns.'],
      feel: 'One wide platform instead of two skis.', drill: 'Use the fresh snow at the edge of a groomed run first.', fault: 'Leaning back. It burns your thighs and kills the steering.', pass: '6 smooth turns in a row.' },
  ] },
];

export const SKI_WEEK: [string, string][] = [
  ['Day 1', 'Lesson in the morning. Stance, snowplough, stop, turns. Afternoon: repeat the same slope until it is boring.'],
  ['Day 2', 'Linked snowplough turns, first chairlift, first green run. Practise getting up.'],
  ['Day 3', 'Side slip, then start matching the skis on an easy green or blue. This is the tired day, so stop early.'],
  ['Day 4', 'Parallel on wide blues. Lift the inside ski in every turn.'],
  ['Day 5', 'Hockey stop and pole plant. Film two runs and compare them with the videos.'],
  ['Day 6', 'One long blue, top to bottom, no stops. If that is easy, a wide red with a side slip as your way out.'],
];

export const SKI_RULES = [
  'Book lessons for at least the first three mornings. Nothing else speeds you up as much, because you cannot feel yourself leaning back.',
  'Learn on a slope that is too easy. Fear puts you in the back seat, and every bad habit comes from there.',
  'One thing per run. Pick it on the lift, think of nothing else on the way down.',
  'Stop when your legs go. Most people get hurt tired, late in the day.',
];

export const SKI_FIXES: [string, string][] = [
  ['My thighs are on fire', 'You are sitting back. Stand taller, shins on the boots, hands forward.'],
  ['I keep getting faster', 'You are not finishing the turns. Keep turning until you point across the hill, even slightly up it.'],
  ['One ski will not come parallel', 'Your weight is on it. Press the other one, the outside ski, and lift the stuck one.'],
  ['My tips cross', 'Weight too far back or uneven. Shins forward, push both heels out equally.'],
  ['I can only turn one way', 'Normal. Do three on the bad side for each good one, on an easy slope.'],
  ['The skis slide out from under me', 'You are leaning into the hill. Bring your chest over the downhill ski.'],
  ['I freeze at the top of a steep bit', 'Side-slip the first part. Then one turn, stop, one turn, stop.'],
  ['My feet hurt or go numb', 'Loosen the toe buckles, keep the ankle ones firm, and check for one thin sock. Undo everything on the lift. If it continues, swap the boots.'],
  ['My arms swing everywhere', 'Imagine carrying a tray. If you cannot see both hands, they are too far back.'],
];

export const SKI_KIT: [string, string][] = [
  ['Tell the hire shop the truth', 'Your real weight, height and level. They set how easily the ski releases in a fall from those, so rounding down or bragging can cost you a knee.'],
  ['Ski length', 'For a beginner, somewhere between chin and nose. Shorter turns easily, longer is steadier. You are tall and strong, so expect the longer end, and let the shop decide.'],
  ['Helmet', 'Always. Hire one if you do not own one. In Italy it is compulsory for every age.'],
  ['Layers', 'Thin wicking base, light mid layer, waterproof shell. You will be warmer than you think, so no cotton and no big jumper.'],
  ['Hands and eyes', 'Waterproof gloves, goggles, and a neck tube. Sunscreen and lip balm too: snow reflects the sun.'],
  ['Socks', 'Two pairs of thin, tall ski socks. Never two at once.'],
];

export const SKI_FIT: [string, string][] = [
  ['What you already have', 'Trap bar, split squats, leg extensions and Nordics cover most of it. Do not add another leg day.'],
  ['Add this, 3 times a week', 'Wall sit 3 × 45-60s, and lateral bounds 3 × 6 each side with a 2-second stick. About 6 minutes. Skip them on Legs day.'],
  ['Your ankle', 'Keep the ankle routine going. The boot holds the joint well, but walking around in ski boots and on ice is where it can roll.'],
  ['Last Legs day', 'At least 3 full days before the first ski day, and nothing new that week. Sore quads ski badly.'],
  ['Each morning there', '3 minutes: leg swings, 15 squats, 10 lunges, then one very easy first run.'],
  ['Food and water', 'Snacks in your pocket and a proper lunch. Skiing all day burns a lot, and altitude dries you out. Save the drinking for after the last run.'],
];

export const SKI_SAFETY: [string, string][] = [
  ['People below you have priority', 'You come from behind, so you go round them, with room. This is the rule that matters most.'],
  ['Ski within what you can see', 'You must always be able to stop. Slow down at junctions and where it is crowded.'],
  ['Look uphill before you set off', 'Every time you start, join a run or cross one.'],
  ['Stop at the side', 'Never in the middle, on a narrow bit or just below a ridge where nobody can see you.'],
  ['If someone is hurt', 'Cross two skis in the snow above them, send for help and stay. Swap details after any collision.'],
  ['Colours', 'In most of Europe blue is easy, red is medium, black is hard. France and a few others have green below blue.'],
  ['Stay on the marked runs', 'Off the side is not patrolled and can avalanche, even next to a piste.'],
];

/** Checked 2026-12-26. */
export const SKI_LINKS: { to: string; label: string; why: string }[] = [
  { to: 'https://www.gov.uk/guidance/winter-sports-stay-safe-on-the-slopes', label: 'GOV.UK: insurance and safety on the slopes', why: 'A GHIC does not pay for mountain rescue or getting you home. You need travel insurance with winter sports on it.' },
  { to: 'https://assets.fis-ski.com/image/upload/fis-prod/assets/10_FIS_Rules.pdf', label: 'The 10 FIS rules of the slope', why: 'The code used to decide who was at fault in a collision.' },
  { to: 'https://www.euronews.com/2025/11/25/ski-helmets-are-now-mandatory-in-italy-why-the-law-changed-and-how-it-affects-visitors', label: 'Italy: helmets and liability insurance', why: 'Both are compulsory there, with fines. Check the rules for your country before you go.' },
];
