import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, ExternalLink, Snowflake } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import { SectionHeader, TabBar, OneThing } from '../components/Hud';
import Videos from '../components/Video';
import { SKI_VIDEOS } from '../data/videos';
import { SKI_LEVELS, SKI_WEEK, SKI_RULES, SKI_FIXES, SKI_KIT, SKI_FIT, SKI_SAFETY, SKI_LINKS, type SkiSkill } from '../data/ski';
import { skiHidden, setSkiHidden } from '../lib/ski';

/* TEMPORARY section — see data/ski.ts. */

type Tab = 'plan' | 'skills' | 'fix' | 'prep';
const TABS: { id: Tab; label: string }[] = [
  { id: 'plan', label: 'Plan' },
  { id: 'skills', label: 'Skills' },
  { id: 'fix', label: 'Fix it' },
  { id: 'prep', label: 'Prep' },
];
const isTab = (t: string | null): t is Tab => TABS.some(x => x.id === t);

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

function Skill({ s, open, onToggle }: { s: SkiSkill; open: boolean; onToggle: () => void }) {
  return (
    <div className="bg-[#111] border border-white/8 rounded-2xl overflow-hidden" data-testid="ski-skill">
      <button onClick={onToggle} aria-expanded={open} className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left">
        <span className="min-w-0">
          <span className="block font-bold text-gray-100">{s.name}</span>
          <span className="block text-[13px] text-gray-400 leading-snug mt-0.5">{s.why}</span>
        </span>
        <ChevronDown size={18} className={`text-gray-500 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-3">
          <Videos set={SKI_VIDEOS[s.id]} />
          <ol className="space-y-1.5 list-decimal list-outside pl-4">
            {s.steps.map(x => <li key={x} className="text-sm text-gray-300 leading-relaxed">{x}</li>)}
          </ol>
          {([['Feel', s.feel], ['Drill', s.drill], ['Mistake', s.fault], ['Got it when', s.pass]] as const).map(([k, v]) => (
            <p key={k} className="text-sm text-gray-400 leading-relaxed"><span className="font-semibold text-gray-100">{k}: </span>{v}</p>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Ski() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => { const t = params.get('tab'); return isTab(t) ? t : 'plan'; });
  useEffect(() => { const t = params.get('tab'); if (isTab(t)) setTab(t); }, [params]);
  const [open, setOpen] = useState<string | null>(null);
  const [hidden, setHidden] = useState(skiHidden);
  const toggleHidden = () => { setSkiHidden(!hidden); setHidden(!hidden); };

  return (
    <main className="min-h-screen bg-transparent text-white pb-24">
      <div className="max-w-2xl mx-auto px-5 pt-6">
        <SectionHeader icon={Snowflake} title="Skiing" subtitle="Temporary section: from first turns to reds" back={{ to: '/', label: 'Home' }} />
        <TabBar tabs={TABS} active={tab} onChange={setTab} />

        {tab === 'plan' && (
          <div className="fade-up space-y-3">
            <OneThing points={SKI_RULES} />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-4">
              <h3 className="font-bold text-gray-100 text-[17px]">Watch these two first</h3>
              <p className="text-sm text-gray-400 mt-1 mb-3">The whole journey, before you look at any single skill.</p>
              <Videos set={SKI_VIDEOS.all} />
            </div>
            <Block title="A six-day week" items={SKI_WEEK} />
            <p className="text-[13px] text-gray-400 px-1 leading-relaxed">Fit beginners are often on easy blues by the middle of the week, but it varies a lot. Move on when you pass the skill, not because of the day. A dry slope or snow dome lesson before you go saves you most of day one.</p>
          </div>
        )}

        {tab === 'skills' && (
          <div className="fade-up space-y-5">
            {SKI_LEVELS.map((l, i) => (
              <section key={l.id} className="space-y-2">
                <div className="px-0.5">
                  <h2 className="text-[19px] font-bold">{i + 1}. {l.name}</h2>
                  <p className="text-[13px] text-gray-400">{l.where}</p>
                </div>
                {l.skills.map(s => <Skill key={s.id} s={s} open={open === s.id} onToggle={() => setOpen(o => (o === s.id ? null : s.id))} />)}
              </section>
            ))}
          </div>
        )}

        {tab === 'fix' && (
          <div className="fade-up space-y-3">
            <OneThing points={['Nearly every problem is one of two things: sitting back, or not enough weight on the outside ski. Check those first.']} />
            <Block title="What is going wrong?" items={SKI_FIXES} />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-4">
              <h3 className="font-bold text-gray-100 text-[17px] mb-3">The back-seat fix, on video</h3>
              <Videos set={SKI_VIDEOS.stance} />
            </div>
          </div>
        )}

        {tab === 'prep' && (
          <div className="fade-up space-y-3">
            <Block title="Kit" items={SKI_KIT} />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-4"><Videos set={SKI_VIDEOS.wear} /></div>
            <Block title="Get your body ready" items={SKI_FIT} />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-4"><Videos set={SKI_VIDEOS.fit} /></div>
            <Block title="Rules of the slope" items={SKI_SAFETY} />
            <div className="bg-[#111] border border-white/8 rounded-2xl p-4 space-y-3">
              <h3 className="font-bold text-gray-100 text-[17px]">Before you travel</h3>
              {SKI_LINKS.map(l => (
                <a key={l.to} href={l.to} target="_blank" rel="noopener noreferrer" className="block">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-sky-300">{l.label} <ExternalLink size={13} className="flex-shrink-0" /></span>
                  <span className="block text-sm text-gray-400 leading-relaxed">{l.why}</span>
                </a>
              ))}
            </div>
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
