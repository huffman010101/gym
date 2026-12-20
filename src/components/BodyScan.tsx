import { useRef, useState } from 'react';
import { ChevronDown, ScanLine, Trash2, Upload } from 'lucide-react';
import { loadScans, mergeScans, deleteScan, parseBoditrax, scanTrend, ABS_PCT, type Scan } from '../lib/bodyscan';

/*
 * Track → Physique: body scans (Boditrax export or typed in). Body fat % toward the abs range, fat and muscle
 * change since the first scan. Bioimpedance swings with water, food and training, so it is read as a trend
 * across scans taken the same way, never one reading.
 */

const fmt = (n?: number, dp = 1) => (n === undefined ? '—' : String(+n.toFixed(dp)));
const sign = (n: number, dp = 1) => `${n > 0 ? '+' : ''}${n.toFixed(dp)}`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const nice = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' });

export default function BodyScan() {
  const [scans, setScans] = useState<Scan[]>(loadScans);
  const [msg, setMsg] = useState('');
  const [adding, setAdding] = useState(false);
  const [list, setList] = useState(false);
  const [f, setF] = useState({ d: today(), w: '', fatPct: '', fatKg: '', muscle: '', visceral: '' });
  const file = useRef<HTMLInputElement>(null);

  const last = scans[scans.length - 1];
  const first = scans[0];
  const trend = scanTrend(scans);

  const onFile = async (fl?: File | null) => {
    if (!fl) return;
    try {
      const got = parseBoditrax(await fl.text());
      setScans(mergeScans(got));
      setMsg(`Imported ${got.length} scan${got.length > 1 ? 's' : ''} (${got.map(s => nice(s.d)).join(', ')}). Only the readings were kept — no name, email or birth date.`);
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Could not read that file.'); }
    if (file.current) file.current.value = '';
  };

  const save = () => {
    const n = (s: string) => (s.trim() === '' ? undefined : parseFloat(s));
    const w = n(f.w), fatKg = n(f.fatKg);
    let fatPct = n(f.fatPct);
    if (fatPct === undefined && fatKg !== undefined && w) fatPct = Math.round((fatKg / w) * 1000) / 10;
    if (fatPct === undefined || isNaN(fatPct) || fatPct <= 2 || fatPct >= 60) { setMsg('Add body fat % (or fat kg with weight).'); return; }
    setScans(mergeScans([{ d: f.d, w, fatPct, fatKg: fatKg ?? (w ? Math.round(w * fatPct) / 100 : undefined), muscle: n(f.muscle), visceral: n(f.visceral) }]));
    setAdding(false); setMsg('Scan saved.');
  };

  // Bar: from 25% (left) to the abs range (right). The abs band is shaded.
  const lo = 8, hi = 25;
  const pos = (p: number) => `${Math.max(0, Math.min(100, ((hi - p) / (hi - lo)) * 100))}%`;
  const input = 'w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-2 text-sm text-gray-100 outline-none focus:border-orange-400/50';

  return (
    <div className="bg-[#111] border border-white/10 rounded-2xl p-4 mb-3" data-testid="body-scan">
      <div className="flex items-center gap-2">
        <ScanLine size={18} className="text-orange-300" />
        <h3 className="font-bold text-gray-100 flex-1">Body scan — fat % to abs</h3>
        <button onClick={() => file.current?.click()} className="text-[11px] font-bold text-orange-200 border border-orange-300/30 rounded-full px-2.5 py-1 flex items-center gap-1" data-testid="scan-import"><Upload size={12} /> Import</button>
        <button onClick={() => setAdding(a => !a)} className="text-[11px] font-bold text-gray-300 border border-white/15 rounded-full px-2.5 py-1">{adding ? 'Close' : 'Add'}</button>
        <input ref={file} type="file" accept=".csv,text/csv" className="hidden" onChange={e => onFile(e.target.files?.[0])} data-testid="scan-file" />
      </div>

      {!last && !adding && (
        <p className="text-[12px] text-gray-400 leading-relaxed mt-2">
          Import the Boditrax export (app → Account → export your data, a .csv) or tap Add and type the numbers off the screen. Abs usually show at {ABS_PCT[0]}-{ABS_PCT[1]}% body fat.
        </p>
      )}

      {last && (
        <>
          <div className="grid grid-cols-4 gap-1.5 mt-3" data-testid="scan-latest">
            {[
              ['Body fat', `${fmt(last.fatPct)}%`],
              ['Fat', last.fatKg !== undefined ? `${fmt(last.fatKg)}kg` : '—'],
              ['Muscle', last.muscle !== undefined ? `${fmt(last.muscle)}kg` : '—'],
              ['Visceral', fmt(last.visceral, 0)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-black/25 px-2 py-2 text-center">
                <p className="text-sm font-black text-white tabular-nums">{v}</p>
                <p className="text-[9px] font-black uppercase tracking-wider text-gray-500 mt-0.5">{k}</p>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-gray-500 mt-1">Latest scan {nice(last.d)}{last.w !== undefined ? ` · ${fmt(last.w)}kg` : ''}</p>

          {last.fatPct !== undefined && (
            <div className="mt-3" data-testid="scan-bar">
              <div className="relative h-2.5 rounded-full bg-white/5">
                <div className="absolute inset-y-0 rounded-full bg-emerald-400/25" style={{ left: pos(ABS_PCT[1]), right: `calc(100% - ${pos(ABS_PCT[0])})` }} />
                {first !== last && first.fatPct !== undefined && <div className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-gray-500" style={{ left: pos(first.fatPct) }} title="First scan" />}
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-orange-400 border-2 border-black" style={{ left: pos(last.fatPct) }} />
              </div>
              <div className="flex justify-between text-[10px] text-gray-500 mt-1"><span>{hi}%</span><span className="text-emerald-300/80">abs {ABS_PCT[0]}-{ABS_PCT[1]}%</span></div>
              <p className="text-[12px] text-gray-300 mt-1.5" data-testid="scan-gap">
                {last.fatPct <= ABS_PCT[1]
                  ? 'In the abs range — hold it and keep building muscle.'
                  : <>About <span className="font-bold text-orange-200">{fmt(last.fatPct - ABS_PCT[1])}%</span> to go to {ABS_PCT[1]}%{last.w !== undefined ? <> — roughly {fmt(last.w * (last.fatPct - ABS_PCT[1]) / 100)}kg of fat if muscle holds</> : null}.</>}
              </p>
            </div>
          )}

          <div className="mt-2 rounded-lg bg-black/25 px-3 py-2 text-[12px] text-gray-300 leading-relaxed" data-testid="scan-trend">
            {!trend && 'One scan so far. Scan again in 3-4 weeks, same time of day and same conditions, to see the trend.'}
            {trend?.short && `Scans ${trend.span} days apart — too close to read a trend (water alone moves it 1-2%). Compare scans 3+ weeks apart.`}
            {trend && !trend.short && (
              <>
                Since {nice(first.d)}: body fat {sign(trend.perWeek * trend.span / 7)}% ({sign(trend.perWeek, 2)}% a week)
                {trend.fatKg !== undefined && <>, fat {sign(trend.fatKg)}kg</>}
                {trend.muscle !== undefined && <>, muscle {sign(trend.muscle)}kg</>}.{' '}
                {trend.fatKg !== undefined && trend.muscle !== undefined && trend.fatKg < 0 && trend.muscle >= 0
                  ? 'Fat down, muscle held or up — the recomp is working.'
                  : trend.perWeek >= 0 ? 'Not coming down yet — check it against your waist before changing food; the app takes 150 kcal off when the waist stalls too.' : ''}
                {trend.weeks !== null && trend.weeks > 0 && <> At this rate ~{trend.weeks} weeks to {ABS_PCT[1]}%.</>}
              </>
            )}
          </div>
        </>
      )}

      {adding && (
        <div className="mt-3 grid grid-cols-2 gap-2" data-testid="scan-form">
          {([['d', 'Date', 'date'], ['w', 'Weight kg', 'decimal'], ['fatPct', 'Body fat %', 'decimal'], ['fatKg', 'Fat mass kg', 'decimal'], ['muscle', 'Muscle mass kg', 'decimal'], ['visceral', 'Visceral fat', 'decimal']] as const).map(([k, label, mode]) => (
            <label key={k} className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              {label}
              {mode === 'date'
                ? <input type="date" value={f.d} onChange={e => setF({ ...f, d: e.target.value })} className={`${input} mt-1`} />
                : <input inputMode="decimal" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} className={`${input} mt-1`} />}
            </label>
          ))}
          <button onClick={save} className="col-span-2 rounded-xl bg-orange-500 text-black font-black text-sm py-2">Save scan</button>
        </div>
      )}

      {msg && <p className="text-[11px] text-orange-200/90 mt-2" data-testid="scan-msg">{msg}</p>}

      {scans.length > 0 && (
        <>
          <button onClick={() => setList(o => !o)} className="mt-2 text-[11px] text-gray-500 flex items-center gap-1">
            {scans.length} scan{scans.length > 1 ? 's' : ''} <ChevronDown size={12} className={list ? 'rotate-180' : ''} />
          </button>
          {list && (
            <div className="mt-1 divide-y divide-white/5">
              {[...scans].reverse().map(s => (
                <div key={s.d} className="flex items-center gap-2 py-1.5 text-[12px] text-gray-300">
                  <span className="w-16 text-gray-500">{nice(s.d)}</span>
                  <span className="flex-1 tabular-nums">{fmt(s.fatPct)}% · {s.fatKg !== undefined ? `${fmt(s.fatKg)}kg fat` : ''}{s.muscle !== undefined ? ` · ${fmt(s.muscle)}kg muscle` : ''}</span>
                  <button onClick={() => { if (window.confirm(`Delete the ${nice(s.d)} scan?`)) { deleteScan(s.d); setScans(loadScans()); } }} aria-label="Delete scan" className="text-gray-600 hover:text-red-300"><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <p className="text-[10px] text-gray-500 leading-relaxed mt-2">
        Scales like this read body fat from an electric current, so water, food and a workout move it 1-3% in a day, and they can sit a few % off a DEXA scan.
        Scan the same way every time — morning, before food or training, after the toilet — and trust the trend over 4+ weeks alongside your waist and photos, not one number.
      </p>
    </div>
  );
}
