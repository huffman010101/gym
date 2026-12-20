import { useState } from 'react';
import { CalendarDays, ChevronDown, Copy, Trophy } from 'lucide-react';
import { SESSIONS, EXTRAS, isExtra, type Ex } from '../data/gymPlan';
import { loadHistory, suggest, exerciseHistory, mmss } from '../lib/workouts';
import { latestBodyweight } from './LiftTracker';
import { localDay } from '../lib/cycle';

/*
 * This week's plan, rebuilt from the sessions you actually did. Every weighted exercise shows what you lifted
 * last time and what to lift this week (suggest(): the same numbers the workout pre-fills), with last week's
 * summary on top. It is computed on every open, so it is always current; the week turns over on Monday
 * (on Sunday it already shows the coming week, like the Home week goals). Copy gives the whole plan as text.
 */

const DAY = 86400000;
/** Monday 00:00 of the plan week: this week, or next week on a Sunday. */
function weekStart(now = new Date()): Date {
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  else d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}
const fmtDay = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const kg = (n: number) => (Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));

function target(e: Ex, bw: number) {
  const a = suggest(e, bw);
  if (!a) return null;
  const last = exerciseHistory(e.id)[0];
  // Per-set targets (the lowest set +1) when the tracker gives them, else one number for every set.
  const reps = a.perSet?.length ? a.perSet.join('/') : String(a.reps);
  const was = last ? `${kg(last.kg)} × ${last.sets?.length ? last.sets.map(x => x.reps).join('/') : last.reps}` : '';
  return { a, last, was, txt: `${e.bw ? '+' : ''}${a.kg}kg × ${reps}${e.unit === 'm' ? 'm' : ''}` };
}

export function lastWeek(now = new Date()) {
  const mon = weekStart(now);
  const from = localDay(new Date(mon.getTime() - 7 * DAY));
  const to = localDay(new Date(mon.getTime() - DAY));
  const ws = loadHistory().filter(w => w.d >= from && w.d <= to);
  const gym = ws.filter(w => !isExtra(w.sess));
  return { from, to, gym: gym.length, extra: ws.length - gym.length, prs: ws.flatMap(w => w.prs), names: gym.map(w => w.sess) };
}

export function weekPlanText(now = new Date()): string {
  const bw = latestBodyweight() ?? 80;
  const mon = weekStart(now);
  const lw = lastWeek(now);
  const lines = [`GYM PLAN: week of ${fmtDay(mon)} (from GymForge, built from your last sessions)`,
    `Last week: ${lw.gym} of 5 gym sessions${lw.extra ? `, ${lw.extra} home` : ''}${lw.prs.length ? `, ${lw.prs.length} new best${lw.prs.length > 1 ? 's' : ''}` : ''}.`,
    'Week: Mon Push > Tue Pull > Wed Legs > Thu Chest & Back > Fri Shoulders & Arms > weekend rest (Saturday = catch-up).', ''];
  for (const s of [...SESSIONS, ...EXTRAS]) {
    lines.push(s.name.toUpperCase());
    s.exercises.forEach((e, i) => {
      const t = target(e, bw);
      const was = t?.was ? ` (last: ${t.was})` : '';
      lines.push(`${i + 1}. ${e.superset ? `[${e.superset}] ` : ''}${e.name}: ${e.sets}${e.rest ? `, rest ${mmss(e.rest)}` : ''}${t ? ` - this week ${t.txt}${t.a.dir === 'up' ? ' UP' : t.a.dir === 'down' ? ' DOWN' : ''}${was}` : ''}`);
    });
    lines.push('');
  }
  return lines.join('\n').trim();
}

export default function WeekPlan() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState('');
  const bw = latestBodyweight() ?? 80;
  const mon = weekStart();
  const lw = lastWeek();
  const rows = SESSIONS.map(s => ({ s, ex: s.exercises.map(e => ({ e, t: target(e, bw) })).filter(x => x.t) }));
  const ups = rows.reduce((n, r) => n + r.ex.filter(x => x.t!.a.dir === 'up').length, 0);
  const copy = async () => {
    try { await navigator.clipboard.writeText(weekPlanText()); setCopied('Copied — paste it anywhere.'); }
    catch { setCopied('Copy was blocked — try again.'); }
    setTimeout(() => setCopied(''), 2500);
  };
  return (
    <div className="rounded-[1.25rem] border border-white/[0.08] bg-[#16171f]/80 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)] overflow-hidden" data-testid="week-plan">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left" aria-expanded={open}>
        <span className="w-11 h-11 rounded-2xl bg-orange-500/15 text-orange-300 flex items-center justify-center flex-shrink-0"><CalendarDays size={20} /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-black text-white">This week's weights</span>
          <span className="block text-[11px] text-gray-400 mt-0.5">Week of {fmtDay(mon)} · built from your last sessions</span>
          <span className="block text-[11px] text-gray-500 mt-1 tabular-nums" data-testid="last-week">
            Last week: {lw.gym} of 5 sessions{lw.extra ? ` + ${lw.extra} home` : ''}{lw.prs.length ? ` · ${lw.prs.length} best${lw.prs.length > 1 ? 's' : ''}` : ''} · <span className={ups ? 'text-emerald-300 font-semibold' : ''}>{ups} weight{ups === 1 ? '' : 's'} up</span>
          </span>
        </span>
        <ChevronDown size={16} className={`text-gray-500 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-4">
          {lw.prs.length > 0 && <div className="mb-2.5 space-y-0.5">{lw.prs.map(p => <p key={p} className="text-[11px] text-amber-200 flex items-center gap-1.5"><Trophy size={11} /> {p}</p>)}</div>}
          <div className="space-y-3">
            {rows.map(({ s, ex }) => (
              <div key={s.id}>
                <p className="text-[11px] font-black uppercase tracking-wider text-orange-300/90 mb-1">{s.name}</p>
                <div className="rounded-xl bg-black/25 divide-y divide-white/5">
                  {!ex.length && <p className="px-3 py-1.5 text-[12px] text-gray-500">Nothing logged yet — your first {s.name} sets the weights.</p>}
                  {ex.map(({ e, t }) => (
                    <div key={e.id} className="px-3 py-1.5 flex items-baseline justify-between gap-3 text-[12px]">
                      <span className="min-w-0 text-gray-200 truncate">{e.name}</span>
                      <span className="flex-shrink-0 text-right tabular-nums">
                        <span className="text-gray-500 mr-1.5">{t!.was ? `${t!.was} →` : 'first time →'}</span>
                        <span className={`font-bold ${t!.a.dir === 'up' ? 'text-emerald-300' : t!.a.dir === 'down' ? 'text-amber-300' : 'text-white'}`}>{t!.txt}{t!.a.dir === 'up' ? ' ↑' : t!.a.dir === 'down' ? ' ↓' : ''}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-gray-500 mt-2.5 leading-relaxed">Left: your best set last time. Right: this week's target — the same numbers the workout pre-fills. It recalculates after every session and turns over each Monday.</p>
          <button onClick={copy} className="mt-2.5 w-full rounded-2xl py-2.5 text-[13px] font-black inline-flex items-center justify-center gap-2 bg-white/[0.07] border border-white/10 text-gray-100" data-testid="copy-week">
            <Copy size={14} /> Copy this week's full plan
          </button>
          {copied && <p className="text-[11px] text-emerald-300 mt-1.5 text-center" aria-live="polite">{copied}</p>}
        </div>
      )}
    </div>
  );
}
