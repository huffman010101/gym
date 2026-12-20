import { useState } from 'react';
import { Scale, Trash2 } from 'lucide-react';
import { recompVerdict, waistChange, recompSteps, saveSteps, BASE_KCAL, FLOOR_KCAL, type Step } from '../lib/intake';

/*
 * Gym → Track: quick morning weigh-ins (gymforge_weighins, synced) plus any weights and waists logged in Physique.
 * Since 2026-12-20 the owner is on a RECOMP (gain muscle while losing fat), so this is the recomp check: the
 * 14-day weight trend and the 4-week waist change turn into one instruction, and intake.ts applies the same rules
 * to Eat today as stored ±150 kcal steps (gymforge_recomp_steps).
 */

const K = 'gymforge_weighins';
type W = { d: string; kg: number };

// kg per week. Recomp target: flat to −0.25. Losing faster than 0.35 (14-day trend) → +150 kcal.
// Flat (or up) for 4 weeks AND waist not down → −150. FLAT = the 28-day slope at or above −0.1.
export const TOO_FAST = -0.35, TARGET_LOW = -0.25, FLAT = -0.1;

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dayNum = (s: string) => new Date(s + 'T00:00:00').getTime() / 86400000;

export function physique(): { date: string; weight: number; waist: number }[] {
  try { return JSON.parse(localStorage.getItem('gymforge_body_metrics') || '[]'); } catch { return []; }
}

/** Every weigh-in: quick ones win over Physique on days that have both. */
export function weighins(): W[] {
  let own: W[] = [];
  try { own = JSON.parse(localStorage.getItem(K) || '[]'); } catch { /* none */ }
  return [
    ...own,
    ...physique().filter(m => m.weight > 0 && !own.some(w => w.d === m.date)).map(m => ({ d: m.date, kg: m.weight })),
  ].sort((a, b) => a.d.localeCompare(b.d));
}

/** Least-squares slope in kg/week over the last `days` days (needs 4 weigh-ins over 10+ days), or null without data. */
export function weeklyRate(points: W[], days = 28): { rate: number; avg7: number; n: number; span: number } | null {
  if (!points.length) return null;
  const end = Math.max(...points.map(p => dayNum(p.d)));
  const win = points.filter(p => dayNum(p.d) >= end - days);
  const span = win.length ? end - Math.min(...win.map(p => dayNum(p.d))) : 0;
  const last7 = points.filter(p => dayNum(p.d) > end - 7);
  const avg7 = last7.reduce((a, p) => a + p.kg, 0) / (last7.length || 1);
  if (win.length < 4 || span < 10) return { rate: NaN, avg7, n: win.length, span };
  const xs = win.map(p => dayNum(p.d)), ys = win.map(p => p.kg);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0, den = 0;
  xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
  return { rate: den ? (num / den) * 7 : 0, avg7, n: win.length, span };
}

export default function BulkCheck() {
  const [own, setOwn] = useState<W[]>(() => { try { return JSON.parse(localStorage.getItem(K) || '[]'); } catch { return []; } });
  const [kg, setKg] = useState('');
  const persist = (next: W[]) => { setOwn(next); try { localStorage.setItem(K, JSON.stringify(next)); } catch { /* quota */ } };

  const log = () => {
    const v = parseFloat(kg);
    if (isNaN(v) || v < 30 || v > 250) return;
    persist([...own.filter(w => w.d !== today()), { d: today(), kg: v }].sort((a, b) => a.d.localeCompare(b.d)).slice(-120));
    setKg('');
  };

  const [steps, setStepsState] = useState<Step[]>(() => recompSteps());
  const setSteps = (next: Step[]) => { setStepsState(next); saveSteps(next); };
  const liftsBack = () => setSteps([...steps, { d: today(), kcal: 150, why: 'lifts going backwards 2 weeks running' }]);
  const base = Math.max(FLOOR_KCAL, BASE_KCAL + steps.reduce((a, x) => a + x.kcal, 0));
  const merged = weighins();
  const r = weeklyRate(merged, 14);
  const v = recompVerdict();
  const waist = waistChange();
  let verdict: { tone: string; title: string; text: string } | null = null;
  if (r && !isNaN(r.rate)) {
    if (v.kcal > 0) verdict = { tone: 'amber', title: 'Losing too fast — eat 150 more', text: `Faster than 0.35kg a week, some of what you lose is muscle. Eat today adds 150 kcal a day (from carbs) ${v.due ? 'from today' : 'at the next 2-week check'}.` };
    else if (v.kcal < 0) verdict = { tone: 'red', title: 'Stuck for 4 weeks — eat 150 less', text: `Weight flat and waist not down for 4 weeks. Eat today takes 150 kcal a day off (snacks first) ${v.due ? 'from today' : 'at the next check'} — never below 2,800.` };
    else if (r.rate > 0.1) verdict = { tone: 'amber', title: 'Weight going up', text: 'A recomp should hold or drop slowly. If your waist is also rising after 4 weeks, the app takes 150 kcal off.' };
    else verdict = { tone: 'emerald', title: 'On track', text: r.rate < TARGET_LOW ? 'Losing a little fast but inside the limit — keep protein at 180g+ and watch your lifts.' : 'Flat to −0.25kg a week is the recomp window. Change nothing; the waist and your lifts tell you it is working.' };
  }
  const waistNote = waist ? `Waist ${waist.perMonth >= 0 ? '+' : ''}${waist.perMonth.toFixed(1)}cm a month over the last ${waist.days} days — ${waist.perMonth < -0.3 ? 'going down: the recomp is working.' : 'not going down yet.'}` : 'Log your waist (at the belly button) in Physique every week — the app needs it to judge the recomp.';
  const tones: Record<string, string> = {
    amber: 'border-amber-400/40 bg-amber-500/[0.06] text-amber-100',
    red: 'border-red-400/40 bg-red-500/[0.06] text-red-100',
    emerald: 'border-emerald-400/40 bg-emerald-500/[0.06] text-emerald-100',
  };

  return (
    <div className="bg-[#111] border border-orange-500/30 rounded-2xl p-4 space-y-3" data-testid="bulk-check">
      <div>
        <h3 className="font-black text-orange-300 flex items-center gap-2"><Scale size={16} /> Recomp check</h3>
        <p className="text-xs text-gray-500 mt-0.5">Weigh yourself first thing, after the toilet, every morning. Maintenance is an estimate; the 14-day weight trend decides. Target: flat to −0.25kg a week, waist going down, lifts holding or rising.</p>
      </div>
      <div className="flex gap-2">
        <input inputMode="decimal" value={kg} onChange={e => setKg(e.target.value)} onKeyDown={e => e.key === 'Enter' && log()} placeholder="Morning weight (kg)"
          className="flex-1 min-w-0 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-100 outline-none focus:border-orange-400/50" aria-label="Morning weight" />
        <button onClick={log} disabled={!kg} className="rounded-xl px-4 text-sm font-hud font-bold uppercase tracking-wider border border-orange-300/40 text-orange-100 bg-orange-400/10 disabled:opacity-35">Log</button>
      </div>

      {r && (
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-lg bg-black/30 py-2">
            <p className="font-hud text-lg font-bold text-gray-100">{r.avg7.toFixed(1)}kg</p>
            <p className="text-[10px] uppercase tracking-wider text-gray-500">7-day average</p>
          </div>
          <div className="rounded-lg bg-black/30 py-2">
            <p className="font-hud text-lg font-bold text-gray-100">{isNaN(r.rate) ? '—' : `${r.rate >= 0 ? '+' : ''}${r.rate.toFixed(2)}`}</p>
            <p className="text-[10px] uppercase tracking-wider text-gray-500">kg per week (14 days)</p>
          </div>
        </div>
      )}
      {verdict ? (
        <div className={`border rounded-xl px-3 py-2.5 ${tones[verdict.tone]}`}>
          <p className="text-sm font-bold">{verdict.title}</p>
          <p className="text-xs opacity-85 leading-relaxed mt-0.5">{verdict.text}</p>
        </div>
      ) : (
        <p className="text-xs text-gray-500">Needs 4 weigh-ins over at least 10 days{r ? ` — you have ${r.n}` : ''}. Target: flat to −0.25kg a week.</p>
      )}
      {waistNote && <p className="text-xs text-gray-300 border-l-2 border-orange-400/40 pl-2.5">{waistNote}</p>}

      <div className="rounded-xl bg-black/30 px-3 py-2.5 space-y-1.5" data-testid="recomp-base">
        <p className="text-xs text-gray-300"><span className="font-bold text-gray-100">Eat today base: {base.toLocaleString('en-GB')} kcal</span> · started at 3,100 (estimated ~250-350 under maintenance), never below 2,800.</p>
        {steps.map((x, i) => (
          <p key={x.d + i} className="flex items-center justify-between text-[11px] text-gray-400">
            <span>{x.d.slice(5)} · {x.kcal > 0 ? '+' : ''}{x.kcal} · {x.why}</span>
            <button onClick={() => setSteps(steps.filter((_, j) => j !== i))} className="p-0.5 text-gray-600 hover:text-red-300" aria-label={`Undo ${x.d} step`}><Trash2 size={10} /></button>
          </p>
        ))}
        <button onClick={liftsBack} disabled={steps.some(x => x.d === today())} className="text-[11px] font-semibold text-orange-200 underline underline-offset-2 disabled:opacity-40">
          Lifts going backwards 2 weeks running? Add 150 kcal a day
        </button>
      </div>

      {own.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {[...own].reverse().slice(0, 8).map(w => (
            <span key={w.d} className="inline-flex items-center gap-1 text-[11px] text-gray-400 bg-black/30 rounded-full pl-2.5 pr-1 py-0.5">
              {w.d.slice(5)} · {w.kg}
              <button onClick={() => persist(own.filter(x => x.d !== w.d))} className="p-0.5 text-gray-600 hover:text-red-300" aria-label={`Delete ${w.d}`}><Trash2 size={10} /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
