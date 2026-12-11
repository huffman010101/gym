import { useState } from 'react';
import { ChevronDown, Trash2, Trophy } from 'lucide-react';
import { sessName } from '../lib/cycle';
import { loadHistory, deleteWorkout, volume, duration, type SavedWorkout, type SavedEx } from '../lib/workouts';

/* Gym → Track → History: every finished workout, newest first. Tap one for its sets. */

const fmt = (n?: number) => (n === undefined ? '' : Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));
const u = (e: SavedEx) => (e.unit === 'm' || e.unit === 's' ? e.unit : '');
const setText = (e: SavedEx) => e.sets.map(s => (e.log === 'kg' ? `${fmt(s.kg)}×${fmt(s.reps)}${u(e)}` : e.log === 'reps' ? `${fmt(s.reps)}${u(e)}` : '✓')).join(', ');

function Card({ w, onDelete }: { w: SavedWorkout; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const sets = w.ex.reduce((t, e) => t + e.sets.length, 0);
  const date = new Date(w.start).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  return (
    <div className="bg-[#111] border border-white/8 rounded-2xl overflow-hidden" data-workout={w.id}>
      <button onClick={() => setOpen(o => !o)} className="w-full text-left px-4 py-3 flex items-center gap-3">
        <span className="flex-1 min-w-0">
          <span className="block font-bold text-gray-100">{sessName(w.sess)} <span className="text-[11px] font-normal text-gray-500">· {date}</span></span>
          <span className="block text-[11px] text-gray-500 mt-0.5">
            {duration(w.end - w.start)} · {Math.round(volume(w)).toLocaleString()} kg · {sets} sets
            {w.prs.length > 0 && <span className="text-amber-300 font-semibold"> · {w.prs.length} new best{w.prs.length > 1 ? 's' : ''}</span>}
          </span>
        </span>
        <ChevronDown size={15} className={`text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-3 space-y-1.5">
          {w.prs.map(p => <p key={p} className="text-xs text-amber-200 flex items-center gap-1.5"><Trophy size={12} /> {p}</p>)}
          {w.ex.map(e => (
            <p key={e.id} className="text-xs text-gray-400 leading-relaxed"><span className="text-gray-200 font-semibold">{e.name}</span> · {setText(e)}</p>
          ))}
          <button onClick={onDelete} className="mt-1 text-[11px] text-gray-600 hover:text-red-300 inline-flex items-center gap-1"><Trash2 size={11} /> Delete this workout</button>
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
        <Card key={w.id} w={w} onDelete={() => { if (window.confirm('Delete this workout from history? Lifts already in the tracker stay there.')) { deleteWorkout(w.id); setList(loadHistory()); } }} />
      ))}
    </div>
  );
}
