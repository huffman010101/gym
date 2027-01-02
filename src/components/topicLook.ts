import {
  Activity, AlertTriangle, Apple, Axe, Ban, Banknote, BarChart3, BedDouble, BookOpen, Brain, Building2, CalendarDays, Camera, CandlestickChart, Clock, CloudSun, Code2, Coins, Compass, Crosshair, Dumbbell, Eye, FileText, Flame, Flag,
  Footprints, Gauge, GraduationCap, Hand, Handshake, Headphones, Heart, HeartPulse, Landmark, Laugh, Lightbulb, ListChecks, Map, Medal, MessageCircle, Mic2, Moon, Move, PenLine, Percent, PiggyBank, Pill, Receipt, RefreshCw,
  Repeat, Rocket, Scale, Scissors, Shield, Shirt, ShoppingBag, ShoppingCart, Smartphone, Smile, Sparkles, SprayCan, Stethoscope, Sun, Target, Timer, TrendingUp, Trophy, Users, Video, Wind, Zap, type LucideIcon,
} from 'lucide-react';
import type { Sets } from './Body';

/** What a card shows when it is not given a picture: the muscles it is about, if it is about muscles, and always an icon. First match wins. */
export interface Look { icon: LucideIcon; body?: { side: 'front' | 'back'; crop: 'torso' | 'legs'; sets: Sets } }
const LEGS = (sets: Sets, side: 'front' | 'back' = 'front') => ({ side, crop: 'legs' as const, sets });
const TOP = (sets: Sets, side: 'front' | 'back' = 'front') => ({ side, crop: 'torso' as const, sets });

const TABLE: [RegExp, LucideIcon, Look['body']?][] = [
  [/^neck\b/i, Dumbbell, TOP({ traps: 3 }, 'back')],
  [/body fat %|abs, fat loss/i, Flame, TOP({ abs: 3 })],
  [/gaining weight/i, TrendingUp, TOP({ chest: 3, front_delts: 3, biceps: 3 })],
  [/acceleration|sprint mechanics/i, Zap, LEGS({ glutes: 3, hamstrings: 3, calves: 3 }, 'back')],
  [/stamina|repeat sprints/i, HeartPulse, LEGS({ quads: 3, calves: 3 })],
  [/change of direction/i, Move, LEGS({ quads: 3, adductors: 3 })],
  [/^ankles|your ankle/i, Footprints, LEGS({ calves: 3 }, 'back')],
  [/heading & phys|use your body in a duel|defending phys/i, Shield, TOP({ traps: 3, mid_back: 3, lats: 3, rear_delts: 3 }, 'back')],
  [/aerial|needs from the gym/i, Dumbbell, LEGS({ quads: 3, calves: 3, glutes: 3 })],
  [/fitness you can do/i, Activity, LEGS({ quads: 3, hamstrings: 3 })],
  [/under the bar|train for muscle|evidence$/i, Dumbbell, TOP({ chest: 3, front_delts: 3, side_delts: 3, biceps: 3, abs: 3 })],
  [/hip escape|^bridge$|hips that reach/i, Move, LEGS({ glutes: 3, hamstrings: 3 }, 'back')],
  [/double leg|single leg|sprawl|heavy on top/i, Shield, LEGS({ quads: 3, adductors: 3 })],
  [/body lock|rear naked|guillotine|clinch/i, Hand, TOP({ lats: 3, mid_back: 3, rear_delts: 3 }, 'back')],
  [/^being solid/i, Shield, TOP({ abs: 3, traps: 3, forearms: 3 })],

  [/layering|complimented|parfum|put it on|bottle|decants|storage|test properly/i, SprayCan], [/keep your word|boundaries/i, Handshake], [/slow down/i, Timer], [/warm first|make people like/i, Smile], [/scared thing|fear|exposure/i, Flame], [/do not need it|grounded/i, Compass], [/the vessel|look after/i, HeartPulse], [/introductions|active/i, MessageCircle], [/silent signals/i, Eye],
  [/red flag|ignore|doesn't work|ruins your|not to|traps|why most brands|silent killer|stop sign/i, AlertTriangle], [/medical|checked|nhs|blood/i, Stethoscope], [/morning|sun|tanning|first hour/i, Sun], [/night|last hour|sleep|bed\b/i, Moon],
  [/jaw|face|mewing|symmetry|eyes|brows|notice/i, Eye], [/lips|teeth|smile/i, Smile], [/cutting|cut —|scissors|beard|hair|scalp|styling/i, Scissors], [/colour|glow|skin|retinol|tretinoin/i, Sparkles],
  [/wardrobe|wear|\bfit —|style/i, Shirt], [/photo|instagram|model/i, Camera], [/shopping|grocer|decants/i, ShoppingCart], [/food|eating|diet|debloat|diet/i, Apple], [/supplement|before you train|vitamin/i, Pill], [/hormone|wood|testosterone/i, Activity], [/bone/i, HeartPulse],
  [/video edit|content|hirevue|video/i, Video], [/copywrit|writing|cv &|notes/i, PenLine], [/coding|ai apps/i, Code2], [/sales|closing|customers/i, Handshake], [/trades & phys/i, Axe], [/freelanc|online/i, Smartphone], [/e-commerce|brand|drop/i, ShoppingBag], [/agency|business plan|central bank|who controls/i, Building2],
  [/validate|test/i, ListChecks], [/legal|self assessment|payslip|tax|insurance/i, Receipt], [/step 1|pick the right/i, Compass], [/90|week|schedule|12-week/i, CalendarDays], [/isa|pension|saving/i, PiggyBank], [/invest|freedom|growth|what it becomes|markets/i, TrendingUp], [/fees|\brates|inflation|dividend|\bgains/i, Percent], [/student loan|uni\b|headstart|book/i, GraduationCap],
  [/chart|candle|structure|fair value|order block|order types|premium|technical analysis/i, CandlestickChart], [/liquidity|risk|position sizing|verdict|honest/i, Scale], [/journal|code|core|rules/i, BookOpen], [/indicator|economy|fundamental/i, BarChart3], [/money|pricing/i, Coins],
  [/wall|first touch|ball mastery|weak foot|dribbl|cone|skill move|named/i, Footprints], [/finish|shoot|striking|penalt|striker|free kick|corner|crosshair/i, Crosshair], [/winger|fullback|run|sprint|speed|footwork/i, Zap], [/centre-back|defen|guard|cover|escape|protect|street/i, Shield], [/mid\b|mid \(|passing|position|tactic|reading the glass|scanning/i, Map], [/throw|hand|grip/i, Hand], [/half-time|20 minutes|minute|warm-up|timer/i, Timer], [/after the match|recover|comeback/i, RefreshCw], [/stretch|mobility|hips|sweep/i, Move],
  [/serve|smash|vibora|bandeja|volley|lob|forehand|backhand|spin/i, Target], [/deliberate|practice|repeat|drill/i, Repeat], [/pro\b|trophy|win/i, Trophy], [/game intelligence|scan|brain|remember|learning|mind|stoic|thought|deep work/i, Brain],
  [/against someone/i, Users], [/listen/i, Headphones], [/conversation|say|text|talk|chat/i, MessageCircle], [/voice|self-talk|interview/i, Mic2], [/humour|banter|fun/i, Laugh], [/status|known|people|girls|mate|club|group|friends/i, Users], [/rejection|nerves|unbothered|frame|confidence|comes from/i, Flame], [/date|girlfriend|heart|emotion|intimacy|interest|kiss/i, Heart], [/meditat|breath|calm|present/i, Wind], [/quit|change|changing/i, Flag],
  [/go up|progress|max|harder|ceiling/i, Gauge], [/sets|reps/i, Repeat], [/run it/i, ListChecks], [/sport reaction|reflex/i, Zap], [/application|form/i, FileText], [/bank|lever/i, Landmark], [/weather|season/i, CloudSun], [/rest|tired/i, BedDouble], [/start|launch/i, Rocket], [/time|when/i, Clock], [/medal|standard/i, Medal], [/cash|pay/i, Banknote], [/never|stop/i, Ban],
];
const cache = new globalThis.Map<string, Look>();
export function topicLook(title: string): Look {
  let l = cache.get(title);
  if (!l) { const r = TABLE.find(([re]) => re.test(title)); l = { icon: r?.[1] ?? Lightbulb, body: r?.[2] }; cache.set(title, l); }
  return l;
}
