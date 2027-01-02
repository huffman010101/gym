import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import Body, { VIEW, MUSCLE_NAME, doneSets, type Sets } from './Body';
import { SPLIT, SESSION_NAME, type Next, type Sess } from '../lib/cycle';
import { sessionSets, weeklySets } from '../lib/planCheck';
import { sessionById, plannedSets, type Muscle } from '../data/gymPlan';

/*
 * Summit look: the seven-day rotation as cards with the muscles each day trains lit up, and a front-and-back figure
 * under them for the day you tap, the whole round, or what you really did in the last 7 days.
 */
const count = (s: Sess) => { const e = sessionById(s)!.exercises.filter(x => x.progression !== 'none'); return `${e.length} lifts · ${e.reduce((t, x) => t + plannedSets(x), 0)} sets`; };

export default function Rotation({ next, onSlot, finishedToday }: { next: Next; onSlot: number; finishedToday: boolean }) {
  const [pick, setPick] = useState(onSlot);
  const [mode, setMode] = useState<'day' | 'round' | 'done'>('day');
  const row = useRef<HTMLOListElement>(null);
  useEffect(() => { setPick(onSlot); }, [onSlot]);
  // Bring today's card into view. Sideways only, so the page never jumps.
  useEffect(() => {
    const el = row.current?.children[onSlot] as HTMLElement | undefined;
    if (row.current && el) row.current.scrollLeft = el.offsetLeft - row.current.offsetLeft - 16;
  }, [onSlot]);

  const day = SPLIT[pick];
  const sets: Sets = mode === 'round' ? weeklySets() : mode === 'done' ? doneSets(7) : day === 'rest' ? {} : sessionSets(day);
  const list = (Object.entries(sets) as [Muscle, number][]).filter(([m, n]) => n > 0 && MUSCLE_NAME[m]).sort((a, b) => b[1] - a[1]);
  const top = Math.max(10, ...list.map(x => x[1]));
  const tag = next.doneToday && !finishedToday ? 'Today' : next.rest ? (next.doneToday ? 'Tomorrow' : 'Today') : 'Next';

  return (
    <>
      <ol ref={row} className="flex gap-2.5 mt-3 -mx-4 px-4 overflow-x-auto scrollbar-hide" aria-label="Day 1 Push, Day 2 Pull, Day 3 Shoulders, Day 4 Legs, Day 5 rest, Day 6 Chest, Back and Arms, Day 7 rest">
        {SPLIT.map((c, i) => {
          const done = next.doneSlots.includes(i), on = i === onSlot, v = c === 'rest' ? { side: 'front' as const, crop: 'torso' as const } : VIEW[c];
          return (
            <li key={i} data-step={i} className="flex-shrink-0">
              <button onClick={() => { setPick(i); setMode('day'); }} aria-pressed={mode === 'day' && pick === i} data-on={on || undefined} className="smt-day-card">
                <span className="flex items-center justify-between w-full text-[12px] font-semibold">
                  <span className={on ? 'text-cyan-200' : 'text-gray-500'}>Day {i + 1}</span>
                  {on ? <span className="text-cyan-200">{tag}</span> : done ? <Check size={14} strokeWidth={3} className="text-emerald-300" aria-label="Done" /> : null}
                </span>
                <span className="smt-wide block text-[13px] leading-tight text-white mt-1">{c === 'rest' ? 'Rest' : SESSION_NAME[c]}</span>
                <span className="block text-[11px] text-gray-400 mt-0.5">{c === 'rest' ? 'Neck routine, steps' : count(c)}</span>
                <Body side={v.side} crop={v.crop} sets={c === 'rest' ? {} : sessionSets(c)} className={`smt-day-fig ${c === 'rest' ? 'opacity-40' : ''}`} />
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-4" data-testid="muscles">
        <div className="tabbar smt-sub flex gap-1" role="group" aria-label="Muscles shown">
          {([['day', `Day ${pick + 1}`], ['round', 'Whole round'], ['done', 'Last 7 days']] as const).map(([id, l]) => (
            <button key={id} data-active={mode === id} aria-pressed={mode === id} onClick={() => setMode(id)} className="px-3 py-2">{l}</button>
          ))}
        </div>
        <div className="sm:flex sm:items-center sm:gap-6">
          <div className="flex justify-center gap-2 sm:flex-shrink-0">
            {(['front', 'back'] as const).map(s => <Body key={s} side={s} sets={sets} full={mode === 'day' ? 3 : 8} className="w-[46%] max-w-[178px] h-auto" label={`Muscles trained, ${s}`} />)}
          </div>
          {list.length ? (
            <ul className="mt-3 sm:mt-0 sm:flex-1 grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-2" data-testid="muscle-bars">
              {list.map(([m, n]) => (
                <li key={m}>
                  <span className="flex justify-between text-[12px]"><span className="text-gray-300">{MUSCLE_NAME[m]}</span><span className="text-gray-400 tabular-nums">{Math.round(n * 10) / 10}</span></span>
                  <span className="block h-1.5 rounded-full bg-white/[0.08] mt-1 overflow-hidden"><span className="block h-full rounded-full bg-cyan-500" style={{ width: `${(n / top) * 100}%` }} /></span>
                </li>
              ))}
            </ul>
          ) : <p className="text-[13px] text-gray-400 text-center sm:text-left mt-2">{mode === 'done' ? 'Nothing logged in the last 7 days. Finish a workout and it lights up here.' : 'Rest day. Nothing to train: the 8-minute neck routine and your steps.'}</p>}
        </div>
        {list.length > 0 && <p className="text-[12px] text-gray-500 mt-2.5">Sets per muscle. The main muscle counts 1, a helper counts half and shows paler.</p>}
      </div>
    </>
  );
}
