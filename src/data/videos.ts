/*
 * Real coaches showing the move, one tap from where the app teaches it (v117).
 * Every id here came out of a YouTube search with this title (2026-12-26). YouTube cannot be opened from a cloud
 * session, so none has been watched there: the player always offers "Open in YouTube" and "Find another", and a dead
 * one is replaced here. Never invent an id. `sp` = the title says it is for a southpaw; `by` only when the listing
 * named the coach.
 */
export interface Vid { id: string; t: string; by?: string; sp?: boolean }
/** Videos for one thing the app teaches, and the search that finds more of them. */
export interface VidSet { v: Vid[]; find: string }

const S = (find: string, ...v: Vid[]): VidSet => ({ find, v });

export const MIRROR_NOTE = 'Most coaches film right-handed. You\'re southpaw: mirror it (their right hand is your left).';

/** Keyed like STRIKE_TECH in homeClass.ts. */
export const STRIKE_VIDEOS: Record<string, VidSet> = {
  jab: S('southpaw jab technique boxing', { id: 'G7YMlzwiwtA', t: 'Southpaw technique: the basic jab', by: 'ExpertBoxing', sp: true }, { id: 'YaIyqSyhgh0', t: '4 tips for KO power in your jab', by: 'Tony Jeffries' }),
  cross: S('southpaw straight left cross technique', { id: 'dAqZOpksfSY', t: 'How to throw a cross as a southpaw', by: 'NOTJUSTBOXING', sp: true }, { id: 'hzxPtUkEbdw', t: 'Southpaw left cross technique', by: 'ExpertBoxing', sp: true }),
  rhook: S('southpaw lead right hook technique', { id: 'yVUfc4NZGyg', t: 'How to throw a lead hook as a southpaw', by: 'NOTJUSTBOXING', sp: true }, { id: '9OL0Mt0La6M', t: 'Knockout power in your lead hook', by: 'Tony Jeffries' }),
  lhook: S('rear hook boxing technique southpaw', { id: 'AcxR_KsOqbc', t: 'Throw a better rear hook: how and when' }, { id: '9YXFNoEGCck', t: 'Hooks to the head, southpaw and orthodox', by: 'John Pullman', sp: true }),
  rupper: S('lead uppercut boxing technique', { id: 'zl2bZwxM_ws', t: 'How to throw the lead uppercut', by: 'Tony Jeffries' }, { id: 'KcagWYVfvBg', t: 'Proper rear and lead uppercut' }),
  lupper: S('rear uppercut boxing technique', { id: 'KcagWYVfvBg', t: 'Proper rear and lead uppercut' }, { id: 'eBxn21FtqPg', t: 'The correct way to throw an uppercut', by: 'Tony Jeffries' }),
  body: S('boxing body shots technique southpaw liver shot', { id: 'PIvTJheRF5g', t: 'Stop throwing bad body punches', by: 'Tony Jeffries' }, { id: '1Otu016yntg', t: 'How a southpaw can score a liver punch KO', sp: true }),
  lkick: S('muay thai roundhouse kick tutorial hip pivot', { id: '9jUjAllGiAE', t: 'Muay Thai basics: the roundhouse kick' }, { id: 'Iq-1U8M5GUs', t: 'Hip-turning drill for round kicks' }, { id: '9cRzcdolXjU', t: '3 roundhouse mistakes to avoid' }),
  lowkick: S('muay thai low kick technique tutorial', { id: 'h9nllzgXWlc', t: 'How to throw a Muay Thai leg kick correctly', by: 'fightTIPS' }),
  highkick: S('muay thai head kick tutorial', { id: 'DburVUQjjis', t: 'How to throw a Muay Thai head kick' }, { id: 'IbVjc1Kl0lI', t: 'How to get higher kicks' }),
  switch: S('muay thai switch kick tutorial', { id: '0j4qdBZlBfc', t: 'Switch kick tutorial' }, { id: 'kJ8-2e6aNqQ', t: 'Switch kick like a Muay Thai champ' }),
  teep: S('muay thai teep push kick tutorial', { id: 'GXMp_rxz7-U', t: 'How to do a push kick (teep)' }, { id: 'N6yweTfGIrU', t: 'Teep basics from the southpaw stance', sp: true }),
  knee: S('muay thai knee technique heavy bag', { id: 'usRDlZKFHls', t: 'Basic knees on the bag' }, { id: 'ho1MJIL_DrM', t: 'How to perform a Muay Thai knee' }),
  elbow: S('muay thai elbow technique heavy bag', { id: 'wBWYM5iNLH0', t: '3 elbow strikes on the heavy bag' }),
  check: S('how to check a kick muay thai', { id: 'ux_37AZky4w', t: 'How to check a kick the right way' }, { id: 'y_cLlZr6h2Y', t: 'Checking kicks: defend and respond', by: 'Jalill Barnes' }),
  slip: S('how to slip punches boxing', { id: '-cfSa-gBxtc', t: 'How to slip punches' }, { id: '0VA1Qs9gn0Q', t: 'Boxing head movement basics' }),
  roll: S('how to roll under a hook boxing', { id: 'VPHjqqLKrEo', t: 'How to roll under a hook' }),
  parry: S('how to parry punches boxing', { id: 'pEYXU8d3EJw', t: 'How to parry in boxing' }, { id: 's4mNa-5MdmY', t: 'Why you have trouble parrying the jab and cross' }),
  pullback: S('boxing lean back pull counter', { id: '7Pli4dauWSE', t: 'Boxing lean back: you\'ve been doing it wrong', by: 'Tony Jeffries' }),
};

/** Combat → Every strike, keyed by the group's title there. */
export const MANUAL_VIDEOS: Record<string, VidSet> = {
  'Jab': STRIKE_VIDEOS.jab,
  'Cross': STRIKE_VIDEOS.cross,
  'Lead hook': STRIKE_VIDEOS.rhook,
  'Rear hook': STRIKE_VIDEOS.lhook,
  'Body hook (liver)': STRIKE_VIDEOS.body,
  'Uppercuts': S('boxing uppercut technique lead and rear', { id: 'KcagWYVfvBg', t: 'Proper rear and lead uppercut' }, { id: 'eBxn21FtqPg', t: 'The correct way to throw an uppercut', by: 'Tony Jeffries' }),
  'Overhand': S('overhand left southpaw technique', { id: 'qFk_KgIzZOk', t: 'How to throw an overhand left', by: 'Owen King' }, { id: 'w4Q_G3UwBZE', t: 'Throw and land the overhand', by: 'Tony Jeffries' }),
  'Straight punches to the body': S('jab cross to the body technique boxing', { id: 'PIvTJheRF5g', t: 'Stop throwing bad body punches', by: 'Tony Jeffries' }),
  'Shovel hook': S('shovel hook boxing technique', { id: 'B9DdE6DGEgM', t: 'How to throw a shovel hook' }),
  'Check hook': S('check hook boxing tutorial', { id: '6qOeZv_bRYM', t: 'How to throw a boxing check hook' }),
  'Spinning backfist': S('spinning backfist tutorial', { id: 'Z9h4PrzaUdk', t: 'Spinning backfist, step by step' }),
  'Superman punch': S('superman punch tutorial muay thai', { id: 'tFzC5KRMw6Y', t: 'The superman punch' }),
  'Rear roundhouse — body': STRIKE_VIDEOS.lkick,
  'Rear roundhouse — low kick (thigh)': STRIKE_VIDEOS.lowkick,
  'Calf kick': S('calf kick technique tutorial', { id: 'SorktixpbqI', t: 'Calf kick without breaking your shin' }, { id: '_pM8k-UqcO8', t: 'How to do a calf kick in Muay Thai' }),
  'Rear roundhouse — head kick': STRIKE_VIDEOS.highkick,
  'Switch kick (lead roundhouse)': STRIKE_VIDEOS.switch,
  'Teep (push kick)': STRIKE_VIDEOS.teep,
  'Knees': S('muay thai knee technique clinch', { id: 'usRDlZKFHls', t: 'Basic knees on the bag' }, { id: 'ho1MJIL_DrM', t: 'How to perform a Muay Thai knee' }, { id: 'GcI-sIv7d1Q', t: 'The flying knee' }),
  'Lead low kick (inside and outside)': S('lead leg inside low kick muay thai', { id: 'Oa0kUWRRULI', t: '3 leg-punishing low kick styles', by: 'Sean Fagan and Paul Banasiak' }),
  'Side kick': S('side kick kickboxing tutorial', { id: 'CnhBXjGnh4E', t: 'Lead-leg side kick, step by step' }, { id: 'qchpf3drLfU', t: 'Side kick + drills for height, speed and power' }),
  'Spinning back kick': S('spinning back kick tutorial kickboxing', { id: 'd4j-5FeLLbk', t: 'How to do a spinning back kick', by: 'Rob Zab, Valour Strike' }),
  'Question mark kick': S('question mark kick tutorial', { id: 'YY_YpTQ1vmw', t: 'Developing a good question mark kick' }),
  'Axe kick': S('axe kick tutorial', { id: 'HKxHjo_BU2o', t: 'How to do an axe kick' }),
  'Elbows': STRIKE_VIDEOS.elbow,
  'Against punches': S('boxing defence slip roll parry', { id: '0VA1Qs9gn0Q', t: 'Boxing head movement basics' }, { id: 'pEYXU8d3EJw', t: 'How to parry in boxing' }, { id: 'VPHjqqLKrEo', t: 'How to roll under a hook' }),
  'Against kicks': S('muay thai kick defence check catch', { id: 'ux_37AZky4w', t: 'How to check a kick the right way' }, { id: 'OGlU-CyOieE', t: '3 effective low kick counters' }, { id: '_R5Z1c3i2cw', t: 'Catch the body kick and counter' }),
  'Against the clinch and knees': S('muay thai clinch basics beginners', { id: 's7MJv0sPW-s', t: 'Muay Thai clinching for beginners' }, { id: 'RSY2eVP7Qfk', t: '7 basic clinch drills for beginners' }),
  'Hip rotation': S('hip rotation punching power drill boxing', { id: 'Iq-1U8M5GUs', t: 'Hip-turning drill for round kicks' }, { id: 'L0qWplkcPnw', t: 'Using the hip in the roundhouse' }),
  'Movement': S('muay thai footwork step and drag southpaw', { id: 'XgiiwaqnNOo', t: 'Footwork for both stances: step and drag' }, { id: '4ocWQ_ziL1M', t: 'How to move around the heavy bag' }),
  'Wraps': S('how to wrap hands muay thai boxing', { id: '4PScthLqhXM', t: 'Wrap your hands step by step (180-inch)' }),
};

export const SHIN_VIDEOS = S('shin conditioning muay thai safely', { id: '3GhcZFxVFnw', t: 'Condition your shins scientifically (no killing nerves)' }, { id: '82vSs6T5JN8', t: 'How to condition your shins for Muay Thai' }, { id: 'P2oXUDOmULg', t: 'Get your shins ready for Muay Thai' });

/** Exercise ids from gymPlan.ts. */
export const EX_VIDEOS: Record<string, VidSet> = {
  // Home bag class
  rope: S('how to skip rope like a boxer', { id: 'fV73Ce3RiiQ', t: 'The boxer skip, for beginners', by: 'Rush Athletics' }, { id: 'LTkjlBr_3tg', t: 'Skip rope without tripping' }),
  bag_mobility: S('dynamic warm up muay thai hips', { id: '623YVgw7P0g', t: 'Dynamic hip mobility warm-up', by: 'Thosh Collins' }, { id: 'vwx-rdjIsoI', t: '5-minute Muay Thai warm-up, follow along' }),
  bag_jumps: S('lateral bound stick landing tutorial', { id: 'niEGdFUQ6sY', t: 'How to do the lateral (skater) bound' }, { id: 'gVOcVNQ6h5U', t: 'Lateral bound to stick' }),
  kb_swing: S('kettlebell swing hip hinge tutorial', { id: 'yeB_J0rqc5Q', t: 'How to kettlebell swing for beginners' }, { id: 'Y8cJcujOGLE', t: 'The same swing with a dumbbell' }),
  shadow: S('shadowboxing muay thai beginners', { id: 'FohwhG4pjGo', t: 'How to shadowbox correctly in Muay Thai' }, { id: 'zMksE9OKvTM', t: '10-minute beginner shadowboxing, follow along' }),
  bag_tech: S('how to use a heavy bag muay thai beginners', { id: 'MuTw72tyTXc', t: 'How to use a heavy bag for Muay Thai' }, { id: '4ocWQ_ziL1M', t: 'How to move around the heavy bag' }, { id: '4PScthLqhXM', t: 'Wrap your hands first (step by step)' }),
  bag_power: S('punch harder technique heavy bag', { id: 'lRd_2lut-ms', t: 'How to punch hard with maximum power' }, { id: '9cRzcdolXjU', t: '3 roundhouse mistakes to avoid' }),
  bag_cond: S('muay thai heavy bag rounds', { id: 'E4CrExdA5hU', t: 'Heavy bag tip: one thing at a time' }),
  band_facepull: S('banded face pull', { id: 'Wq-Td9UXRK8', t: 'Banded face pulls' }),
  band_er: S('band external rotation shoulder', { id: '4HqMXMn3FBk', t: 'Band external rotation' }),
  neck_band: S('resistance band neck exercises', { id: 'pIaMZdaSB0w', t: 'Band-resisted neck training' }),
  bag_ankle: S('ankle eversion band tibialis raise', { id: 'e_qY2eZU6bE', t: 'Ankle eversion with a band' }, { id: 'KjaKJmWb_fI', t: 'Tibialis raises' }),
  bag_cooldown: S('stretching routine muay thai follow along', { id: 'p5coP-ghdXY', t: 'Kickboxing stretching routine, follow along' }, { id: '1NAxUbceNao', t: '90/90 hip mobility, 10 minutes' }),
  // Home extras
  ankle_evert: S('ankle eversion band', { id: 'e_qY2eZU6bE', t: 'Ankle eversion with a band' }),
  ankle_tib: S('tibialis raise wall', { id: 'KjaKJmWb_fI', t: 'Tibialis raises' }),
  ankle_balance: S('single leg balance ankle stability', { id: 'FjwiVMhBhw0', t: 'Single-leg balance for ankle strength' }),
  ankle_hop: S('single leg hop and stick', { id: '_TQ1_LN63Ew', t: 'Single-leg hop and stick' }),
  neck_flex: S('neck flexion with band', { id: 'Y4xrG3ttStg', t: 'Standing neck flexion with a band' }),
  neck_ext: S('neck extension band', { id: 'pIaMZdaSB0w', t: 'Band-resisted neck training' }),
  neck_side: S('neck side flexion band', { id: '7OlQ9IgpVOU', t: 'Resisted side flexion' }),
  // Gym warm-ups
  warmup_push: S('shoulder warm up bands before bench press', { id: '0-RcV5J5u2I', t: '3-minute shoulder warm-up with a band' }),
  warmup_pull: S('scapular pull ups warm up', { id: '1I9JZz8iNFA', t: 'Hanging scapular pull-ups' }, { id: 'vkPGM-2cxLo', t: 'Warm-up routine for pull-ups' }),
  warmup_sh: S('band shoulder dislocates warm up', { id: 'th1CUY49IzY', t: 'Band shoulder dislocates' }, { id: '4HqMXMn3FBk', t: 'Band external rotation' }),
  warmup_cb: S('band shoulder warm up upper body', { id: '0-RcV5J5u2I', t: '3-minute shoulder warm-up with a band' }),
  warmup: S('sprint warm up A skips leg swings', { id: '8dIHS_UVfQ4', t: 'Dynamic warm-up: A-skips and leg swings' }, { id: 'LYm-pkXcG04', t: 'Warm-up routine for sprinters' }),
  // Push
  mb_shotput: S('medicine ball shot put throw rotational', { id: 'Xq_ifbo0-AU', t: 'Med ball shot-put throw' }),
  incline: S('incline dumbbell press form 30 degree bench', { id: 'VDU5bzE2qOE', t: 'Incline dumbbell press: form guide' }),
  chestpress: S('machine chest press form', { id: 'B-zyH8OTlsg', t: 'Machine chest press: how to' }),
  lateral_push: S('dumbbell lateral raise form', { id: 'LUxFg7UXf2g', t: 'Dumbbell lateral raise: correct form' }),
  ohtri: S('overhead cable triceps extension form', { id: 'hzALkeq748Y', t: 'Overhead cable triceps extension' }),
  pushdown: S('triceps pushdown form cable', { id: 'YZngJdQ71k0', t: 'Cable pushdown: proper form (one arm shown)', by: 'Jayd Harrison' }),
  machine_crunch: S('ab crunch machine form', { id: '0kLWho-pEdQ', t: 'Machine ab crunch: how to' }),
  // Pull
  explosive_pullup: S('explosive pull ups tutorial', { id: 'f69g4QA0aUo', t: 'Explosive pull-ups' }),
  pullup: S('weighted pull up technique', { id: '5joIx-VL2XI', t: 'A stronger weighted pull-up: technique' }, { id: 'j5PzQyhzk2I', t: 'Weighted pull-ups for width' }),
  row: S('one arm dumbbell row form', { id: 'fURsHPHgssI', t: 'Single-arm dumbbell row on a bench' }),
  pulldown: S('lat pulldown form', { id: 'trZQjegcRx0', t: 'Lat pulldown + the common mistake' }),
  bayesian: S('bayesian cable curl form', { id: 'sN6nPKnBun0', t: 'Bayesian curls the right way (full set-up)' }),
  incline_hammer: S('incline dumbbell hammer curl', { id: 'dYmwchQHqEA', t: 'Incline hammer curl' }),
  // Shoulders
  landmine_press: S('landmine rotational press punch', { id: 'ri_xqwAsIqo', t: 'Landmine rotational press' }),
  ohp: S('seated dumbbell shoulder press form', { id: 'k7Xz1S7veU8', t: 'Seated dumbbell shoulder press: how to' }),
  lateral: S('dumbbell lateral raise form', { id: 'LUxFg7UXf2g', t: 'Dumbbell lateral raise: correct form' }),
  reardelt: S('rear delt fly form', { id: 'jI1wwrBjsYI', t: 'Rear-delt fly: dumbbell and cable' }, { id: '2LWJ5KlFqk4', t: 'On the machine' }),
  cable_lateral: S('single arm cable lateral raise form', { id: 'eihMRam0P2Q', t: 'Low cable lateral raise: how to' }),
  ab_wheel: S('ab wheel rollout form', { id: 'nCh8VfWY5_g', t: 'Ab wheel the right way (3 tips)' }),
  // Legs
  jump: S('box jump technique landing', { id: 'NvNrsZqrvaY', t: 'How to do box jumps' }),
  sprint: S('sprint acceleration technique', { id: 'ViMOFdVSvao', t: 'The acceleration phase' }),
  trap: S('trap bar deadlift form', { id: 'HCFTFM8jIwg', t: 'Trap bar deadlift: make every rep perfect' }),
  bss: S('bulgarian split squat form', { id: 'hiLF_pF3EJM', t: 'Bulgarian split squat: proper form' }),
  legcurl: S('seated leg curl form', { id: 'SjqyLjxSlCY', t: 'How to do a seated leg curl' }),
  legext: S('leg extension form', { id: 'ECt7bZ9zc4c', t: 'Seated leg extension: how to' }),
  calves: S('standing calf raise full stretch', { id: '4HQ8Am9IuME', t: 'Standing calf raise: proper form' }),
  nordic: S('nordic hamstring curl technique', { id: 'kFSnvwvc5ac', t: 'Nordic curls: technique, mistakes, progression' }),
  copenhagen: S('copenhagen plank tutorial', { id: 'YRRnnZsRs9U', t: 'Set up, perform and program Copenhagens', by: 'E3 Rehab' }),
  farmer: S('farmers carry form', { id: 'VBobkldqqvk', t: 'The farmer\'s walk, correctly' }),
  // Chest, Back & Arms
  mb_scoop: S('rotational medicine ball scoop toss', { id: 'CXu7YeWTptE', t: 'Rotational med ball scoop toss' }),
  incline_light: S('incline dumbbell press form', { id: 'VDU5bzE2qOE', t: 'Incline dumbbell press: form guide' }),
  tbar_row: S('chest supported t bar row wide grip', { id: 'fYvK7J_N04U', t: 'Chest-supported wide-grip T-bar row' }),
  cable_row: S('seated cable row form', { id: 'oFtfkSElE0s', t: 'Seated cable row: how to' }),
  pecdeck: S('pec deck fly form', { id: 'hZ0CGRaKwbQ', t: 'Pec deck: how to' }),
  straight_pd: S('straight arm pulldown form', { id: 'o6LIKji8TCk', t: 'Straight-arm pulldown, correctly' }),
  facepull: S('cable face pull form', { id: 'ljgqer1ZpXg', t: 'Face pulls: proper form' }),
  preacher: S('preacher curl form', { id: 'd_qzG4GMe0M', t: 'Preacher curl: the essentials' }),
  sa_pushdown: S('single arm triceps pushdown form', { id: 'YZngJdQ71k0', t: 'Single-arm pushdown: proper form', by: 'Jayd Harrison' }),
  legraise: S('hanging leg raise form', { id: 'Q_8No4kN3GE', t: 'Hanging leg raises, correctly' }),
};

export const POWER_VIDEOS = {
  punch: S('how to punch harder boxing technique', { id: 'lRd_2lut-ms', t: 'How to punch hard with maximum power' }, { id: 'qzRxO3sU_og', t: '4 tips to punch harder' }),
  kick: S('how to kick harder muay thai', { id: 'ncTuByPAMTI', t: 'Round kick power through rotation' }, { id: '0GdqOJgdgMs', t: '4 common Thai kick mistakes' }),
};

/** Keyed by the skill ids in data/ski.ts. */
export const SKI_VIDEOS: Record<string, VidSet> = {
  all: S('intermediate skiing technique tips', { id: 'MSEf4sScL4c', t: 'Intermediate ski transformation', by: 'Graham Bell, Olympic skier' }),
  // form
  stance: S('ski stance balance not leaning back', { id: 'LWnRtzmlB0Y', t: 'Don\'t lean forward, do this instead' }, { id: '4e_Q4Lhqz-o', t: 'Stop skiing in the back of your boot' }),
  outside: S('how to balance on the outside ski', { id: 'OlvED-0gtm4', t: 'How to balance on the outside ski' }, { id: 'TXiYti5hoYE', t: 'Weighting the outside ski', by: 'Pam Fletcher' }),
  parallel: S('improve parallel turns skiing intermediate', { id: 'jHuJEqZx-mA', t: 'Two keys to parallel skiing' }, { id: 'RIMiiOy2LKA', t: '4 drills for parallel turns', by: 'BASI Level 4 instructor' }),
  shape: S('round ski turns turn shape', { id: 'ymI2Z_ZoImo', t: 'Phases of the turn' }, { id: 'UcdoSFql4G4', t: 'Round short turns on intermediate terrain' }),
  separation: S('upper lower body separation skiing', { id: 'sutoNhGGLvY', t: 'Ski better with separation' }, { id: 'jkX2_WmQ_-A', t: 'Upper and lower body separation' }),
  angles: S('ski angulation hip tutorial', { id: 'sHXmn8O26Bg', t: 'Hip + rib exercise for carving', by: 'Warren Smith Ski Academy' }),
  carve: S('how to carve on skis', { id: 'iK4ECXkwqMY', t: '4 steps to better carving' }, { id: 'LrmCNarCzIY', t: 'How to carve on skis' }),
  poles: S('pole plant skiing tutorial', { id: 'qzDMHfZclg8', t: 'The basic pole plant' }, { id: 'Ut-jaUT7dpE', t: 'How to pole plant' }),
  // harder snow
  short: S('short turns skiing drill', { id: 'pY8z1hTeG0w', t: 'Short-turn pole plant drill' }, { id: 'k1UaOzz5BRQ', t: 'Pivot slip to short turn' }),
  steep: S('how to ski steep slopes red runs', { id: 'D-obX6CuyyM', t: 'Fix leaning back on red and black runs' }, { id: 'fO5FKZ9EZ4w', t: 'How to ski steep slopes' }),
  ice: S('how to ski on ice', { id: 'rGnEC3FRB4U', t: 'How to ski on ice' }),
  moguls: S('how to ski moguls', { id: 'ZPRMb9_RVXA', t: 'Mogul basics' }, { id: '5zvQdIeY7QY', t: 'How to stay in balance in bumps' }),
  powder: S('how to ski powder', { id: '2wgCx69k6KM', t: 'How to ski powder', by: 'Stomp It Tutorials' }),
  // shins and boots
  ankle: S('skiing ankle flex shin pressure', { id: '7SlXmDZnpwY', t: 'Improve ankle flex for better control' }, { id: '-wiRIH59q3U', t: 'Ankle flex is essential' }),
  buckle: S('how to buckle ski boots properly', { id: 'cb23npAnJDc', t: 'How to buckle up properly' }, { id: 'PtFYPrmO_LM', t: 'Dos and don\'ts of putting on ski boots' }),
  bootfit: S('ski boots too big heel lift boot fitter', { id: '7t0a6fYwZLw', t: 'Why your heels lift in your boots' }, { id: 'WZx4GYLS5FE', t: 'Ski boot shell test' }, { id: 'bX2NUkdggkw', t: 'Boot flex explained' }),
  // drills
  press: S('ski ankle flex drill shin pressure', { id: 'F1W9cVb4K7I', t: 'Ankle flex development for skiers', by: 'Warren Smith Ski Academy' }),
  tailhops: S('tail hops ski drill fore aft balance', { id: 'L_Xp7zVHnP0', t: 'Activating the ankles: fore-aft balance' }),
  steps: S('thousand steps ski drill', { id: 'YWwfI52HCBM', t: 'Thousand steps exercise' }, { id: 'e-zBNdpbS5g', t: 'Thousand step ski drill' }),
  stork: S('stork turns ski drill', { id: 'RSfK6s74mjk', t: 'Stork turns', by: 'NZ ski instructors (NZSIA)' }, { id: '_779n-4l9ug', t: 'Fun ski drills: stork' }),
  touch: S('touch outside boot ski drill', { id: 'h-fEP1iNOto', t: 'Touching the outside boot' }),
  javelin: S('javelin turns ski drill', { id: 'tlf52ScupXk', t: 'Javelin turns', by: 'NZ ski instructors (NZSIA)' }, { id: 'AqY3njpOnmw', t: 'Javelin turns drill' }),
  inside: S('inside leg parallel turns ski drill', { id: 'NFZJ8OgPsHw', t: 'Inside leg activity for parallel turns' }),
  garlands: S('garlands ski drill', { id: 'MmOgErx4pho', t: 'Garlands drill' }),
  hockey: S('hockey stop skiing tutorial', { id: 'JCXnitjaxSc', t: 'Parallel turns: the hockey stop drill' }, { id: 'd4T7wQ05FDE', t: 'The hockey stop + mistakes to avoid' }),
  pivot: S('pivot slips ski drill', { id: 'ZO6Urzoqc48', t: 'Pivot slips', by: 'NZ ski instructors (NZSIA)' }),
  rails: S('railroad track turns ski drill', { id: 'ZU7Lkyrk5cU', t: 'Carving exercise: rolling the ankles' }),
  poledrag: S('drag poles ski drill', { id: 'LB_xgISl6q4', t: 'Drag poles ski drill' }),
  outrigger: S('outrigger ski drill angulation', { id: 'mdLKN4U2Aig', t: 'Outrigger drill (angulation)' }),
  hopturns: S('hop turns skiing', { id: 'USIV0U_52wI', t: 'Pump up your skiing with hop turns', by: 'PSIA-AASI' }, { id: 'cBGBumcD7Dg', t: 'How to make hop turns' }),
  kneewall: S('knee to wall ankle mobility', { id: 'ElrpduJn92Y', t: 'Knee to wall for ankle mobility' }),
  bootflex: S('ski boot flex exercise at home', { id: 'g1gYg-Y4iJQ', t: 'Ski prep: ankle flexion' }),
  boxsquat: S('single leg squat to box', { id: '3-ZE3O7qlw8', t: 'Single-leg squat to box, step by step' }),
  bound: S('lateral bound stick landing', { id: 'gVOcVNQ6h5U', t: 'Lateral bound to stick' }),
  wallsit: S('wall sit form', { id: 'JaZNYM3zAP0', t: 'How to do a wall sit' }),
};
