/*
 * The ONE daily intake target, used by the Gym's "Eat today" card, the Fuel log and the AI calorie page.
 * RECOMP since 2026-12-20 (owner's spec): 3,100 kcal and 180g protein (180-200), fat 80g (70-90), carbs the rest;
 * +300 kcal on a kickboxing day or a home bag day. Every 2+ weeks the weigh-ins can move the base by 150 kcal,
 * stored as steps in gymforge_recomp_steps (synced): losing faster than 0.35 kg/week on the 14-day trend → +150;
 * weight flat for 4 weeks AND waist not down → −150 (needs a waist in Physique); never below 2,800. "Lifts going
 * backwards 2 weeks running → +150" is a button on the Recomp check, because the app can't judge that fairly.
 * Plus "what to eat now", keyed to what the app actually knows — the time, whether today is kickboxing, and whether
 * a workout is in progress or finished today. He trains in the afternoon, so lunch is the pre-workout meal.
 */
import { weeklyRate, weighins, physique, TOO_FAST, FLAT } from '../components/BulkCheck';
import { BREAKFAST, LUNCH, DINNER, SNACKS } from '../data/bulkPlan';
import { loadActive, loadHistory } from './workouts';
import { isMini } from '../data/gymPlan';
import { localDay, isKickboxingDay, nextSession } from './cycle';
import type { Macros } from './types';

export const BASE_KCAL = 3100;
export const FLOOR_KCAL = 2800;
export const PROTEIN = 180;
const FAT = 80;
const KICKBOXING_EXTRA = 300;
const BAG_EXTRA = 300;
/** The recomp started here; the first automatic step can come 14 days later. */
export const RECOMP_START = '2026-12-20';
const STEPS = 'gymforge_recomp_steps';
export type Step = { d: string; kcal: number; why: string };

const read = <T,>(k: string, f: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : f; } catch { return f; } };
const dayNum = (s: string) => new Date(s + 'T00:00:00').getTime() / 86400000;

export const recompSteps = (): Step[] => read<Step[]>(STEPS, []);
export function saveSteps(steps: Step[]) { try { localStorage.setItem(STEPS, JSON.stringify(steps)); } catch { /* quota */ } }
const baseFrom = (steps: Step[]) => Math.max(FLOOR_KCAL, BASE_KCAL + steps.reduce((a, x) => a + x.kcal, 0));

/** Waist change per month over the last 3-5 weeks of Physique entries, or null without two waists 21+ days apart. */
export function waistChange(): { perMonth: number; days: number } | null {
  const w = physique().filter(m => m.waist > 0).sort((a, b) => a.date.localeCompare(b.date));
  if (w.length < 2) return null;
  const last = w[w.length - 1];
  const base = [...w].reverse().find(x => dayNum(last.date) - dayNum(x.date) >= 21);
  if (!base) return null;
  const days = dayNum(last.date) - dayNum(base.date);
  return { perMonth: ((last.waist - base.waist) / days) * 30, days };
}

/** What the weigh-ins say now, and whether a step is due (14+ days since the last step or the start). */
export function recompVerdict(now = new Date()): { kcal: number; why?: string; due: boolean } {
  const steps = recompSteps();
  const since = dayNum(localDay(now)) - dayNum(steps.length ? steps[steps.length - 1].d : RECOMP_START);
  const pts = weighins();
  const r14 = weeklyRate(pts, 14), r28 = weeklyRate(pts, 28);
  if (r14 && !Number.isNaN(r14.rate) && r14.rate < TOO_FAST) return { kcal: 150, why: 'losing faster than 0.35kg a week', due: since >= 14 };
  const waist = waistChange();
  if (r28 && !Number.isNaN(r28.rate) && r28.span >= 24 && r28.rate >= FLAT && waist && waist.perMonth > -0.3)
    return { kcal: -150, why: 'weight flat and waist not down for 4 weeks', due: since >= 28 && baseFrom(steps) - 150 >= FLOOR_KCAL };
  return { kcal: 0, due: false };
}

/** The base after any due step is recorded. Idempotent: a step is written at most once per period. */
function recompBase(now = new Date()): number {
  const v = recompVerdict(now);
  if (v.kcal && v.due) {
    const steps = recompSteps();
    if (!steps.some(x => x.d === localDay(now))) saveSteps([...steps, { d: localDay(now), kcal: v.kcal, why: v.why! }]);
  }
  return baseFrom(recompSteps());
}

export function dailyTarget(now = new Date()): { kcal: number; protein: number; notes: string[] } {
  const notes: string[] = [];
  let kcal = recompBase(now);
  if (kcal !== BASE_KCAL) notes.push(`recomp base ${kcal.toLocaleString('en-GB')} (${kcal > BASE_KCAL ? '+' : ''}${kcal - BASE_KCAL} from your check-ins)`);
  if (isKickboxingDay(now)) { kcal += KICKBOXING_EXTRA; notes.push(`kickboxing +${KICKBOXING_EXTRA}`); }
  // The home bag session burns roughly 300-400 kcal; eat most of it back so the deficit stays small.
  else if (loadActive()?.sess === 'bag' || loadHistory().some(w => w.d === localDay(now) && w.sess === 'bag')) { kcal += BAG_EXTRA; notes.push(`home bag session +${BAG_EXTRA}`); }
  return { kcal, protein: PROTEIN, notes };
}

/** The same target as Macros, for the Fuel log and the AI page. */
export function targetMacros(now = new Date()): Macros {
  const t = dailyTarget(now);
  return { calories: t.kcal, protein: t.protein, fat: FAT, carbs: Math.round((t.kcal - t.protein * 4 - FAT * 9) / 4) };
}

/** What the Fuel log says has been eaten today, if anything has been logged. */
export function eatenToday(): { kcal: number; protein: number } | null {
  const saved = read<{ savedAnalysis?: { totals?: { calories?: number; protein?: number } } } | null>(`gymforge_food_${new Date().toISOString().split('T')[0]}`, null);
  const t = saved?.savedAnalysis?.totals;
  return t && typeof t.calories === 'number' ? { kcal: Math.round(t.calories), protein: Math.round(t.protein ?? 0) } : null;
}

/** Share of the day's food you would expect to have eaten by now: 7am → 10pm, linear. */
export const dayFraction = (now = new Date()) => Math.min(1, Math.max(0, (now.getHours() + now.getMinutes() / 60 - 7) / 15));

export function eatNow(now = new Date()): { title: string; text: string } {
  const h = now.getHours() + now.getMinutes() / 60;
  const pick = <T extends { name: string }>(xs: T[]) => xs[now.getDate() % xs.length].name;
  // The ankle and neck routines are not training for food purposes.
  const a = loadActive();
  const active = a && !isMini(a.sess) ? a : null;
  const finished = loadHistory().find(w => w.d === localDay(now) && !isMini(w.sess));

  if (active) return { title: 'Mid-workout', text: 'Water between sets. Straight after: 40g+ protein and carbs — a shake and a bagel is fine.' };
  if (finished && now.getTime() - finished.end < 2 * 3600 * 1000) return { title: 'Post-workout — eat within 2 hours', text: `40g+ protein and plenty of carbs: ${pick(DINNER)}, or a shake and ${SNACKS.find(s => s.id === 'S5')?.name ?? 'a bagel'}.` };
  if (h >= 21.5) return { title: 'Before bed', text: 'Slow protein overnight: 250g Greek yoghurt or cottage cheese, with some berries.' };
  if (h < 10) return { title: 'Breakfast', text: `40g+ protein to start the day: ${pick(BREAKFAST)}.` };
  if (isKickboxingDay(now)) {
    if (h < 17) return { title: 'Kickboxing today', text: `2-3 hours before class: carbs + protein, low fat — ${pick(LUNCH)}. 30-60 min before: a banana.` };
    return { title: 'After class', text: `40g+ protein and carbs: ${pick(DINNER)} — plus the Berry Yoghurt Shake (the +300 for a kickboxing day).` };
  }
  // He trains in the afternoon (said 2026-12-22): lunch is the pre-workout meal. A rest day in the rotation skips this.
  const liftingDay = !finished && !nextSession(now).rest;
  if (liftingDay && h < 18) return { title: 'Training this afternoon — lunch 1-2 hours before', text: `Carbs + lean protein, low fat and fibre: ${pick(LUNCH)}, or a bagel with honey and a yoghurt. 30 min before: a banana.` };
  if (h < 15) return { title: 'Lunch', text: `${pick(LUNCH)}.` };
  if (h < 18) return { title: 'Snack', text: `Keep protein coming every 3-4 hours: ${pick(SNACKS)}.` };
  return { title: 'Dinner', text: `${pick(DINNER)}.` };
}
