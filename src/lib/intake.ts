/*
 * The ONE daily intake target, used by the Gym's "Eat today" card, the Fuel log and the AI
 * calorie page: the meal plan's 3,400 kcal and 180g protein, +500 kcal on kickboxing day,
 * nudged ±150 kcal by the weigh-in trend (the same 0.125-0.25 kg/week window BulkCheck uses —
 * the plan's "under 0.25kg in 2 weeks → +150, over 0.5kg → −150").
 * Plus "what to eat now", keyed to what the app actually knows — the time, whether today is
 * kickboxing, and whether a workout is in progress or finished today. It cannot know when
 * he trains, so pre-workout advice is worded "1-2 hours before".
 */
import { weeklyRate, LOW, HIGH } from '../components/BulkCheck';
import { BREAKFAST, LUNCH, DINNER, SNACKS } from '../data/bulkPlan';
import { loadActive, loadHistory } from './workouts';
import { localDay, isKickboxingDay } from './cycle';
import type { Macros } from './types';

export const BASE_KCAL = 3400;
export const PROTEIN = 180;
const FAT = 80;
const KICKBOXING_EXTRA = 500;
const BAG_EXTRA = 300;

const read = <T,>(k: string, f: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : f; } catch { return f; } };

/** Weigh-in trend → calorie nudge. */
function trendAdjust(): { kcal: number; why?: string } {
  const own = read<{ d: string; kg: number }[]>('gymforge_weighins', []);
  const phys = read<{ date: string; weight: number }[]>('gymforge_body_metrics', []).filter(m => m.weight > 0).map(m => ({ d: m.date, kg: m.weight }));
  const byDay: Record<string, { d: string; kg: number }> = {};
  for (const p of [...phys, ...own]) byDay[p.d] = p;
  const r = weeklyRate(Object.values(byDay));
  if (!r || Number.isNaN(r.rate)) return { kcal: 0 };
  if (r.rate < LOW) return { kcal: 150, why: 'not gaining enough, +150' };
  if (r.rate > HIGH) return { kcal: -150, why: 'gaining too fast, −150' };
  return { kcal: 0, why: 'weight trend on track' };
}

export function dailyTarget(now = new Date()): { kcal: number; protein: number; notes: string[] } {
  const notes: string[] = [];
  let kcal = BASE_KCAL;
  if (isKickboxingDay(now)) { kcal += KICKBOXING_EXTRA; notes.push(`kickboxing +${KICKBOXING_EXTRA}`); }
  // The home bag session burns roughly 300-400 kcal in 40 minutes; on a bulk, eat it back.
  else if (loadActive()?.sess === 'bag' || loadHistory().some(w => w.d === localDay(now) && w.sess === 'bag')) { kcal += BAG_EXTRA; notes.push(`home bag session +${BAG_EXTRA}`); }
  const t = trendAdjust();
  kcal += t.kcal;
  if (t.why) notes.push(t.why);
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
  const dow = now.getDay();
  const pick = <T extends { name: string }>(xs: T[]) => xs[now.getDate() % xs.length].name;
  // The ankle routine is not training for food purposes.
  const a = loadActive();
  const active = a && a.sess !== 'ankle' ? a : null;
  const finished = loadHistory().find(w => w.d === localDay(now) && w.sess !== 'ankle');

  if (active) return { title: 'Mid-workout', text: 'Water between sets. Straight after: 40g+ protein and carbs — a shake and a bagel is fine.' };
  if (finished && now.getTime() - finished.end < 2 * 3600 * 1000) return { title: 'Post-workout — eat within 2 hours', text: `40g+ protein and plenty of carbs: ${pick(DINNER)}, or a shake and ${SNACKS.find(s => s.id === 'S5')?.name ?? 'a bagel'}.` };
  if (h >= 21.5) return { title: 'Before bed', text: 'Slow protein overnight: 250g Greek yoghurt or cottage cheese, with some berries.' };
  if (h < 10) return { title: 'Breakfast', text: `40g+ protein to start the day: ${pick(BREAKFAST)}.` };
  if (isKickboxingDay(now)) {
    if (h < 17) return { title: 'Kickboxing today', text: `2-3 hours before class: carbs + protein, low fat — ${pick(LUNCH)}. 30-60 min before: a banana.` };
    return { title: 'After class', text: `40g+ protein and carbs: ${pick(DINNER)} — plus the extra shake on a kickboxing day.` };
  }
  const liftingDay = dow !== 0 && !finished; // the cycle can land on any day but Sunday
  if (liftingDay && h < 20) return { title: 'Training today? 1-2 hours before', text: `Carbs + lean protein, low fat and fibre: ${pick(LUNCH)}, or a bagel with honey and a yoghurt. 30 min before: a banana.` };
  if (h < 15) return { title: 'Lunch', text: `${pick(LUNCH)}.` };
  if (h < 18) return { title: 'Snack', text: `Keep protein coming every 3-4 hours: ${pick(SNACKS)}.` };
  return { title: 'Dinner', text: `${pick(DINNER)}.` };
}
