import { useState } from 'react';
import { ChevronDown, Target } from 'lucide-react';
import { STRENGTH_TARGETS } from '../data/gymPlan';
import { exerciseHistory, epley } from '../lib/workouts';
import { latestBodyweight } from './LiftTracker';

/*
 * Track → Lifts & weight: the 2-3 year strength targets (STRENGTH_TARGETS) as bars. Progress = best estimated
 * max ever logged (Epley, bodyweight added on pull-ups) over the target's, so a 4-rep set and a 6-rep set both
 * count. The farmer carry compares kg per hand on the best set that reached 40m (shorter sets scale down).
 */

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, ''));
const round25 = (n: number) => Math.round(n / 2.5) * 2.5;

export function strengthProgress(bw: number) {
  return STRENGTH_TARGETS.map(t => {
    const goalKg = t.kg ?? round25(bw * (t.bw ?? 0));
    const hist = exerciseHistory(t.id);
    const sets = hist.flatMap(e => (e.sets?.length ? e.sets : [{ kg: e.kg, reps: e.reps }]));
    let pct = 0;
    let best = '';
    if (t.id === 'farmer') {
      const top = sets.reduce<{ kg: number; reps: number } | null>((b, s) => (!b || s.kg * Math.min(1, s.reps / 40) > b.kg * Math.min(1, b.reps / 40) ? s : b), null);
      if (top) { pct = (top.kg * Math.min(1, top.reps / 40)) / goalKg; best = `${fmt(top.kg)}kg × ${top.reps}m`; }
    } else {
      const add = t.id === 'pullup' ? bw : 0;
      const top = sets.reduce<{ kg: number; reps: number } | null>((b, s) => (!b || epley(s.kg + add, s.reps) > epley(b.kg + add, b.reps) ? s : b), null);
      // Pull-up: compare the added part of the estimated max, or bodyweight alone would read as most of the way there.
      if (top) { pct = (epley(top.kg + add, top.reps) - add) / (epley(goalKg + add, t.reps) - add); best = `${fmt(top.kg)}kg × ${top.reps}`; }
    }
    return { ...t, goalKg, pct: Math.min(100, Math.round(pct * 100)), best };
  });
}

export default function StrengthTargets() {
  const [open, setOpen] = useState(false);
  const bw = latestBodyweight() ?? 80;
  const rows = strengthProgress(bw);
  const logged = rows.filter(r => r.best);
  const avg = logged.length ? Math.round(logged.reduce((t, r) => t + r.pct, 0) / logged.length) : 0;
  return (
    <div className="bg-[#111] border border-white/10 rounded-2xl" data-testid="strength-targets">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center gap-3 p-4 text-left">
        <Target size={18} className="text-orange-300 flex-shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="block font-bold text-gray-100">Strength targets — 2-3 years out</span>
          <span className="block text-[11px] text-gray-500">{logged.length ? `${avg}% of the way on average across ${logged.length} logged lift${logged.length > 1 ? 's' : ''}` : 'Log the main lifts to see how far each is from its target'}</span>
        </span>
        <ChevronDown size={16} className={`text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className="px-4 pb-4 space-y-2.5">
        {rows.map(r => (
          <div key={r.id} data-target={r.id}>
            <div className="flex justify-between gap-3 text-[12px]">
              <span className="text-gray-200 font-semibold truncate">{r.label}</span>
              <span className="text-gray-500 flex-shrink-0 tabular-nums">{r.best ? `${r.pct}%` : '—'}</span>
            </div>
            <div className="h-2 rounded-full bg-white/5 mt-1 overflow-hidden">
              <div className={`h-full rounded-full ${r.pct >= 100 ? 'bg-emerald-400' : 'bg-orange-400/80'}`} style={{ width: `${r.pct}%` }} />
            </div>
            {open && (
              <p className="text-[11px] text-gray-500 mt-1">
                Target {fmt(r.goalKg)}kg × {r.reps}{r.id === 'farmer' ? 'm' : ''} · {r.unit} · {r.best ? `best so far ${r.best}${r.id === 'pullup' ? ' added' : ''}` : 'not logged yet'}
              </p>
            )}
          </div>
        ))}
        {open && (
          <p className="text-[11px] text-gray-500 leading-relaxed pt-1">
            Bodyweight targets use your latest weigh-in ({fmt(bw)}kg). Year one moves fast; after that ~10-20% a year on the main lifts,
            so these are 2-3 years of the plan, not a few months. You get there one rep at a time: the grey numbers in each workout are the next step.
          </p>
        )}
      </div>
    </div>
  );
}
