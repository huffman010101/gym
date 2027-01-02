import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronRight } from 'lucide-react';

interface Entry { label: string; section: string; path: string; keywords: string }

/** Every strike opens straight in 3D. Names and ids as in data/strikes.ts, kept here so the home screen stays light. */
const STRIKE_INDEX: Entry[] = ([
  ['jab', 'Jab', '1 straight lead'],
  ['cross', 'Left cross', '2 straight rear'],
  ['rhook', 'Right hook', '3 lead hook'],
  ['lhook', 'Left hook', '4 rear hook'],
  ['rupper', 'Right uppercut', '5 lead uppercut'],
  ['lupper', 'Left uppercut', '6 rear uppercut'],
  ['straightbody', 'Straight to the body', ''],
  ['body', 'Left hook to the liver', 'liver shot body hook'],
  ['shovel', 'Shovel hook', ''],
  ['overhand', 'Overhand left', ''],
  ['checkhook', 'Check hook', ''],
  ['backfist', 'Spinning backfist', ''],
  ['superman', 'Superman punch', ''],
  ['lkick', 'Left body kick', 'roundhouse round kick middle kick'],
  ['lowkick', 'Left low kick', 'low kick inside leg kick'],
  ['leadlow', 'Right low kick', 'low kick outside leg kick'],
  ['calf', 'Calf kick', 'calf kick low'],
  ['highkick', 'Left head kick', 'head kick high'],
  ['switch', 'Switch kick', ''],
  ['teep', 'Teep', 'push kick front kick'],
  ['sidekick', 'Side kick', ''],
  ['spinback', 'Spinning back kick', ''],
  ['question', 'Question mark kick', ''],
  ['axe', 'Axe kick', ''],
  ['knee', 'Left knee', 'clinch knee'],
  ['flyknee', 'Flying knee', ''],
  ['elbow', 'Left elbow', ''],
  ['upelbow', 'Uppercut elbow', ''],
  ['slip', 'Slip', 'head movement defence'],
  ['roll', 'Roll', 'duck under bob weave defence'],
  ['parry', 'Parry', 'catch jab defence'],
  ['pullback', 'Pull back', 'lean back defence'],
  ['cover', 'Block a hook', 'block guard hook defence'],
  ['check', 'Check a low kick', 'shin block low kick defence'],
  ['catch', 'Catch a body kick', 'catch kick defence sweep'],
] as const).map(([id, name, more]) => ({ label: `${name} — how to do it, in 3D`, section: 'Combat', path: `/combat?tab=manual&s=${id}`, keywords: `${name} ${more} how to throw technique strike 3d` }));

const INDEX: Entry[] = [
  { label: 'Recomp meal plan — 3,100 kcal, recipes, shopping list', section: 'Gym', path: '/programs?tab=meals', keywords: 'meal plan recomp recomposition lose fat gain muscle 3100 lean bulk bulking 3400 calories recipes breakfast lunch dinner snacks shakes shopping list greek yoghurt bowl overnight oats chicken rice tuna pasta turkey chilli bolognese salmon stir fry spoons tablespoons measures' },
  { label: 'Combat — this session\'s focus (kickboxing)', section: 'Combat', path: '/combat?tab=focus', keywords: 'kickboxing class session focus work on today one thing training focus hands home check kicks jab cross hook roundhouse teep feints angles counter pace progression log' },
  { label: 'Know More — daily general knowledge', section: 'Knowledge', path: '/knowledge', keywords: 'general knowledge learn daily world affairs history tech business deals science economics facts interesting smart trivia geopolitics' },
  { label: 'J.A.R.V.I.S. Face Scan — every metric + daily plan', section: 'Aura', path: '/looksmax?tab=scan', keywords: 'ai face scan analysis dossier jarvis every metric daily plan routine haircut beard skin dermatologist patrick bateman follow up ask question spots tretinoin tret' },
  { label: 'Diet — meal plan, recipes, AI chef', section: 'Aura', path: '/looksmax?tab=diet', keywords: 'diet meal plan meals recipes cook cooking chef gordon ramsay gain weight bulk calories protein breakfast lunch dinner shake whole food skin foods fruit veg vegetables seasoning' },
  { label: 'Your day of food — portions, swaps, rotation', section: 'Aura', path: '/looksmax?tab=diet', keywords: 'day of food what to eat today meal timing breakfast lunch pre training before bed portion sizes portions grams how much rice chicken swap swaps rotate rotation equivalent exchange plate builder fit to target scale recipe' },
  { label: 'Meal prep plans', section: 'Aura', path: '/looksmax?tab=diet', keywords: 'meal prep batch cook sunday prep shopping list tubs freeze fridge food safety rice chicken bolognese curry egg muffins meatballs week of food' },
  { label: 'Neck training for looks', section: 'Aura', path: '/looksmax?tab=look', keywords: 'neck training thick neck neck curls extensions harness traps bigger neck jaw frame neck size circumference' },
  { label: 'Hyoid and the under-chin angle', section: 'Aura', path: '/looksmax?tab=look', keywords: 'hyoid low hyoid high hyoid under chin double chin cervicomental angle neck jaw angle tongue posture mewing submental fat side profile' },
  { label: 'Colouring — skin tone and contrast', section: 'Aura', path: '/looksmax?tab=look', keywords: 'colouring coloring skin tone colour complexion tan self tan carotenoids glow redness facial contrast brows undertone colours that suit me hair colour dye' },
  { label: 'Your cut & beard — exact lengths for your face', section: 'Aura', path: '/looksmax?tab=hair', keywords: 'cut my own hair at home scissors trim fringe diy haircut philips oneblade beard fade sideburns fade comb setting 1mm 3mm 5mm best haircut for me hairstyle face shape fade or no fade taper low mid high skin fade guard number clipper grade beard length mm stubble length cheeks jaw chin moustache neckline cheek line what to tell the barber barber script facial hair style' },
  { label: 'Haircut — choosing the right cut', section: 'Aura', path: '/looksmax?tab=look', keywords: 'haircut hair cut barber what to ask face shape taper fade crop french crop side part fringe curly wavy thick fine hairstyle' },
  { label: 'Looks ★ Blueprint — maximise face, looks, hair', section: 'Aura', path: '/looksmax?tab=plan', keywords: 'looksmax blueprint maximise face looks hair ranked priorities tier list schedule routine medical tretinoin finasteride minoxidil whitening laser fillers what to ignore glow up' },
  { label: 'Hair — thicker, products, hair loss, beard growth', section: 'Aura', path: '/looksmax?tab=look', keywords: 'hair thicker volume blow dry sea salt matte clay products fine thick wavy curly hair loss thinning receding hairline crown minoxidil finasteride ketoconazole microneedling derma roller transplant beard growth patchy beard iron vitamin d shedding' },
  { label: 'Fascia & facial massage', section: 'Aura', path: '/looksmax?tab=look', keywords: 'fascia facial massage gua sha lymphatic drainage lymph de-puff puffy face ice roller cheekbones jaw tension' },
  { label: 'Facial symmetry', section: 'Aura', path: '/looksmax?tab=look', keywords: 'symmetry asymmetry asymmetric uneven face one side jaw masseter chewing one side sleeping side smile brow even' },
  { label: 'Daily posture + mobility routine (15 min, 5-min version)',section: 'Gym', path: '/programs?tab=posture', keywords: 'posture short routine forward head posture fhp rounded shoulders hunch hands behind back cannot touch hands back scratch test shoulder mobility tight shoulders chin tucks doorway stretch towel stretch sleeper stretch' },
  { label: 'Brain Gym — reaction, memory, focus', section: 'Uni', path: '/uni?tab=brain', keywords: 'iq increaser brain training reaction time reflexes memory digit span working memory sequence memory stroop focus attention games test smarter cognitive' },
  { label: 'Daily affirmation and mindset switches', section: 'Mind', path: '/mind?tab=notes', keywords: 'affirmation say out loud daily affirmation mindset switch do i like them playful positivity outcome will this matter in a week dream girl abundance selective attention gift to the world hold my value walk no music reset' },
  { label: '90 Hard — your version', section: 'Mind', path: '/mind?tab=him', keywords: '90 hard 75 hard challenge 90 days daily rules non negotiables restart discipline gym looks mind uni progress photo water reading' },
  { label: 'Upgrade my meal — add fruit and veg', section: 'Aura', path: '/looksmax?tab=diet', keywords: 'fruit veg vegetables add veg to my meal upgrade meal beef and rice 5 a day five a day fibre health benefits why fruit and veg my meals portions what counts colours' },
  { label: 'Meal prep recipes and Sainsbury\'s pack sizes', section: 'Aura', path: '/looksmax?tab=diet', keywords: 'meal prep recipes sainsburys sainsbury pack size shopping batch cook easy niche korean beef shawarma butter chicken katsu jerk chilli jambalaya gyros chipotle orzo dan dan paneer overnight oats burritos protein balls' },
  { label: 'Combat: Striking — power, defence, footwork', section: 'Combat', path: '/combat?tab=striking', keywords: 'striking punching power punch harder kinetic chain jab piston cross whip hook hammer stance boxing on ice footwork three line drill pie drill defence blocking kicks parry slip muay thai teep roundhouse calf kick elbows knees clinch skipping rope boxer skip home workout heavy bag self defence street fight petch' },
  { label: 'Combat: hip rotation, footwork, drills, 1-to-1 + group', section: 'Combat', path: '/combat?tab=striking', keywords: 'rotate hips hip rotation how to turn hips power punch harder kick harder pivot heel footwork movement step drag angles in and out power drills speed drills one to one 1-to-1 private lesson group class coach how to improve faster kickboxing days' },
  { label: 'Combat: every punch and kick — power, speed, technique', section: 'Combat', path: '/combat?tab=manual', keywords: 'how to punch harder kick harder faster jab cross hook uppercut body hook liver overhand roundhouse body kick low kick calf kick head kick switch kick teep push kick knee clinch guard hands up dropping hands wrist hurts hooks wrist pain wraps gloves lift knee first chamber kickboxing muay thai technique speed power research' },
  { label: 'Combat: power and plyometrics for fighters', section: 'Combat', path: '/combat?tab=gym', keywords: 'punching power exercises kicking power med ball landmine plyo push ups plyometrics broad jumps box jumps depth jumps 12 week plyo system fighter explosive' },
  { label: 'Padel: smash, x3, volley and tactics', section: 'Padel', path: '/padel?tab=technique', keywords: 'padel smash x3 x4 por tres bandeja continental grip racket choice volley backhand ale galan three ball rule serve deep lob mistakes' },
  { label: 'Football: defending', section: 'Football', path: '/football?tab=position', keywords: 'defending defender 1v1 tackling interceptions clearances goal side offside trap tactical foul watch hips dias van dijk maldini' },
  { label: 'Make people like you · introductions · voice drills', section: 'Mind', path: '/mind?tab=social', keywords: 'make people like you silent signals micro behaviours introduction greeting name context vulnerability compliments voice drills humming pencil filler words boundaries leadership summary card out tonight conversation toolkit awkward silence' },
  { label: 'Rejection: the anxiety spike and 14-day ladder', section: 'Mind', path: '/mind?tab=confidence', keywords: 'pre rejection rehearsal prediction not reality one opener spotlight effect regret 14 day exposure ladder scripts clean exit self image confidence built not faked' },
  { label: 'Emotional control and grounded masculinity', section: 'Mind', path: '/mind?tab=discipline', keywords: 'emotional control ten rules pause before reacting silence is strength move in silence criticism resilience masculine energy grounded 12 signs' },
  { label: 'Life maxing — the five steps', section: 'Mind', path: '/mind?tab=him', keywords: 'life maxing high value man steps why physical discipline money risk mental health needy outcomes ownership give value' },
  { label: 'Game Plan: attraction, texting, dates, friend zone', section: 'Mind', path: '/mind?tab=secret', keywords: 'attraction blueprint texting instagram dm voice note dates evaluation frame congruence friend zone 8 mistakes touch escalation sexual tension mysterious high status girls relationship dark needle cold man negs' },
  { label: 'Books: Courage to Be Disliked, Let Them, 12 Rules', section: 'Uni', path: '/uni?tab=books', keywords: 'courage to be disliked adler separate tasks let them mel robbins 12 rules for life jordan peterson books' },
  { label: 'Rejection therapy — kill the fear', section: 'Mind', path: '/mind?tab=confidence', keywords: 'rejection therapy fear of rejection scared rejected get a no exposure comfort zone challenge 30 days ladder approach anxiety do not care' },
  { label: 'Girls are just people — match the energy', section: 'Mind', path: '/mind?tab=social', keywords: 'treat girls normal pedestal nervous around girls match her energy mirror invest texting same energy chasing double text' },
  { label: 'Actually changing — not going back to old ways', section: 'Mind', path: '/mind?tab=him', keywords: 'change myself actually change behaviour change habits break bad habit relapse going back old ways acknowledging not changing stop completely willpower urges cravings never miss twice identity accountability stuck same mistakes' },
  { label: 'My Notes — my own rules, daily three', section: 'Mind', path: '/mind?tab=notes', keywords: 'my notes own notes affirmations voice deep voice downtalk belief self image aura approach club dance signs she likes you cologne teeth breath brown eyes profile picture psychology mirror body language favour ben franklin flaws overshare silence two options plant seed my rules daily reminder today voice speak slow eye contact names tease pedestal approval before going out kiss texting add note' },
  { label: '★ Start Here — the dream guy plan', section: 'Mind', path: '/mind?tab=him', keywords: 'start here becoming him dream guy become the man ideal self pillars eight rules 90 day plan career uni goals quick fixes in the moment overview summary' },
  { label: 'Going out for fun, your mate, being known at uni', section: 'Mind', path: '/mind?tab=social', keywords: 'going out have fun nights out approval seeking needy unbothered mate pulls why my mate gets girls status social status known at uni popular respected awe host connect people' },
  { label: 'Foods that make you look better', section: 'Aura', path: '/looksmax?tab=diet', keywords: 'foods fruit veg vegetables glow skin carrots salmon berries zinc iron omega 3 looks foods' },
  { label: 'Looks: Skin & Acne Protocol', section: 'Aura', path: '/looksmax?tab=skin', keywords: 'blueprint skin acne routine retinol bha benzoyl niacinamide spf slugging hyperpigmentation marks cerave ordinary tretinoin tret prescription retin-a purging dermatica skin+me' },
  { label: 'Looks: Mewing & Bone Development', section: 'Aura', path: '/looksmax?tab=face', keywords: 'blueprint bone mewing maxilla masseter cheekbone development tongue posture palate mechanism' },
  { label: 'Looks: Jawline Routine', section: 'Aura', path: '/looksmax?tab=face', keywords: 'blueprint jawline jaw routine chin tucks neck curls gua sha mastic gum mastik chewing gum masseter jaw width square jaw' },
  { label: 'Looks: Hair & Scalp Care', section: 'Aura', path: '/looksmax?tab=hair', keywords: 'blueprint hair scalp rosemary oil wavy waves dermaroller wash haircut french crop verb' },
  { label: 'Looks: Grooming Detail (brows, teeth, nails, beard)', section: 'Aura', path: '/looksmax?tab=grooming', keywords: 'blueprint grooming eyebrows threading castor oil teeth whitening strips stubble beard neckline nails body hair' },
  { label: 'Gym: Posture Routine', section: 'Gym', path: '/programs?tab=posture', keywords: 'blueprint posture apt anterior pelvic tilt rib flare stomach vacuum dead hang wall angels neck training' },
  { label: 'Gym: Posture Routine', section: 'Gym', path: '/programs?tab=posture', keywords: 'back extensions erectors lower back neck thicker stronger harness curls shrugs traps rdl' },
  { label: 'Mind: The Social Edge', section: 'Mind', path: '/mind?tab=social', keywords: 'blueprint social edge confidence exposure charisma memorable peak end ford mirror label daily stack' },
  { label: 'Fighting as the Taller Man', section: 'Combat', path: '/combat?tab=strategy', keywords: 'tall taller height reach boxing muay thai grappling teep jab range' },
  { label: 'Backtest Lab — test strategies & paper trade', section: 'Money', path: '/backtest', keywords: 'backtest trading strategy nasdaq100 nasdaq paper trade simulate simulator moving average rsi macd breakout practice' },
  { label: 'Stretching & Posture Routine', section: 'Gym', path: '/programs?tab=posture', keywords: 'stretching posture stretch mobility apt anterior pelvic tilt rounded shoulders forward head' },
  { label: 'Hormones & Bone — testosterone, morning wood, height', section: 'Aura', path: '/looksmax?tab=hormones', keywords: 'hormones testosterone test boost max hormones morning wood morning erection nocturnal erection libido sex drive bone growth bone density height grow taller growth plates steroids sarms trt test booster tribulus ashwagandha tongkat nofap semen retention vitamin d zinc magnesium blood test gp' },
  { label: 'Running for Debloat', section: 'Aura', path: '/looksmax?tab=techniques', keywords: 'running cardio debloat zone 2 face fat sharp jawline steps' },
  { label: 'Zygos Pop Protocol', section: 'Aura', path: '/looksmax?tab=face', keywords: 'zygos cheekbones pop gua sha lymphatic hollow cheeks' },
  { label: 'Football: Home Drills (solo, no pitch)', section: 'Football', path: '/football?tab=home', keywords: 'football home drills solo alone wall ball mastery juggling touch cones garden practice training weak foot no equipment' },
  { label: 'Football: getting good fast (and going pro)', section: 'Football', path: '/football?tab=plan', keywords: 'football elite best player ever improve fastest separate professional mentality deliberate practice two footed scanning' },
  { label: 'Book Notes — key takeaways from the classics', section: 'Uni', path: '/uni?tab=books', keywords: 'books book notes summary summaries reading atomic habits carnegie win friends influence people cant hurt me goggins rich dad poor dad psychology of money housel deep work mindset dweck kahneman thinking fast slow never split difference voss cialdini models manson richest man babylon millionaire next door takeaways self improvement' },
  { label: 'Skiing: intermediate technique, parallel and carving', section: 'Skiing', path: '/ski?tab=form', keywords: 'ski skiing snow intermediate parallel turns stem wedge carving outside ski edge angulation separation short turns pole plant moguls powder ice steep red black run stance back seat technique video insurance slope rules' },
  { label: 'Skiing: shins into the boots, boot fit, drills', section: 'Skiing', path: '/ski?tab=shins', keywords: 'ski skiing boots shins shin pressure lean forward flex ankle dorsiflexion heel lift buckle boot too big stiff shin bang drills exercises javelin stork garlands knee to wall' },
  { label: 'Combat: Hit harder — punches and kicks, in order, with videos', section: 'Combat', path: '/combat?tab=striking', keywords: 'hit harder punch harder kick harder power technique lessons course video videos how to throw learn proper form hard punches hard kicks southpaw cross hook roundhouse' },
  { label: 'Combat: 12-week shin plan', section: 'Combat', path: '/combat?tab=tough', keywords: 'shin conditioning shins strong harder shin plan weeks kicks bag how many video toughen' },
  { label: 'Padel — technique, strategy & wall play', section: 'Padel', path: '/padel', keywords: 'padel racket bandeja vibora serve volley wall glass court smash strategy positioning drills plan' },
  { label: 'Money: Investing (ISA, index funds, FIRE)', section: 'Money', path: '/money?tab=invest', keywords: 'investing invest isa stocks shares index fund s&p global tracker compound pound cost averaging fire financial freedom accumulation fees platform vanguard passive income investing 101' },
  { label: 'Money: Tax (UK)', section: 'Money', path: '/money?tab=tax', keywords: 'tax hmrc self assessment national insurance income tax allowance side hustle trading allowance capital gains cgt dividend vat sole trader how to open an isa stocks and shares ISA platform trading 212 vanguard payslip tax code 1257L emergency tax refund rebate practical steps' },
  { label: 'Programs: folding power work into the split', section: 'Gym', path: '/programs?tab=plan', keywords: 'integrate combine mma football power into push pull legs shoulders split which day qualities finishers med ball chest pass suitcase carry pogo isometric how to fit everything in too many sessions recovery four day version fight camp' },
  { label: 'Combat: Shin & body conditioning', section: 'Combat', path: '/combat?tab=tough', keywords: 'shin conditioning kick harder toughen shins rolling bottle periostitis stress fracture forearm blocking body shots taking a punch abs bracing liver knuckle push ups makiwara iron palm chin pain tolerance mental toughness solid firm hard body isometrics' },
  { label: 'Combat: Street fights, fear & opponent types', section: 'Combat', path: '/combat?tab=strategy', keywords: 'street fight how to not be scared fear adrenaline dump nervous bottle it de escalation the fence uk law reasonable force pre emptive multiple attackers weapon knife more skilled opponent smaller faster brawler wrestler southpaw open stance how to beat' },
  { label: 'Mind: Mastering frame', section: 'Mind', path: '/mind?tab=social', keywords: 'frame hold your frame frame control non reactive over explaining justifying getting tested teasing agree and amplify authority figures composure not needing approval rigid arrogance apologising security presence' },
  { label: 'Football: Pre-match warm-up & stretches', section: 'Football', path: '/football?tab=warmup', keywords: 'pre match warm up warmup stretches dynamic stretching before game static after leg swings lunges activation build up runs half time sub coming on cold ankle taping fifa 11+ what to do before kick off' },
  { label: 'Video Notes — summarise a YouTube video', section: 'Tools', path: '/videonotes', keywords: 'video notes youtube summarise summarize transcript paste link save notes watch later podcast lecture key points takeaways' },
  { label: 'Gym: real strength — heavy 3-5 rep lifts', section: 'Gym', path: '/programs?tab=plan', keywords: 'strength not increasing stuck plateau stalled lifts get stronger heavy low reps 3-5 5x5 bench press trap bar deadlift weighted pull up push press 1rm max strength progression deload rest periods reps in reserve' },
  { label: '★ The Plan — whole programme, one page', section: 'Gym', path: '/programs?tab=plan', keywords: 'bulgarian split squat bss landmine punch press neck 4 ways neck routine home band rest day recomp progression every set top of range med ball shot put throw scoop toss rotational farmer carry nordic hamstring curl copenhagen plank adductor groin superset a1 a2 ankle routine home neck warm up sets deload machine chest press incline and machine press same session chest press push day lighter incline face pull shrug adjusting food calories the plan my programme simple workout 4 day four day split push legs speed pull shoulders which days why everything in one place sprained ankle finisher rehab not healed faster explosive what do i do today monday tuesday wednesday thursday friday full week exercises sets footballer physique bigger arms back explosive legs ankle unstable around games match day fixture' },
  { label: 'Gym: Daily routine — mobility & flexibility', section: 'Gym', path: '/programs?tab=posture', keywords: 'daily routine flexibility mobility stretching tight hamstrings hips 90/90 couch stretch deep squat hold thoracic rotation shoulder pass through adductor splits kicking height dynamic static pnf contract relax loaded stretching range of motion dorsiflexion how to get flexible' },
  { label: '✦ Know Yourself — personal plan from your answers', section: 'Mind', path: '/mind?tab=know', keywords: 'know yourself find myself who am i identity values standards non negotiables evidence log confidence unshakeable unbothered unpressed outcome attachment waiting for her to look eye contact approach on my decision appreciation gratitude interactive personal plan build my plan tailored 90 days this week gaps stop doing top guy distractions time leaks phone scrolling gaming porn weed lazy obstacles in the way kill one friction environment design hours a week days a year' },
  { label: 'Going out: the warm-up and momentum rules', section: 'Mind', path: '/mind?tab=secret', keywords: 'warm up warmup going out club night out momentum 3 2 1 three second rule compliment people confidence nerves before going out approach rejection get in the mood pregame' },
  { label: 'Game Plan: why you are not pulling', section: 'Mind', path: '/mind?tab=secret', keywords: 'not pulling clubs girls kissed dropped off good looking but no results approach anxiety volume tall 6ft4 looming side by side smiling friends pulling more than me psychology halo effect intimidating spiral club night out game plan' },
  { label: 'Mind: Active listening', section: 'Mind', path: '/mind?tab=social', keywords: 'active listening listen better how to listen make people feel heard follow up questions labelling emotions mirroring remember details call back silence interrupting conversational narcissism dont fix validate empathy difficult conversations criticism arguments name eye contact phone away' },
  { label: 'Combat: Using your hips', section: 'Combat', path: '/combat?tab=striking', keywords: 'hips hip rotation punching power rear heel spin pivot slip level change shrimp hip escape bridge upa hip heist hip pressure side control guard passing hip to hip clinch throws sprawl how to use my hips grappling boxing' },
  { label: 'MMA: Strength & Power (force production)', section: 'Combat', path: '/combat?tab=gym', keywords: 'mma strength conditioning force production power punching power kinetic chain rotational med ball throw rate of force development rfd plyometrics elastic neck training grip nordic copenhagen fight camp periodisation taper conditioning energy systems zone 2 aerobic benchmarks pro fighter plan' },
  { label: 'MMA: Technique drills', section: 'Combat', path: '/combat?tab=drills', keywords: 'mma drills shadowboxing heavy bag double end bag pad work wrestling penetration step sprawl shrimp bridge technical stand up granby positional sparring flow roll constraint games how to learn a technique solo drills at home practice' },
  { label: 'Football: acceleration, cutting & ankles', section: 'Football', path: '/football?tab=speed', keywords: 'acceleration first five metres shin angle wall drive sled hill sprint change of direction deceleration braking penultimate step cutting angles 5-0-5 reactive agility ankle stiffness pogo calf soleus balance proprioception sprain boots studs' },
  { label: 'Offline — open with no signal', section: 'Home', path: '/', keywords: 'offline no signal plane aeroplane airplane underground tube no internet no wifi cached save download install home screen pwa service worker works without connection' },
  { label: 'Trading: FVG, order blocks & market structure', section: 'Money', path: '/money?tab=trading', keywords: 'fvg fair value gap imbalance bisi sibi order block ob breaker mitigation liquidity sweep stop hunt equal highs eqh eql bos break of structure choch change of character cisd smc ict smart money premium discount ote fibonacci killzone session inducement pd array market structure swing high low intermediate' },
  { label: 'Trading: risk, position sizing & journaling', section: 'Money', path: '/money?tab=trading', keywords: 'risk management position size formula 1% 2% R multiple expectancy win rate drawdown stop loss placement journal 100 trades edge review' },
  { label: 'Chart Quiz — name the pattern', section: 'Money', path: '/backtest?mode=quiz', keywords: 'quiz chart patterns practice drill fvg order block liquidity sweep choch bos cisd engulfing equal highs identify test yourself' },
  { label: 'Money: Economics explained', section: 'Money', path: '/money?tab=econ', keywords: 'economics inflation interest rates gdp recession supply demand elasticity central bank monetary fiscal policy what to do practical savings rate mortgage fix end date budget day pay rise real terms ons bank of england' },
  { label: 'Mind: the eight rules and quick fixes', section: 'Mind', path: '/mind?tab=him', keywords: 'playbook eight rules the code summary takeaway one page whole section highest leverage overview quick fixes nervous conversation dies awkward' },
  { label: 'Uni: My Subject (AI concept explainer)', section: 'Uni', path: '/uni?tab=subject', keywords: 'my subject course modules concepts explain ai economics simple explanation facts related' },
  { label: 'Football: The Plan', section: 'Football', path: '/football?tab=plan', keywords: 'football plan weekly schedule training programme how to run it' },
  { label: 'Football: Set Pieces', section: 'Football', path: '/football?tab=setpieces', keywords: 'set pieces free kick corner penalty technique knuckleball delivery dead ball' },
  { label: 'Chart Reading Quiz — FVG, CISD, CHoCH, trends', section: 'Money', path: '/backtest', keywords: 'chart quiz test trading knowledge candles candlestick read charts fvg fair value gap imbalance cisd change in state of delivery choch change of character bos break of structure order block liquidity sweep stop hunt equal highs double top engulfing uptrend downtrend range consolidation bias smart money ict price action pattern recognition practice drill' },
  // Gym
  { label: 'Gym — visible abs on a recomp', section: 'Gym', path: '/programs?tab=bulk', keywords: 'abs six pack visible abs abs while bulking body fat percentage waist machine crunch cable crunch hanging leg raise core stomach belly fat mini cut' },
  { label: 'Gym — how to train for muscle: sets, reps, frequency, squeeze', section: 'Gym', path: '/programs?tab=plan', keywords: 'how many sets how many reps how often per week frequency train twice a week rest between sets squeeze muscle mind muscle connection failure reps in reserve rir tempo stretch hypertrophy science volume optimal' },
  { label: 'Gym — strength targets (2-3 years)', section: 'Gym', path: '/programs?tab=bulk', keywords: 'strength targets goals standards how strong progress bar incline 50kg seated press 40kg weighted pull-up half bodyweight trap bar 2.5x bodyweight farmer carry estimated max e1rm percentage' },
  { label: 'Gym — deload week', section: 'Gym', path: '/programs?tab=plan', keywords: 'deload week rest week tired fatigue lifts going backwards stalled joints aching half sets easy week recovery every 6 weeks' },
  { label: 'Gym — body scan (Boditrax): body fat % to abs', section: 'Gym', path: '/programs?tab=physique', keywords: 'body scan boditrax body fat percentage fat mass muscle mass visceral fat import csv bioimpedance scale inbody abs range 10 12 percent recomp tracking' },
  { label: 'Gym — rate the home bag class', section: 'Gym', path: '/programs?tab=plan', keywords: 'rate class sharp ok sloppy repeat class home bag muay thai kickboxing technique combos next class' },
  { label: 'Gym — the playbook: abs, fat loss, muscle, strength', section: 'Gym', path: '/programs?tab=plan', keywords: 'abs six pack visible abs best ab routine core ab wheel rollout machine crunch cable crunch hanging leg raise belly fat lose weight lose fat gain muscle at the same time recomp build muscle mass strength ridiculous strength get stronger fast powerful targets realistic how long body fat percentage' },
  { label: 'Gym — home bag class (southpaw Muay Thai, 4 rotating classes)', section: 'Gym', path: '/programs?tab=plan', keywords: 'home workout bag heavy bag boxing kickboxing muay thai class combos combinations punch kick knee elbow teep switch kick low kick southpaw slips slip roll parry check defence counter shadowboxing technique what to look for faults warm up dynamic stretches cool down stretching explosive jumps broad jump skater swing kettlebell 12kg round timer at home no gym' },
  { label: "Gym — this week's weights (from your last sessions)", section: 'Gym', path: '/programs?tab=plan', keywords: 'this week weekly plan weights updated every week last week last session what to lift targets copy plan text export progress weights going up summary recommended weight suggested reps rep range next session tracking tracker progressive overload weight jump step increment plates' },
  { label: 'Gym — workout history (fix or delete a workout)', section: 'Gym', path: '/programs?tab=history', keywords: 'history past workouts edit workout wrong weight typo fix number correct delete workout log previous sessions' },
  { label: 'Gym — warm-up and pre-workout snack', section: 'Gym', path: '/programs?tab=plan', keywords: 'warm up warmup warm-up sets ramp up pre workout preworkout snack meal before gym caffeine coffee creatine what to eat before training banana bagel' },
  { label: 'Gym — eat today: calories, protein, what to eat now', section: 'Gym', path: '/programs?tab=plan', keywords: 'how much should i eat today calories protein daily intake pre workout meal post workout what to eat now before gym after gym kickboxing food target' },
  { label: 'Gym — start a workout, log sets, rest timer, history', section: 'Gym', path: '/programs?tab=plan', keywords: 'start workout log workout tick sets rest timer previous last time workout history strong app gym log logger sets reps kg finish workout personal best pr volume' },
  { label: 'Gym — home boxing workout: bag + weights', section: 'Gym', path: '/programs?tab=plan', keywords: 'skipping rope jump rope shadowboxing resistance band face pull external rotation neck band home workout boxing workout heavy bag punching bag bag work rounds round timer boxing timer kickboxing at home no gym kettlebell swing dumbbells wrist curls conditioning power punches shadowboxing saturday break from kickboxing' },
  { label: 'Combat: every punch, kick and elbow — body shots, shovel, check hook, spinning backfist, superman, side kick, spinning back kick, question mark, axe kick', section: 'Combat', path: '/combat?tab=manual', keywords: 'punches kicks elbows straight to the body shovel hook check hook spinning backfist superman punch side kick spinning back kick question mark kick axe kick lead low kick inside low kick flying knee horizontal elbow uppercut elbow spinning elbow technique' },
  { label: 'Combat: defence — every attack and its answer', section: 'Combat', path: '/combat?tab=manual&kind=defence', keywords: 'defence defense defend myself block parry slip roll cover high guard check low kick catch kick body kick head kick teep clinch knees frame pummel street self defence fence' },
  { label: 'Combat: use your reach (tall fighter)', section: 'Combat', path: '/combat?tab=fundamentals', keywords: 'reach range long guard tall 195 jab teep pull counter distance fighting long' },
  { label: 'Combat: hip flexibility for kicking', section: 'Combat', path: '/combat?tab=striking', keywords: 'hip flexibility flexible mobility stretch splits side split head kick higher kicks frog couch stretch pigeon 90 90 cossack adductors hamstrings' },
  { label: 'Combat: takedowns for a striker — catch and sweep, clinch dumps', section: 'Combat', path: '/combat?tab=takedowns', keywords: 'takedowns sweep catch kick dump clinch trip muay thai rules strike to shot snap down front headlock tall fighter wrestling' },
  { label: 'Combat: tips from the greats — Bas Rutten, Dekkers, D\'Amato, Lomachenko', section: 'Combat', path: '/combat?tab=striking', keywords: 'bas rutten liver shot body shot breathing exhale tss call out rounds ramon dekkers dutch kickboxing low kick ernesto hoost peter aerts cus d amato tyson head movement slip fear lomachenko angles pivot footwork southpaw foot battle bruce lee telegraph fighting technique tips legends pros' },
  { label: 'Gym — your rotation: Push, Pull, Shoulders, Legs, rest, Chest Back & Arms, rest', section: 'Gym', path: '/programs?tab=plan', keywords: 'week rotation not tied to days any day 7 day 5 day five day chest back arms chest & back t-bar row tbar rest day after legs cycle rotation continuous next session what do i train today push pull legs shoulders arms once a week legs 4 day four day split missed a day skipped back to back same muscle two days running ppl split program programme workout routine split upper body lower body aesthetic functional combat power speed explosive strength push pull squat deadlift sprint jump' },
  { label: 'Gym → Track — lift tracker, weigh-ins, the recomp', section: 'Gym', path: '/programs?tab=bulk', keywords: 'recomp check recomposition lose fat gain muscle waist maintenance 3100 kcal rock hard muscle hard when flexing tense flex squeeze mind muscle connection peak contraction tempo stretch sets per week volume more muscular tall 6ft 4 log sets reps weight each set 2 sets to failure what weight next session increase weight progressive overload logbook hemsworth chris hemsworth thor build physique goal aesthetic big shoulders delts arms lean bulk bulking bulk surplus gain weight get bigger massive size stuck plateau stalled lifts not progressing strength progress progressive overload double progression lift tracker logbook log lifts weigh in scale rate keep jawline face fat mini cut upper size day fourth day' },
  { label: 'Workout Plan (AI)', section: 'Gym', path: '/programs?tab=ai', keywords: 'training split programme exercises workout plan quiz' },
  { label: 'Food Log & Macros', section: 'Gym', path: '/programs?tab=food', keywords: 'food eat calories macros protein diet nutrition meals fuel' },
  { label: 'Physique AI Review', section: 'Gym', path: '/programs?tab=physique', keywords: 'physique photos progress body ai review muscle' },
  { label: 'Skin Photo AI Routine', section: 'Gym', path: '/programs?tab=physique', keywords: 'skin photo analysis personalised skincare routine ai scan' },
  // Combat
  { label: 'Combat: stance, range and footwork', section: 'Combat', path: '/combat?tab=fundamentals', keywords: 'stance jab punch boxing defence slip block clinch striking fight' },
  { label: 'Takedowns', section: 'Combat', path: '/combat?tab=takedowns', keywords: 'takedown double leg single leg body lock trip sweep sprawl wrestle wrestling' },
  { label: 'Ground Game', section: 'Combat', path: '/combat?tab=ground', keywords: 'ground bjj guard mount side control escape grappling jiu jitsu' },
  { label: 'Chokes & Submissions', section: 'Combat', path: '/combat?tab=chokes', keywords: 'choke rear naked guillotine triangle armbar kimura submission tap' },
  { label: 'Fight Strategy (bigger/taller)', section: 'Combat', path: '/combat?tab=strategy', keywords: 'bigger stronger taller opponent strategy fight iq mma' },
  // Looks
  { label: 'Hair', section: 'Aura', path: '/looksmax?tab=hair', keywords: 'hair hairstyle dermaroll minoxidil barber cut' },
  { label: 'Face (mewing, jaw, nose, cheekbones, eyes, lips)', section: 'Aura', path: '/looksmax?tab=face', keywords: 'face symmetry nose maxilla zygos hyoid harmony hunter eyes lips under eyes skincare chin tuck forward head eyes dark circles lips mewing jawline' },
  { label: 'Body & Habits (body fat, debloat, diet, tanning)', section: 'Aura', path: '/looksmax?tab=techniques', keywords: 'tanning tan supplements creatine debloat body fat water retention female gaze what women notice lifestyle foods diet desirability audit execution order methods techniques' },
  { label: 'Style & Colours', section: 'Aura', path: '/looksmax?tab=style', keywords: 'style colours colour clothes outfit wardrobe capsule undertone contrast glasses sunglasses archetype fit pose posing photos photography camera framing high value photo iphone editing' },
  { label: 'High-Value Instagram — grid, posts & reset', section: 'Aura', path: '/looksmax?tab=style', keywords: 'instagram insta ig social media presence grid profile bio posts captions highlights stories followers post ideas aesthetic feed 30 day reset thirst trap' },
  { label: 'Grooming', section: 'Aura', path: '/looksmax?tab=grooming', keywords: 'grooming beard eyebrows brows nails body hair trim' },
  { label: 'Scent / Fragrance', section: 'Aura', path: '/looksmax?tab=fragrance', keywords: 'scent fragrance perfume cologne smell layering combos edp edt most complimented' },
  // Mind
  { label: 'Security — being settled in yourself', section: 'Mind', path: '/mind?tab=confidence', keywords: 'security secure insecure insecurity self worth self trust settled grounded unbothered validation reassurance comparison confidence identity' },
  { label: 'Charisma & Conversation', section: 'Mind', path: '/mind?tab=social', keywords: 'charisma conversation voice body language storytelling banter funny humour group status punching bag' },
  { label: 'High Value — frame, looks & being chased', section: 'Mind', path: '/mind?tab=secret', keywords: 'high value frame looks chased girls attraction attractive neediness needy abundance standards outcome independence chasing women dating value instagram insta social bad boys nice guy night out mistakes reading interest tests ambition mindset dont care unbothered' },
  { label: 'Presence, frame & restraint', section: 'Mind', path: '/mind?tab=social', keywords: 'aura james bond high value habits composure positivity psychology restraint' },
  { label: 'Stoicism & Emotional Control', section: 'Mind', path: '/mind?tab=discipline', keywords: 'stoic stoicism emotions control anger marcus aurelius seneca epictetus being a man masculinity discipline code' },
  { label: 'Icons (Beckham, Ronaldo…)', section: 'Mind', path: '/mind?tab=social', keywords: 'icons beckham ronaldo reynolds bond gandy federer keanu inspiration famous role model' },
  { label: 'Confidence', section: 'Mind', path: '/mind?tab=confidence', keywords: 'confidence nerves approval seeking validation self belief courage' },
  { label: 'Uncook Your Brain — 10 rules', section: 'Mind', path: '/mind?tab=discipline', keywords: 'uncook brain fog rules no music shower sunlight gooning porn short form scrolling phone focus present boredom rewire reset' },
  { label: 'Dopamine Detox & Deep Work', section: 'Mind', path: '/mind?tab=discipline', keywords: 'lazy laziness dopamine detox motivation discipline procrastination hard work focus willpower deep work groggy scrolling' },
  { label: 'Whole-Food Diet & Water Retention', section: 'Aura', path: '/looksmax?tab=techniques', keywords: 'whole foods diet eating clean water retention bloat sodium potassium 80 20' },
  { label: 'Self-Talk Scripts', section: 'Mind', path: '/mind?tab=confidence', keywords: 'self talk affirmations inner critic mindset scripts' },
  { label: '🔒 Secret Playbook', section: 'Mind', path: '/mind?tab=secret', keywords: 'secret girls dating texting chase girlfriend nights out club approach women intimacy rollercoaster' },
  // Football
  { label: 'Sprint Speed', section: 'Football', path: '/football?tab=speed', keywords: 'sprint speed faster acceleration running pace nordic' },
  { label: 'Shooting & Finishing', section: 'Football', path: '/football?tab=shooting', keywords: 'shooting finishing shot volley chip penalty striker technique' },
  { label: 'Every Skill Metric', section: 'Football', path: '/football?tab=skills', keywords: 'first touch passing dribbling weak foot stamina heading scanning skills' },
  { label: 'By Position', section: 'Football', path: '/football?tab=position', keywords: 'position striker winger midfielder fullback defender goalkeeper cam cdm' },
  { label: 'Physicality — Win Every Duel', section: 'Football', path: '/football?tab=physical', keywords: 'physical physicality strong strength duels body bully haaland khusanov shielding aerial headers mass bulk size contact hold off dominant arm bar jockey' },
  // Money
  { label: 'Money Skills', section: 'Money', path: '/money?tab=skills', keywords: 'money skills editing copywriting coding sales content trades income earn' },
  { label: 'Online Income & Social Media', section: 'Money', path: '/money?tab=online', keywords: 'freelancing fiverr upwork flipping dropshipping agency social media presence audience followers' },
  { label: 'Clothing Brand — logo, design, tech pack, launch', section: 'Money', path: '/money?tab=brand', keywords: 'clothing brand activewear streetwear gymwear clothes brand start a brand logo design how to make a logo wordmark vector figma tech pack garment design fabric gsm pantone screen print embroidery dtg manufacturer alibaba portugal pakistan samples moq trademark ipo hats tee hoodie short set drop pre order shopify' },
  { label: 'Launch a Business', section: 'Money', path: '/money?tab=launch', keywords: 'business plan startup launch validate legal millionaire roadmap model modelling agency wealthy rich' },
  { label: 'Trading — charts, orders & risk', section: 'Money', path: '/money?tab=trading', keywords: 'trading trader day trading crypto forex charts candlesticks order types stop loss leverage risk management spread broker technical analysis' },
  { label: 'Money Rules & Psychology', section: 'Money', path: '/money?tab=mindset', keywords: 'money rules wealth psychology saving debt pay yourself' },
  // Uni
  { label: 'AI Study Pack (revision)', section: 'Uni', path: '/uni?tab=ai', keywords: 'study revision timetable exam notes summary equation sheet powerpoint lectures uni university modules' },
  { label: 'Get Smarter', section: 'Uni', path: '/uni?tab=smarter', keywords: 'smarter intelligence learning memory focus recall feynman anki brain iq reading' },
  { label: 'Night Routine', section: 'Mind', path: '/mind?tab=routine', keywords: 'night routine evening bedtime wind down sleep screens blue light phone bedroom bed insomnia cant sleep alcohol nap shutdown' },
  { label: 'Morning Routine', section: 'Mind', path: '/mind?tab=routine', keywords: 'morning routine wake up early light water phone cold shower caffeine coffee breakfast protein snooze grogginess energy start day productive supplements creatine vitamin d3 omega 3 magnesium timing what to take task shrinking cant start procrastination 5 minute rule deep work block' },
  { label: 'Daily routine — morning and night', section: 'Mind', path: '/mind?tab=routine', keywords: 'day routine schedule morning structure productivity high value' },
  { label: 'Career, Interviews & HireVue', section: 'Uni', path: '/uni?tab=career', keywords: 'career job interview hirevue cv application internship aptitude tests quizzes star graduate' },
  { label: 'Sleep and exams', section: 'Uni', path: '/uni?tab=smarter', keywords: 'sleep deep tired red light blue light glasses melatonin nap insomnia energy' },
  ...STRIKE_INDEX,
];

export default function SearchBar() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (query.length < 2) return [];
    return INDEX
      .map(e => {
        const inLabel = e.label.toLowerCase().includes(query);
        const inKeywords = e.keywords.includes(query);
        const score = inLabel ? 2 : inKeywords ? 1 : 0;
        return { e, score };
      })
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(r => r.e);
  }, [q]);

  const go = (path: string) => {
    setQ('');
    navigate(path);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2.5 bg-[#111] border border-white/10 rounded-2xl px-4 py-3 focus-within:border-cyan-400/50 focus-within:shadow-[0_0_18px_rgb(var(--a-400)/0.12)] transition-colors">
        <Search size={16} className="text-cyan-400/70 flex-shrink-0" />
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && results[0]) go(results[0].path); }}
          placeholder="Search the archive… scent, takedowns, sleep, HireVue"
          className="flex-1 bg-transparent text-sm focus:outline-none placeholder-gray-600"
        />
      </div>
      {results.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-[#161616] border border-white/10 rounded-2xl overflow-hidden z-40 shadow-2xl fade-up">
          {results.map(r => (
            <button key={r.path + r.label} onClick={() => go(r.path)}
              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/5 transition-colors border-b border-white/5 last:border-0">
              <div>
                <p className="text-sm font-semibold text-gray-200">{r.label}</p>
                <p className="text-[11px] text-gray-600">{r.section}</p>
              </div>
              <ChevronRight size={14} className="text-gray-600 flex-shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
