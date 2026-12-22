import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, House, Dumbbell, Swords, Sparkles, Brain, ChevronUp } from 'lucide-react';
import { currentLook } from '../lib/themes';
import { loadActive, mmss } from '../lib/workouts';
import { sessName } from '../lib/cycle';

const TABS = [
  { path: '/', icon: LayoutDashboard, label: 'Command' },
  { path: '/programs', icon: Dumbbell, label: 'Gym' },
  { path: '/combat', icon: Swords, label: 'Combat' },
  { path: '/looksmax', icon: Sparkles, label: 'Aura' },
  { path: '/mind', icon: Brain, label: 'Mind' },
];
export const DOCK_PATHS = TABS.map(t => t.path);

/** A workout left running shows on every page, one tap from being resumed. Its rest timer counts here too. */
function WorkoutBar({ onResume }: { onResume?: () => void }) {
  const [, tick] = useState(0);
  const w = loadActive();
  const on = !!w;
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => tick(x => x + 1), 1000);
    return () => clearInterval(t);
  }, [on]);
  if (!w) return null;
  const all = w.ex.flatMap(x => x.sets);
  const left = w.restEnd ? Math.ceil((w.restEnd - Date.now()) / 1000) : 0;
  return (
    <Link to="/programs?tab=plan" onClick={onResume} data-testid="resume"
      className="workout-bar flex items-center gap-3 px-4 py-2.5 border-b border-white/10 bg-emerald-500/15">
      <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0 motion-safe:animate-pulse" />
      <span className="flex-1 min-w-0">
        <span className="block text-[14px] font-semibold text-white truncate">{sessName(w.sess)} workout</span>
        <span className="block text-[12px] text-emerald-200 tabular-nums">
          {mmss((Date.now() - w.start) / 1000)} · {all.filter(s => s.done).length}/{all.length} sets{left > 0 ? ` · ${w.phase === 'work' ? 'round' : 'rest'} ${mmss(left)}` : ''}
        </span>
      </span>
      <span className="text-[14px] font-semibold text-emerald-300 inline-flex items-center gap-1">Resume <ChevronUp size={16} /></span>
    </Link>
  );
}

export default function BottomNav({ onResume }: { onResume?: () => void }) {
  const { pathname } = useLocation();
  const clean = currentLook() === 'clean';
  return (
    <nav className="app-dock fixed bottom-0 left-0 right-0 z-50 bg-[#04060a]/92 backdrop-blur border-t border-cyan-400/15 overflow-hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      {/* reactor-line along the top edge */}
      <div className="dock-line absolute -top-px left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
      <WorkoutBar onResume={onResume} />
      <div className="dock-row flex justify-around items-center h-16 max-w-lg mx-auto px-2">
        {TABS.map(({ path, icon, label }) => {
          const active = pathname === path;
          const Icon = clean && path === '/' ? House : icon;
          return (
            <Link
              key={path}
              to={path}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                active ? 'text-cyan-300' : 'text-gray-600 hover:text-gray-400'
              }`}
            >
              {active && !clean && <span className="absolute inset-x-1 inset-y-0.5 rounded-xl bg-cyan-400/[0.07] border border-cyan-400/20" />}
              <Icon size={clean ? 24 : 20} strokeWidth={active ? 2.3 : clean ? 1.8 : 1.5} className="relative"
                style={active && !clean ? { filter: 'drop-shadow(0 0 7px rgb(var(--a-400) / 0.8))' } : undefined} />
              <span className="relative font-hud text-[10px] font-bold uppercase tracking-[0.14em]">{clean && path === '/' ? 'Home' : label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
