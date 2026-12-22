import { useState } from 'react';
import { ChevronDown, Pencil, Trash2, Trophy } from 'lucide-react';
import { sessName } from '../lib/cycle';
import { latestBodyweight } from './LiftTracker';
import { epley, loadHistory, deleteWorkout, editWorkout, num, volume, duration, type DoneSet, type SavedWorkout, type SavedEx } from '../lib/workouts';

/* Gym → Track → History: every finished workout, newest first. Tap one for its sets, to fix a wrong number, or to delete it. */

const fmt = (n?: number) => (n === undefined ? '' : Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));
const u = (e: SavedEx) => (e.unit === 'm' || e.unit === 's' ? e.unit : '');
const setText = (e: SavedEx) => e.sets.map(s => (e.log === 'kg' ? `${fmt(s.kg)}×${fmt(s.reps)}${u(e)}` : e.log === 'reps' ? `${fmt(s.reps)}${u(e)}` : '✓')).join(', ');

type Draft = Record<string, { kg: string; reps: string }[]>;

/** Fix the numbers of a finished workout. Clearing a set's reps removes it. */
function Editor({ w, onDone }: { w: SavedWorkout; onDone: () => void }) {
  const rows = w.ex.filter(e => e.log !== 'tick');
  const [d, setD] = useState<Draft>(() => Object.fromEntries(rows.map(e => [e.id, e.sets.map(s => ({ kg: fmt(s.kg), reps: fmt(s.reps) }))])));
  const [bad, setBad] = useState(false);
  const set = (id: string, i: number, k: 'kg' | 'reps', v: string) => setD(x => ({ ...x, [id]: x[id].map((s, j) => (j === i ? { ...s, [k]: v } : s)) }));
  const save = () => {
    const out: Record<string, DoneSet[]> = {};
    for (const e of rows) {
      out[e.id] = [];
      for (const s of d[e.id]) {
        if (!s.reps.trim()) continue;
        const kg = num(s.kg), reps = parseInt(s.reps, 10);
        if (!(reps > 0) || (e.log === 'kg' && kg === null)) { setBad(true); return; }
        out[e.id].push(e.log === 'kg' ? { kg: kg!, reps } : { reps });
      }
    }
    editWorkout(w.id, out, latestBodyweight() ?? 80);
    onDone();
  };
  const box = 'w-full min-w-0 bg-black/40 border border-white/10 rounded-lg px-1.5 py-1.5 text-sm text-center text-gray-100 outline-none focus:border-orange-400/60 tabular-nums';
  return (
    <div className="space-y-3" data-testid="edit-workout">
      {rows.map(e => (
        <div key={e.id}>
          <p className="text-xs font-semibold text-gray-200 mb-1">{e.name}</p>
          {d[e.id].map((s, i) => (
            <div key={i} className="grid grid-cols-[2.6rem_1fr_1fr] gap-2 items-center mb-1">
              <span className="text-[11px] text-gray-500">Set {i + 1}</span>
              {e.log === 'kg' ? <input inputMode="decimal" value={s.kg} onChange={ev => set(e.id, i, 'kg', ev.target.value)} aria-label={`${e.name} set ${i + 1} kg`} placeholder="kg" className={box} /> : <span />}
              <input inputMode="numeric" value={s.reps} onChange={ev => set(e.id, i, 'reps', ev.target.value)} aria-label={`${e.name} set ${i + 1} ${u(e) || 'reps'}`} placeholder={u(e) || 'reps'} className={box} />
            </div>
          ))}
        </div>
      ))}
      {bad && <p className="text-xs text-red-300" role="alert">One of those isn't a number. Fix it, or clear its reps to remove the set.</p>}
      <div className="flex gap-2">
        <button onClick={save} className="flex-1 rounded-xl py-2.5 text-sm font-black bg-emerald-500 text-black">Save changes</button>
        <button onClick={onDone} className="rounded-xl px-4 py-2.5 text-sm font-semibold border border-white/10 text-gray-300">Cancel</button>
      </div>
      <p className="text-[11px] text-gray-500">Kg on the left, reps on the right. Clear a set's reps to remove it. Next time's targets update straight away.</p>
    </div>
  );
}

/** The set with the best estimated max (or the most reps). */
const bestSet = (e: SavedEx) => {
  const b = [...e.sets].sort((x, y) => (e.log === 'kg' ? epley(y.kg ?? 0, y.reps ?? 0) - epley(x.kg ?? 0, x.reps ?? 0) : 0) || (y.reps ?? 0) - (x.reps ?? 0))[0];
  return b ? setText({ ...e, sets: [b] }).replace('×', e.log === 'kg' ? 'kg × ' : '×') : '';
};

function Card({ w, onDelete, onEdit }: { w: SavedWorkout; onDelete: () => void; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const sets = w.ex.reduce((t, e) => t + e.sets.length, 0);
  const date = new Date(w.start).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  return (
    <div className="bg-[#111] border border-white/8 rounded-2xl overflow-hidden" data-workout={w.id}>
      <button onClick={() => setOpen(o => !o)} className="w-full text-left px-4 py-3 flex items-center gap-3">
        <span className="flex-1 min-w-0">
          <span className="block font-bold text-[17px] text-gray-100">{sessName(w.sess)} <span className="text-[11px] font-normal text-gray-500">· {date}</span></span>
          <span className="block text-[11px] text-gray-500 mt-0.5">
            {duration(w.end - w.start)} · {Math.round(volume(w)).toLocaleString()} kg · {sets} sets
            {w.prs.length > 0 && <span className="text-amber-300 font-semibold"> · {w.prs.length} new best{w.prs.length > 1 ? 's' : ''}</span>}
          </span>
        </span>
        <ChevronDown size={15} className={`text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {!open && (
        <button onClick={() => setOpen(true)} tabIndex={-1} aria-hidden className="block w-full text-left px-4 pb-3" data-testid="history-lines">
          <span className="flex justify-between text-[11px] font-semibold text-gray-500 mb-1"><span>Exercise</span><span>Best set</span></span>
          {w.ex.filter(e => e.log !== 'tick').map(e => (
            <span key={e.id} className="flex justify-between gap-3 text-[13px] leading-6 text-gray-300">
              <span className="truncate">{e.sets.length} × {e.name.replace(/ \(.*\)$/, '')}</span>
              <span className="tabular-nums flex-shrink-0 text-gray-400">{bestSet(e)}</span>
            </span>
          ))}
        </button>
      )}
      {open && editing && <div className="px-4 pb-3"><Editor w={w} onDone={() => { setEditing(false); onEdit(); }} /></div>}
      {open && !editing && (
        <div className="px-4 pb-3 space-y-1.5">
          {w.prs.map(p => <p key={p} className="text-xs text-amber-200 flex items-center gap-1.5"><Trophy size={12} /> {p}</p>)}
          {w.ex.map(e => (
            <p key={e.id} className="text-xs text-gray-400 leading-relaxed"><span className="text-gray-200 font-semibold">{e.name}</span> · {setText(e)}</p>
          ))}
          <div className="flex gap-4">
            <button onClick={() => setEditing(true)} className="py-2 text-[12px] font-semibold text-orange-200 inline-flex items-center gap-1"><Pencil size={12} /> Fix a number</button>
            <button onClick={onDelete} className="py-2 text-[12px] text-gray-500 hover:text-red-300 inline-flex items-center gap-1"><Trash2 size={12} /> Delete this workout</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WorkoutHistory() {
  const [list, setList] = useState(loadHistory);
  const week = Date.now() - 7 * 86400000;
  const thisWeek = list.filter(w => w.start >= week);
  if (!list.length) return (
    <div className="bg-[#111] border border-white/8 rounded-2xl p-5 text-center" data-testid="history">
      <p className="font-bold text-gray-200">No workouts yet</p>
      <p className="text-xs text-gray-500 mt-1">Start one from a session card on the Plan. Finished workouts land here.</p>
    </div>
  );
  return (
    <div className="space-y-2" data-testid="history">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[['Last 7 days', String(thisWeek.length)], ['Volume, 7 days', `${Math.round(thisWeek.reduce((t, w) => t + volume(w), 0) / 1000 * 10) / 10}t`], ['All workouts', String(list.length)]].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-[#111] border border-white/8 py-2.5">
            <p className="font-hud text-lg font-bold text-orange-200">{v}</p>
            <p className="text-[10px] uppercase tracking-wider text-gray-500">{k}</p>
          </div>
        ))}
      </div>
      {list.map(w => (
        <Card key={w.id} w={w} onEdit={() => setList(loadHistory())} onDelete={() => { if (window.confirm('Delete this workout? Its lifts leave the tracker too, so next time goes back to the session before.')) { deleteWorkout(w.id); setList(loadHistory()); } }} />
      ))}
    </div>
  );
}
