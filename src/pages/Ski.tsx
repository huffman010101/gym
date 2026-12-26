import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronRight, ExternalLink, Snowflake } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import { SectionHeader, TabBar, OneThing } from '../components/Hud';
import Videos from '../components/Video';
import { SKI_VIDEOS } from '../data/videos';
import {
  SKI_POINTS, SKI_FORM, SKI_TERRAIN, SHIN_POINTS, SHIN_TESTS, BOOT_STEPS, SHIN_ONSNOW, SHIN_BANG,
  DRILL_POINTS, SKI_DRILLS, SKI_FIXES, SKI_SAFETY, SKI_LINKS, type SkiSkill, type SkiDrill,
} from '../data/ski';
import { skiHidden, setSkiHidden } from '../lib/ski';

/* TEMPORARY section — see data/ski.ts. */

type Tab = 'form' | 'shins' | 'drills' | 'fix';
const TABS: { id: Tab; label: string }[] = [
  { id: 'form', label: 'Form' },
  { id: 'shins', label: 'Shins & boots' },
  { id: 'drills', label: 'Drills' },
  { id: 'fix', label: 'Fix it' },
];
/* v117's tab names, so old links still open. */
const OLD: Record<string, Tab> = { plan: 'form', skills: 'form', prep: 'fix' };
const readTab = (t: string | null): Tab | null => (t ? OLD[t] ?? TABS.find(x => x.id === t)?.id ?? null : null);

const CARD = 'bg-[#111] border border-white/8 rounded-2xl p-4';
const H3 = 'font-bold text-gray-100 text-[17px]';

function Block({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div className="bg-[#111] border border-white/8 rounded-2xl p-4">
      <h3 className="font-bold text-gray-100 mb-3 text-[17px]">{title}</h3>
      <div className="space-y-3">
        {items.map(([t, d]) => (
          <div key={t}>
            <p className="font-semibold text-sm text-gray-200">{t}</p>
            <p className="text-gray-400 text-sm leading-relaxed">{d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Fold({ title, sub, tag, open, onToggle, children }: { title: string; sub: string; tag?: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div className="bg-[#111] border border-white/8 rounded-2xl overflow-hidden" data-testid="ski-skill">
      <button onClick={onToggle} aria-expanded={open} className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left">
        <span className="min-w-0">
          <span className="block font-bold text-gray-100">{title}{tag && <span className="ml-2 text-[12px] font-semibold text-amber-300">{tag}</span>}</span>
          <span className="block text-[13px] text-gray-400 leading-snug mt-0.5">{sub}</span>
        </span>
        <ChevronDown size={18} className={`text-gray-500 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </div>
  );
}

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="space-y-1.5 list-decimal list-outside pl-4">
      {items.map(x => <li key={x} className="text-sm text-gray-300 leading-relaxed">{x}</li>)}
    </ol>
  );
}

function Line({ k, v }: { k: string; v: string }) {
  return <p className="text-sm text-gray-400 leading-relaxed"><span className="font-semibold text-gray-100">{k}: </span>{v}</p>;
}

export default function Ski() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => readTab(params.get('tab')) ?? 'form');
  useEffect(() => { const t = readTab(params.get('tab')); if (t) setTab(t); }, [params]);
  const [open, setOpen] = useState<string | null>(null);
  const [hidden, setHidden] = useState(skiHidden);
  const fold = (id: string) => ({ open: open === id, onToggle: () => setOpen(o => (o === id ? null : id)) });
  const skill = (s: SkiSkill) => (
    <Fold key={s.id} title={s.name} sub={s.why} {...fold(s.id)}>
      <Videos set={SKI_VIDEOS[s.id]} />
      <Steps items={s.steps} />
      <Line k="Feel" v={s.feel} />
      <Line k="Mistake" v={s.fault} />
      <Line k="Got it when" v={s.pass} />
    </Fold>
  );
  const drill = (d: SkiDrill) => (
    <Fold key={d.id} title={d.name} sub={`Fixes: ${d.fixes.charAt(0).toLowerCase()}${d.fixes.slice(1)}`} tag={d.hard ? 'Harder' : undefined} {...fold(d.id)}>
      <Videos set={SKI_VIDEOS[d.id]} />
      <p className="text-sm text-gray-300 leading-relaxed">{d.how}</p>
      <Line k="How much" v={d.dose} />
    </Fold>
  );
  const goTo = (t: Tab) => { setTab(t); window.scrollTo(0, 0); };
  const toggleHidden = () => { setSkiHidden(!hidden); setHidden(!hidden); };

  return (
    <main className="min-h-screen bg-transparent text-white pb-24">
      <div className="max-w-2xl mx-auto px-5 pt-6">
        <SectionHeader icon={Snowflake} title="Skiing" subtitle="Intermediate: cleaner parallel, shins forward" back={{ to: '/', label: 'Home' }} />
        <TabBar tabs={TABS} active={tab} onChange={setTab} />

        {tab === 'form' && (
          <div className="fade-up space-y-3">
            <OneThing points={SKI_POINTS} />
            <div className={CARD}>
              <h3 className={`${H3} mb-3`}>Watch this first</h3>
              <Videos set={SKI_VIDEOS.all} />
            </div>
            <button onClick={() => goTo('shins')} className="w-full bg-[#111] border border-white/8 rounded-2xl p-4 text-left flex items-center gap-3">
              <span className="flex-1 min-w-0">
                <span className={`block ${H3}`}>Struggling to get your shins into the boots?</span>
                <span className="block text-sm text-gray-400 mt-0.5">Five quick tests, then the fix</span>
              </span>
              <ChevronRight size={18} className="text-gray-500 flex-shrink-0" />
            </button>
            <h2 className="text-[19px] font-bold pt-2 px-0.5">Technique, in order of payoff</h2>
            {SKI_FORM.map(skill)}
            <h2 className="text-[19px] font-bold pt-3 px-0.5">Taking it to harder snow</h2>
            {SKI_TERRAIN.map(skill)}
          </div>
        )}

        {tab === 'shins' && (
          <div className="fade-up space-y-3">
            <OneThing points={SHIN_POINTS} />
            <div className={CARD}><Videos set={SKI_VIDEOS.ankle} /></div>
            <div className={CARD}>
              <h3 className={H3}>Why can't I get into the boots?</h3>
              <p className="text-sm text-gray-400 mt-1 mb-3">Takes about five minutes at home or in the hire shop.</p>
              <div className="space-y-4">
                {SHIN_TESTS.map(t => (
                  <div key={t.q}>
                    <p className="font-semibold text-sm text-gray-100">{t.q}</p>
                    <p className="text-sm text-gray-300 leading-relaxed">{t.how}</p>
                    <p className="text-sm text-gray-400 leading-relaxed mt-1">{t.bad}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className={CARD}><Videos set={SKI_VIDEOS.bootfit} /></div>
            <div className={CARD}>
              <h3 className={`${H3} mb-3`}>Buckle them like this</h3>
              <Steps items={BOOT_STEPS} />
              <div className="mt-3"><Videos set={SKI_VIDEOS.buckle} /></div>
            </div>
            <Block title="On the snow" items={SHIN_ONSNOW} />
            <Block title="If your shins hurt" items={[['Shin bang', SHIN_BANG]]} />
            <button onClick={() => goTo('drills')} className="w-full rounded-xl bg-white/[0.06] py-3 text-sm font-semibold text-gray-200">Shin drills</button>
          </div>
        )}

        {tab === 'drills' && (
          <div className="fade-up space-y-5">
            <OneThing points={DRILL_POINTS} />
            {SKI_DRILLS.map(g => (
              <section key={g.id} className="space-y-2">
                <h2 className="text-[19px] font-bold px-0.5">{g.name}</h2>
                {g.drills.map(drill)}
              </section>
            ))}
          </div>
        )}

        {tab === 'fix' && (
          <div className="fade-up space-y-3">
            <OneThing points={['Nearly every problem is one of two things: sitting back, or not enough weight on the outside ski. Check those first.']} />
            <Block title="What is going wrong?" items={SKI_FIXES} />
            <Fold title="Slope rules and insurance" sub="The short version" {...fold('safety')}>
              {SKI_SAFETY.map(([t, d]) => <Line key={t} k={t} v={d} />)}
              {SKI_LINKS.map(l => (
                <a key={l.to} href={l.to} target="_blank" rel="noopener noreferrer" className="block">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-sky-300">{l.label} <ExternalLink size={13} className="flex-shrink-0" /></span>
                  <span className="block text-sm text-gray-400 leading-relaxed">{l.why}</span>
                </a>
              ))}
            </Fold>
          </div>
        )}

        <button onClick={toggleHidden} data-testid="ski-hide" className="w-full mt-6 rounded-xl bg-white/[0.06] py-3 text-sm font-semibold text-gray-200">
          {hidden ? 'Put Skiing back on Home' : 'Done with skiing? Take it off Home'}
        </button>
        {hidden && <p className="text-[13px] text-gray-400 text-center mt-2">Hidden from Home. Search "skiing" to find it again.</p>}
      </div>
      <BottomNav />
    </main>
  );
}
