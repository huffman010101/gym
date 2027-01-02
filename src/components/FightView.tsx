import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointer } from 'react';
import { Pause, Play, Rotate3d } from 'lucide-react';
import meshUrl from '../assets/fighter.bin?url';
import { Stage, parseMesh, type Mesh } from '../lib/fighter/gl';
import { camOf, fit, reach, sceneAt, track, type Track } from '../lib/fighter/play';
import { MOVES } from '../lib/fighter/moves';
import { strikeById } from '../data/strikes';
import StrikePic from './StrikePic';

/*
 * A strike, or a combination, thrown in 3D: drag to walk round it, slow it down, scrub it, or tap a step to stop there.
 * It shows the shape and the order; the coach's video under it shows the feel. Without WebGL it falls back to the picture.
 */
let mesh: Promise<Mesh> | null = null;
const load = () => (mesh ??= fetch(meshUrl).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then(parseMesh).catch(e => { mesh = null; throw e; }));
const SPEEDS = [['Slow', .22], ['Half', .5], ['Full', 1]] as const;
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function FightView({ ids, steps, tall }: { ids: string[]; steps?: [number, string, string][]; tall?: boolean }) {
  const key = ids.join(), one = ids.length === 1, first = strikeById(ids[0])!;
  const canvas = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(false), [broken, setBroken] = useState(false);
  const [playing, setPlaying] = useState(() => !calm()), [speed, setSpeed] = useState(1), [now, setNow] = useState(0);
  const home = one ? camOf(ids[0]) : -1.2;
  const S = useRef({ t: 0, az: home, to: home as number | null, playing, speed: .5, dirty: true, angle: 0, hold: 0 });
  S.current.playing = playing; S.current.speed = SPEEDS[speed][1];
  const names = useMemo(() => ids.map(i => strikeById(i)?.name ?? i), [key]); // eslint-disable-line
  const end = useRef(1);

  useEffect(() => {
    const c = canvas.current!; let stage: Stage | null = null, raf = 0, gone = false, seen = true, last = 0, tr: Track, pts: number[][], shown = -1;
    const s = S.current; s.t = 0; s.to = home; s.az = home + .35; s.angle = 0; s.hold = 0; setNow(0); setReady(false); setBroken(false);
    const css = getComputedStyle(document.documentElement).getPropertyValue('--a-500').trim().split(/\s+/).map(Number), accent = (css.length === 3 && css.every(Number.isFinite) ? css.map(x => x / 255) : [.23, .51, .96]) as [number, number, number];
    const size = () => { const r = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } };
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(60, ms - last); last = ms;
      if (!stage || !seen || document.hidden) return;
      size();
      if (s.to !== null) { const d = Math.atan2(Math.sin(s.to - s.az), Math.cos(s.to - s.az)); if (Math.abs(d) < .004) { s.az = s.to; s.to = null; } else s.az += d * Math.min(1, dt / 150); s.dirty = true; }
      if (s.playing) { if (s.hold > 0) s.hold -= dt; else { s.t += dt * s.speed; if (s.t >= tr.end) { s.t = 0; s.hold = 350; } } s.dirty = true; }
      if (!s.dirty) return; s.dirty = false;
      const i = Math.max(0, tr.moves.findIndex(m => s.t < m.to)), lit = strikeById(ids[i])!.lit;
      stage.draw({ ...sceneAt(stage.solver, tr, s.t), view: fit(pts, s.az, .07, c.width / c.height, .08), accent, lit });
      if (bar.current) bar.current.value = String(s.t);
      const tick = Math.round(s.t / 40); if (tick !== shown) { shown = tick; setNow(s.t); }
    };
    const fail = () => { if (!gone) { setBroken(true); } };
    const lost = (e: Event) => { e.preventDefault(); fail(); };
    c.addEventListener('webglcontextlost', lost);
    load().then(m => {
      if (gone) return;
      stage = new Stage(c, m); tr = track(stage.solver, ids); end.current = tr.end; if (bar.current) bar.current.max = String(tr.end);
      // Frame what the strike uses, not every stray point, so he fills the screen.
      pts = reach(stage.solver, tr);
      if (calm()) s.t = tr.hits[0]?.t ?? 0;
      s.dirty = true; setReady(true); raf = requestAnimationFrame(frame);
    }).catch(fail);
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }) : null; io?.observe(c);
    const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { s.dirty = true; }) : null; ro?.observe(c);
    return () => { gone = true; cancelAnimationFrame(raf); io?.disconnect(); ro?.disconnect(); c.removeEventListener('webglcontextlost', lost); stage?.free(); };
  }, [key]); // eslint-disable-line

  const drag = useRef<number | null>(null);
  const down = (e: RPointer) => { drag.current = e.clientX; (e.currentTarget as Element).setPointerCapture?.(e.pointerId); };
  const move = (e: RPointer) => { if (drag.current === null) return; S.current.to = null; S.current.az -= (e.clientX - drag.current) * .011; S.current.dirty = true; drag.current = e.clientX; };
  const jump = (t: number) => { S.current.t = t; S.current.hold = 0; S.current.dirty = true; setNow(t); setPlaying(false); };
  const turn = () => { const s = S.current; s.angle = (s.angle + 1) % 4; const side = Math.sign(home) || -1; s.to = [home, side * .45, home + Math.PI, Math.PI - side * .25][s.angle]; };
  const on = steps ? steps.reduce((a, x, i) => (now >= x[0] - 60 ? i : a), 0) : -1;
  // Which shot of a combination is being thrown now.
  const shot = one ? 0 : (() => { let t = 380, k = 0; ids.forEach((id, i) => { if (now >= t) k = i; const m = MOVES[id]; t += m.keys[m.keys.length - 2].t - 380 + 60; }); return k; })();

  if (broken) return (
    <div>
      <div className="fv-stage flex items-center justify-center"><StrikePic id={ids[0]} className="h-[300px] w-auto" /></div>
      <p className="px-5 text-[12px] text-gray-400 mt-2">The moving 3D view is not available on this device right now, so here is the still.</p>
      {steps && <Steps steps={steps} on={-1} onPick={() => {}} />}
    </div>
  );
  return (
    <div data-testid="fight-view" data-ready={ready || undefined}>
      <div className={`fv-stage relative ${tall ? 'tall' : ''}`}>
        <canvas ref={canvas} role="img" aria-label={`3D view of ${names.join(', ')}. Drag to turn.`} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" style={{ touchAction: 'pan-y', opacity: ready ? 1 : 0, transition: 'opacity .35s' }}
          onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} />
        {!ready && <StrikePic id={ids[0]} className="absolute inset-0 m-auto h-[86%] w-auto opacity-60" />}
        {!one && <span className="absolute left-4 top-2 text-[13px] font-semibold text-cyan-200" aria-live="off">{shot + 1}. {names[shot]}</span>}
        <button onClick={turn} className="absolute right-3 top-2 h-10 px-3 rounded-full bg-white/[0.08] text-[12px] font-semibold text-gray-100 inline-flex items-center gap-1.5"><Rotate3d size={15} /> Angle</button>
      </div>
      <div className="flex items-center gap-3 px-4 mt-1">
        <button onClick={() => { S.current.hold = 0; setPlaying(p => !p); }} aria-label={playing ? 'Pause' : 'Play'} className="w-11 h-11 rounded-full bg-cyan-500 text-black flex items-center justify-center flex-shrink-0">{playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}</button>
        <input ref={bar} type="range" min={0} max={end.current} step={5} defaultValue={0} aria-label="Move through the strike" className="fv-bar flex-1 min-w-0" onInput={e => jump(Number((e.target as HTMLInputElement).value))} />
        <span className="flex rounded-full bg-white/[0.07] p-0.5 flex-shrink-0" role="group" aria-label="Speed">
          {SPEEDS.map(([l], i) => <button key={l} aria-pressed={speed === i} onClick={() => setSpeed(i)} className={`h-9 px-2.5 rounded-full text-[12px] font-semibold ${speed === i ? 'bg-white/[0.16] text-white' : 'text-gray-400'}`}>{l}</button>)}
        </span>
      </div>
      {steps && <Steps steps={steps} on={ready ? on : -1} onPick={jump} />}
    </div>
  );
}

function Steps({ steps, on, onPick }: { steps: [number, string, string][]; on: number; onPick: (t: number) => void }) {
  return (
    <ol className="px-4 mt-4 space-y-1.5" data-testid="strike-steps">
      {steps.map(([t, h, d], i) => (
        <li key={h}>
          <button onClick={() => onPick(t)} aria-current={on === i || undefined} className="fv-step">
            <span className="fv-n">{i + 1}</span>
            <span className="min-w-0"><span className="block text-[15px] font-semibold text-white leading-snug">{h}</span><span className="block text-[14px] text-gray-300 leading-snug mt-0.5">{d}</span></span>
          </button>
        </li>
      ))}
    </ol>
  );
}
