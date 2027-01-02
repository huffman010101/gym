import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ChevronRight, Crosshair, Ruler, Zap, AlertTriangle, Clock, Dumbbell } from 'lucide-react';
import { STRIKES, COMBOS, strikeById, type Strike, type StrikeKind, type Combo } from '../data/strikes';
import { FIGHT_MUSCLE, type MuscleId } from '../lib/fighter/muscles';
import { STRIKE_VIDEOS } from '../data/videos';
import { Sheet, SheetNav } from './Deck';
import FightView from './FightView';
import StrikePic from './StrikePic';
import Videos from './Video';

/* Combat → Every strike: a card per strike with the muscles it uses lit, and a sheet with the move in 3D and a coach. */

const KINDS: { id: StrikeKind | 'combo'; label: string; line: string }[] = [
  { id: 'punch', label: 'Punches', line: 'Right hand leads, left hand is the power. Numbers are what a coach calls.' },
  { id: 'kick', label: 'Kicks', line: 'The hip turns over and the leg follows. Your left leg is the liver side.' },
  { id: 'close', label: 'Close range', line: 'Knees and elbows. Check your class allows them: most kickboxing bans elbows.' },
  { id: 'defence', label: 'Defence', line: 'Every one ends with a counter.' },
  { id: 'combo', label: 'Combos', line: 'Easy to hard. Own one before you add the next.' },
];

function Muscles({ lit }: { lit: Strike['lit'] }) {
  const l = (Object.entries(lit) as [MuscleId, number][]).sort((a, b) => b[1] - a[1]);
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Muscles used">
      {l.map(([m, v]) => <li key={m} className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-2.5 py-1 text-[12px] text-gray-200"><span className="w-2 h-2 rounded-full bg-cyan-500" style={{ opacity: .35 + v * .65 }} />{FIGHT_MUSCLE[m]}</li>)}
    </ul>
  );
}

function Fact({ icon: I, t, d, warn }: { icon: typeof Zap; t: string; d: string; warn?: boolean }) {
  return (
    <div className="deck-point">
      <p className={`flex items-center gap-1.5 text-[13px] font-semibold ${warn ? 'text-amber-300' : 'text-cyan-300'}`}><I size={14} /> {t}</p>
      <p className="text-[14px] text-gray-200 leading-relaxed mt-1">{d}</p>
    </div>
  );
}

/** The full page for one strike. `go` opens another one in place. */
export function StrikeSheet({ id, onClose, go, goCombo }: { id: string; onClose: () => void; go: (id: string) => void; goCombo?: (i: number) => void }) {
  const s = strikeById(id)!, same = STRIKES.filter(x => x.kind === s.kind), i = same.indexOf(s), next = same[i + 1];
  const used = COMBOS.map((c, k) => [c, k] as const).filter(([c]) => c.ids.includes(id));
  return (
    <Sheet title={s.name} onClose={onClose} nav={<SheetNav i={i} n={same.length} go={k => go(same[k].id)} />}>
      <div className="px-5">
        <h2 className="deck-h">{s.n && <span className="text-cyan-400 mr-2">{s.n}</span>}{s.name}</h2>
        <p className="text-[15px] text-gray-300 leading-snug mt-1.5">{s.line}</p>
      </div>
      <FightView key={id} ids={[id]} steps={s.steps} />
      <div className="px-4 mt-4 space-y-2.5">
        <div className="rounded-2xl bg-cyan-500/15 px-4 py-3.5"><p className="text-[12px] font-semibold text-cyan-200">Think</p><p className="smt-wide text-[17px] text-white leading-snug mt-0.5">{s.key}</p></div>
        <div className="grid grid-cols-2 gap-2.5">
          <Fact icon={Crosshair} t={s.kind === 'defence' ? 'What happens' : 'Lands on'} d={s.lands} />
          <Fact icon={Ruler} t="Range" d={{ Long: 'Long: arm or leg at full reach', Middle: 'Middle: one step in', Close: 'Close: forearm distance' }[s.range]} />
        </div>
        <div className="deck-point"><p className="text-[13px] font-semibold text-gray-300 mb-2">Muscles doing the work</p><Muscles lit={s.lit} /></div>
        <div className="pt-2"><h3 className="text-[17px] font-bold text-white mb-2">Watch a coach throw it</h3><Videos set={STRIKE_VIDEOS[id]} mirror /></div>
        <h3 className="text-[17px] font-bold text-white pt-3">Make it work</h3>
        <Fact icon={Zap} t={s.kind === 'defence' ? 'Make it count' : 'Where the power is'} d={s.power} />
        <Fact icon={AlertTriangle} t="Common mistake" d={s.fault} warn />
        <Fact icon={Clock} t="When to use it" d={s.when} />
        <Fact icon={Dumbbell} t="Drill" d={s.drill} />
        {s.more?.map(([t, d]) => <div key={t} className="deck-point"><p className="text-[14px] font-semibold text-white">{t}</p><p className="text-[14px] text-gray-300 leading-relaxed mt-0.5">{d}</p></div>)}
        {goCombo && used.length > 0 && (
          <div className="pt-3">
            <h3 className="text-[17px] font-bold text-white mb-2">Use it in</h3>
            <div className="space-y-2">{used.map(([c, k]) => <ComboRow key={c.name} c={c} onOpen={() => goCombo(k)} />)}</div>
          </div>
        )}
        <p className="text-[12px] text-gray-500 leading-relaxed pt-1">The figure shows the shape, the order and the target, southpaw like you, against a left-foot-forward opponent. It is a model, so use the coach for the fine detail.</p>
      </div>
      {next && <button onClick={() => go(next.id)} className="deck-next mx-4 mt-5"><span><span className="block text-[12px] text-gray-400">Next</span><span className="block text-[15px] font-semibold text-white">{next.name}</span></span><ChevronRight size={20} className="text-cyan-300" /></button>}
    </Sheet>
  );
}

function ComboRow({ c, onOpen }: { c: Combo; onOpen: () => void }) {
  return (
    <button onClick={onOpen} data-combo={c.name} className="combo-row">
      <span className="flex -space-x-7 flex-shrink-0 pr-1">{c.ids.slice(0, 4).map((x, i) => <StrikePic key={i} id={x} className="w-[74px]" />)}</span>
      <span className="min-w-0 flex-1 text-right"><span className="smt-wide block text-[14px] text-white leading-tight">{c.name}</span><span className="block text-[13px] text-cyan-300 font-semibold mt-1">{c.call}</span></span>
    </button>
  );
}

function ComboSheet({ i, onClose, go, goStrike }: { i: number; onClose: () => void; go: (i: number) => void; goStrike: (id: string) => void }) {
  const c = COMBOS[i], next = COMBOS[i + 1];
  return (
    <Sheet title={c.name} onClose={onClose} nav={<SheetNav i={i} n={COMBOS.length} go={go} />}>
      <div className="px-5"><h2 className="deck-h">{c.name}</h2><p className="smt-wide text-[17px] text-cyan-300 mt-1.5">{c.call}</p></div>
      <FightView key={c.name} ids={c.ids} />
      <div className="px-4 mt-4 space-y-2.5">
        <div className="deck-point"><p className="text-[13px] font-semibold text-cyan-300">Why it works</p><p className="text-[15px] text-gray-100 leading-relaxed mt-1">{c.why}</p></div>
        <div className="deck-point"><p className="text-[13px] font-semibold text-cyan-300">Learn it</p><p className="text-[14px] text-gray-200 leading-relaxed mt-1">10 slow in the air, 10 at half power on the bag, then one 3-minute round of only this. Step out after the last shot every time.</p></div>
        <h3 className="text-[17px] font-bold text-white pt-2">Each part</h3>
        <div className="grid grid-cols-2 gap-2.5">{[...new Set(c.ids)].map(x => <StrikeCard key={x} s={strikeById(x)!} onOpen={() => goStrike(x)} />)}</div>
      </div>
      {next && <button onClick={() => go(i + 1)} className="deck-next mx-4 mt-5"><span><span className="block text-[12px] text-gray-400">Next</span><span className="block text-[15px] font-semibold text-white">{next.name}</span></span><ChevronRight size={20} className="text-cyan-300" /></button>}
    </Sheet>
  );
}

export function StrikeCard({ s, onOpen }: { s: Strike; onOpen: () => void }) {
  return (
    <button onClick={onOpen} data-strike={s.id} className="strike-card">
      <span className="flex items-baseline gap-1.5 w-full"><span className="smt-wide text-[15px] leading-tight text-white flex-1 text-left">{s.name}</span>{s.n && <span className="text-[13px] font-bold text-cyan-300">{s.n}</span>}</span>
      <span className="block text-left text-[12px] text-gray-400 leading-snug mt-0.5">{s.lands}</span>
      <StrikePic id={s.id} className="w-full mt-auto" />
    </button>
  );
}

/** Opens one strike's sheet on top of whatever is on screen. */
export function useStrikeSheet() {
  const [id, setId] = useState<string | null>(null);
  return { open: setId, sheet: id ? <StrikeSheet id={id} onClose={() => setId(null)} go={setId} /> : null };
}

/** `?s=<strike>` opens that strike, `?kind=<group>` its group; both are used once, then taken off the address. */
export default function Strikes() {
  const [params, setParams] = useSearchParams(), start = params.get('s'), filter = params.get('kind');
  const [kind, setKind] = useState<(typeof KINDS)[number]['id']>(() => KINDS.find(k => k.id === filter)?.id ?? strikeById(start ?? '')?.kind ?? 'punch');
  const [id, setId] = useState<string | null>(null), [combo, setCombo] = useState<number | null>(null);
  useEffect(() => {
    if (!start && !filter) return;
    const s = strikeById(start ?? ''), g = KINDS.find(x => x.id === (filter ?? s?.kind));
    if (g) setKind(g.id);
    if (s) setId(s.id);
    setParams(p => { p.delete('s'); p.delete('kind'); return p; }, { replace: true });
  }, [start, filter, setParams]);
  const k = KINDS.find(x => x.id === kind)!, list = STRIKES.filter(s => s.kind === kind);
  return (
    <div data-testid="strikes">
      <div className="tabbar smt-sub flex gap-1 overflow-x-auto scrollbar-hide" role="group" aria-label="Kind of strike">
        {KINDS.map(x => <button key={x.id} data-active={kind === x.id} aria-pressed={kind === x.id} onClick={() => setKind(x.id)} className="px-3 py-2 flex-shrink-0">{x.label}</button>)}
      </div>
      <p className="text-[13px] text-gray-400 leading-snug mb-3">{k.line}</p>
      {kind === 'combo'
        ? <div className="space-y-2">{COMBOS.map((c, i) => <ComboRow key={c.name} c={c} onOpen={() => setCombo(i)} />)}</div>
        : <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">{list.map(s => <StrikeCard key={s.id} s={s} onOpen={() => setId(s.id)} />)}</div>}
      {id && <StrikeSheet id={id} onClose={() => setId(null)} go={setId} goCombo={i => { setId(null); setCombo(i); }} />}
      {combo !== null && !id && <ComboSheet i={combo} onClose={() => setCombo(null)} go={setCombo} goStrike={x => { setCombo(null); setId(x); }} />}
    </div>
  );
}
