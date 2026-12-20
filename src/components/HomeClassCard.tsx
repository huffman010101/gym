import { useState } from 'react';
import { ChevronDown, Swords } from 'lucide-react';
import { HOME_CLASSES, SOUTHPAW_KEY, STANCE_NOTE, BAG_SETUP, STRIKE_TECH, strikesIn, currentClass, setClass, type ClassRound } from '../data/homeClass';

/** Step-by-step technique for every strike the round calls (southpaw), behind a tap. */
function RoundTechnique({ r, startOpen = false }: { r: ClassRound; startOpen?: boolean }) {
  const keys = strikesIn(r);
  const [open, setOpen] = useState(startOpen);
  if (!keys.length) return null;
  return (
    <div className="mt-2" data-testid="round-technique">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-2 text-left rounded-lg bg-white/[0.05] px-2.5 py-1.5" aria-expanded={open}>
        <span className="text-[11px] font-bold text-sky-200">How to throw them: <span className="font-semibold text-gray-300">{keys.map(k => STRIKE_TECH[k].name.replace(/ \(.*\)$/, '')).join(' · ')}</span></span>
        <ChevronDown size={13} className={`text-sky-200 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-1.5 space-y-2.5">
          {keys.map(k => { const t = STRIKE_TECH[k]; return (
            <div key={k} className="rounded-lg border border-white/[0.06] px-2.5 py-2">
              <p className="text-[12px] font-black text-white">{t.name}</p>
              <ol className="mt-1 space-y-0.5 list-decimal list-inside">
                {t.steps.map(st => <li key={st} className="text-[11.5px] text-gray-300 leading-snug">{st}</li>)}
              </ol>
              {t.power !== '—' && <p className="text-[11px] text-gray-400 leading-snug mt-1"><span className="text-orange-300/90 font-semibold">Power: </span>{t.power}</p>}
              <p className="text-[11px] text-gray-400 leading-snug mt-0.5"><span className="text-amber-300/90 font-semibold">Fault: </span>{t.fault}</p>
            </div>
          ); })}
          <p className="text-[10.5px] text-gray-500">Power, speed and drills for every strike: Combat → Every strike.</p>
        </div>
      )}
    </div>
  );
}

/** One round's script: title, the combos as chips, the cue, the usual fault and how to throw each strike. */
export function RoundScript({ label, r, active }: { label: string; r: ClassRound; active?: boolean }) {
  return (
    <div className={`rounded-xl px-3 py-2.5 ${active ? 'bg-red-500/15 border border-red-400/40' : 'bg-black/25'}`} data-testid="round-script">
      <p className="text-[10px] font-black uppercase tracking-wider text-orange-300/90">{label} · {r.title}</p>
      <div className="flex flex-wrap gap-1.5 mt-1.5">
        {r.combos.map(c => <span key={c} className="text-[12px] font-semibold text-white bg-white/[0.07] rounded-lg px-2 py-1 leading-snug">{c}</span>)}
      </div>
      <p className="text-[11px] text-gray-300 leading-relaxed mt-1.5"><span className="text-emerald-300/90 font-semibold">Look for: </span>{r.cue}</p>
      <p className="text-[11px] text-gray-400 leading-relaxed mt-0.5"><span className="text-amber-300/90 font-semibold">Fault: </span>{r.fault}</p>
      <RoundTechnique r={r} />
    </div>
  );
}

/**
 * Tonight's home class: which of the four, the brief, what to watch all session, the southpaw number key and every
 * round's script. `locked` (inside a workout) shows the workout's class without the picker.
 */
export default function HomeClassCard({ cls, locked, startOpen = false }: { cls?: number; locked?: boolean; startOpen?: boolean }) {
  const [pick, setPick] = useState(() => cls ?? currentClass());
  const [open, setOpen] = useState(startOpen);
  const [keyOpen, setKeyOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const c = HOME_CLASSES[pick] ?? HOME_CLASSES[0];
  const choose = (n: number) => { setPick(n); setClass(n); };
  return (
    <div className="rounded-2xl border border-red-400/25 bg-gradient-to-br from-red-500/[0.08] to-transparent p-3.5" data-testid="home-class">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-start gap-3 text-left" aria-expanded={open}>
        <span className="w-9 h-9 rounded-xl bg-red-500/15 text-red-200 flex items-center justify-center flex-shrink-0"><Swords size={17} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-black uppercase tracking-wider text-red-200/80">{locked ? 'Tonight\'s class' : 'Next class'} · {pick + 1} of {HOME_CLASSES.length}</span>
          <span className="block font-black text-white leading-snug">{c.name}</span>
          {!open && <span className="block text-[11px] text-gray-400 mt-0.5">Tap for every round's combos, what to look for and the faults.</span>}
        </span>
        <ChevronDown size={16} className={`text-gray-500 flex-shrink-0 mt-1 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {!locked && (
        <div className="flex gap-1.5 mt-2.5" role="tablist" aria-label="Pick a class">
          {HOME_CLASSES.map((_, i) => (
            <button key={i} role="tab" aria-selected={i === pick} onClick={() => choose(i)}
              className={`flex-1 rounded-lg py-1.5 text-[12px] font-black border ${i === pick ? 'bg-red-400 text-black border-red-300' : 'bg-white/[0.04] border-white/10 text-gray-400'}`}>{i + 1}</button>
          ))}
        </div>
      )}
      {open && (
        <div className="mt-3 space-y-2">
          <p className="text-[12px] text-gray-300 leading-relaxed">{c.brief}</p>
          <div className="rounded-xl bg-black/25 px-3 py-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1">Watch all session</p>
            {c.watch.map(x => <p key={x} className="text-[11px] text-gray-300 leading-relaxed">• {x}</p>)}
          </div>
          <button onClick={() => setKeyOpen(o => !o)} className="text-[11px] font-semibold text-orange-300 flex items-center gap-1" aria-expanded={keyOpen}>
            Southpaw number key <ChevronDown size={12} className={`transition-transform ${keyOpen ? 'rotate-180' : ''}`} />
          </button>
          {keyOpen && (
            <div className="rounded-xl bg-black/25 px-3 py-2 space-y-0.5" data-testid="southpaw-key">
              <p className="text-[11px] text-gray-400 leading-relaxed mb-1">{STANCE_NOTE}</p>
              {SOUTHPAW_KEY.map(([k, v]) => <p key={k} className="text-[11px] text-gray-300"><span className="font-bold text-white">{k}</span> = {v}</p>)}
            </div>
          )}
          <button onClick={() => setBagOpen(o => !o)} className="text-[11px] font-semibold text-orange-300 flex items-center gap-1" aria-expanded={bagOpen}>
            Your bag: set-up and targets <ChevronDown size={12} className={`transition-transform ${bagOpen ? 'rotate-180' : ''}`} />
          </button>
          {bagOpen && (
            <p className="rounded-xl bg-black/25 px-3 py-2 text-[11px] text-gray-300 leading-relaxed" data-testid="bag-setup">{BAG_SETUP}</p>
          )}
          {c.shadow.map((r, i) => <RoundScript key={`s${i}`} label={`Shadow round ${i + 1}`} r={r} />)}
          {c.bag.map((r, i) => <RoundScript key={`b${i}`} label={`Bag round ${i + 1}`} r={r} />)}
          <p className="text-[11px] text-gray-500 leading-relaxed">Finish the workout and the next class comes up. Four classes = the full block, then round again. Pick another with the numbers above.</p>
        </div>
      )}
    </div>
  );
}
