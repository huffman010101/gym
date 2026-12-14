import { useState } from 'react';
import { DOW_NAMES, kickboxingDays, setKickboxingDays } from '../lib/cycle';

/*
 * Pick your kickboxing days (group + 1-to-1). Stored in gymforge_kickboxing_days (synced). The gym cycle keeps
 * leg sessions off them and the day before, today's session shows Kickboxing, and Eat today adds 500 kcal on them.
 * None picked = on a break: the cycle runs on its own.
 */
export default function KickboxingDays({ onChange }: { onChange?: () => void }) {
  const [days, setDays] = useState<number[]>(kickboxingDays);
  const order = [1, 2, 3, 4, 5, 6, 0];
  const toggle = (d: number) => {
    const next = days.includes(d) ? days.filter(x => x !== d) : [...days, d];
    setDays(next); setKickboxingDays(next); onChange?.();
  };
  return (
    <div data-testid="kb-days">
      <p className="text-[11px] font-bold text-gray-400 mb-1.5">Your kickboxing days (group + 1-to-1)</p>
      <div className="flex gap-1">
        {order.map(d => (
          <button key={d} onClick={() => toggle(d)} aria-pressed={days.includes(d)}
            className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold border ${days.includes(d) ? 'bg-red-500/20 border-red-400/50 text-red-100' : 'border-white/10 text-gray-500'}`}>
            {DOW_NAMES[d]}
          </button>
        ))}
      </div>
      {!days.length && <p className="text-[11px] text-gray-500 mt-1.5">None picked — on a break. Tap your class days when you go back.</p>}
    </div>
  );
}
