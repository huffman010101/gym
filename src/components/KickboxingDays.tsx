import { useState } from 'react';
import { DOW_NAMES, onKbBreak, kickboxingDays, setKickboxingDays, kickboxingType, setKickboxingType, type KbType } from '../lib/cycle';

/*
 * Pick your kickboxing days (group + 1-to-1) and, per day, technique or sparring (gymforge_kickboxing_days and
 * gymforge_kickboxing_types, synced). The type shows in the week (Home's day strip, Command). The gym cycle keeps
 * leg sessions off them and the day before, today's session shows Kickboxing, and Eat today adds 300 kcal on them.
 * None picked = on a break: the cycle runs on its own. The planned break ends by itself (KB_RETURN in cycle.ts).
 */
export default function KickboxingDays({ onChange }: { onChange?: () => void }) {
  const [days, setDays] = useState<number[]>(kickboxingDays);
  const [, bump] = useState(0);
  const setType = (d: number, t: KbType) => { setKickboxingType(d, t); bump(x => x + 1); onChange?.(); };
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
      {!days.length && <p className="text-[11px] text-gray-500 mt-1.5">{onKbBreak() ? 'On a break. Tuesday technique switches itself on from 20 January — tap a day only if that changes.' : 'None picked — on a break. Tap your class days when you go back.'}</p>}
      {order.filter(d => days.includes(d)).map(d => (
        <div key={d} className="flex items-center gap-1.5 mt-1.5" data-testid={`kb-type-${d}`}>
          <span className="text-[11px] font-bold text-gray-400 w-9">{DOW_NAMES[d]}</span>
          {(['technique', 'sparring'] as KbType[]).map(t => (
            <button key={t} onClick={() => setType(d, t)} aria-pressed={kickboxingType(d) === t}
              className={`flex-1 py-1 rounded-lg text-[11px] font-bold border capitalize ${kickboxingType(d) === t ? 'bg-red-500/20 border-red-400/50 text-red-100' : 'border-white/10 text-gray-500'}`}>
              {t}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
