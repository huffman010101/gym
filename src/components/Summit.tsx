import { useMemo, type ReactNode } from 'react';
import sky from '../assets/summit/sky.webp';
import peak from '../assets/summit/peak.webp';
import gym from '../assets/summit/gym.webp';
import mind from '../assets/summit/mind.webp';
import aura from '../assets/summit/aura.webp';
import money from '../assets/summit/money.webp';
import combat from '../assets/summit/combat.webp';
import football from '../assets/summit/football.webp';
import uni from '../assets/summit/uni.webp';
import padel from '../assets/summit/padel.webp';
import ski from '../assets/summit/ski.webp';
import { lockinLog } from './LockIn';
import { loggedSessions, localDay } from '../lib/cycle';

/*
 * The Summit look: the mountain on Home, a tinted picture per section, the year strip. All pictures were rendered
 * for this app (no stock photos, no logos) and are cached with the rest of it, so they show offline.
 */
const ART: Record<string, string> = {
  '/programs': gym, '/mind': mind, '/looksmax': aura, '/money': money, '/combat': combat, '/football': football, '/uni': uni, '/padel': padel, '/ski': ski,
  '/backtest': money, '/cheatsheet': mind, '/knowledge': uni, '/videonotes': uni,
};
export const artFor = (path: string): string | undefined => ART[path.split('?')[0]];

/** Width of each day name in the title face, in em (measured), so every one fills the screen without being cut. Sunday first. */
const DAY_EM = [5.43, 5.75, 6.14, 8.27, 7.21, 4.7, 7.02];

/** Home's top: today's name standing behind the mountain, then the greeting and what is next. */
export function SummitHero({ now, children }: { now: Date; children: ReactNode }) {
  const day = now.toLocaleDateString('en-GB', { weekday: 'long' });
  return (
    <section className="smt-hero" data-testid="summit-hero" style={{ ['--em' as string]: DAY_EM[now.getDay()] }}>
      <img src={sky} alt="" className="smt-sky" />
      <p className="smt-date">{now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <h1 className="smt-day">{day}</h1>
      <img src={peak} alt="" className="smt-peak" />
      <div className="smt-fade" />
      <div className="smt-body">{children}</div>
    </section>
  );
}

/** The year so far: one square a day, lit when a workout or a lock-in was logged. Nothing to tick. */
export function YearStrip() {
  const { year, cells, done, left, gymDays, lockDays } = useMemo(() => {
    const now = new Date(), y = now.getFullYear(), today = localDay(now);
    const gymSet = new Set(loggedSessions().map(x => x.d).filter(d => d.startsWith(`${y}-`)));
    const lockSet = new Set(Object.entries(lockinLog()).filter(([d, m]) => m > 0 && d.startsWith(`${y}-`)).map(([d]) => d));
    const first = (new Date(y, 0, 1).getDay() + 6) % 7;
    const out: { x: number; y: number; s: 'on' | 'off' | 'next' | 'today' }[] = [];
    for (let i = 0; ; i++) {
      const d = new Date(y, 0, 1 + i, 12);
      if (d.getFullYear() !== y) break;
      const k = localDay(d);
      out.push({ x: Math.floor((i + first) / 7), y: (i + first) % 7, s: gymSet.has(k) || lockSet.has(k) ? 'on' : k === today ? 'today' : k < today ? 'off' : 'next' });
    }
    const n = out.filter(c => c.s === 'next').length + 1; // today still counts, as in the panel above
    return { year: y, cells: out, left: n, done: Math.round(((out.length - n) / out.length) * 100), gymDays: gymSet.size, lockDays: lockSet.size };
  }, []);
  return (
    <div className="smt-year" data-testid="year-strip" style={{ backgroundImage: `linear-gradient(90deg, rgb(8 9 12 / 0.92) 20%, rgb(8 9 12 / 0.55)), url(${ski})` }}>
      <div className="flex items-end justify-between gap-3">
        <p className="smt-wide text-[30px] leading-none text-white">{year}</p>
        <p className="text-[13px] text-gray-300 tabular-nums">{done}% gone · {left} days left</p>
      </div>
      <svg viewBox="0 0 424 56" className="w-full mt-3" role="img" aria-label={`${gymDays} gym days and ${lockDays} lock-in days so far in ${year}`}>
        {cells.map((c, i) => <rect key={i} x={c.x * 8} y={c.y * 8} width="6.4" height="6.4" rx="1.6" style={{ fill: c.s === 'on' ? 'rgb(var(--a-400))' : c.s === 'next' ? 'rgb(255 255 255 / 0.07)' : 'rgb(255 255 255 / 0.2)', stroke: c.s === 'today' ? '#fff' : 'none' }} />)}
      </svg>
      <p className="text-[12px] text-gray-400 mt-2">{gymDays} gym {gymDays === 1 ? 'day' : 'days'} · {lockDays} lock-in {lockDays === 1 ? 'day' : 'days'}. A square lights up when you log either.</p>
    </div>
  );
}
