/*
 * Body scans (Boditrax or any bioimpedance scale) — gymforge_bodyscan, oldest first, one per date.
 *
 * The Boditrax account export is a multi-section CSV (user details, physique, scans, logins). Only the scan
 * section is read: name, email, birth date and login IPs are never parsed or stored. Two layouts are known:
 *   ScanTimeUtc,Measurement,Value              (2026-12 export: "2026-12-11 21:17,FatPercentage,16.3")
 *   BodyMetricTypeId,Value,CreatedDate         (older export: "FatMass,14.6,12/11/2026 9:17:07 PM", US dates)
 * Columns are found by name, so their order does not matter. No body fat % row → fat mass ÷ weight.
 */
export interface Scan { d: string; w?: number; fatPct?: number; fatKg?: number; muscle?: number; visceral?: number; trunkFat?: number; water?: number }

const K = 'gymforge_bodyscan';
export const ABS_PCT: [number, number] = [10, 12];

export function loadScans(): Scan[] {
  try { return (JSON.parse(localStorage.getItem(K) || '[]') as Scan[]).sort((a, b) => a.d.localeCompare(b.d)); } catch { return []; }
}
export function saveScans(s: Scan[]) {
  try { localStorage.setItem(K, JSON.stringify([...s].sort((a, b) => a.d.localeCompare(b.d)))); } catch { /* quota */ }
}
/** Add or replace scans by date (an imported date replaces the stored one). */
export function mergeScans(add: Scan[]): Scan[] {
  const by: Record<string, Scan> = {};
  for (const s of loadScans()) by[s.d] = s;
  for (const s of add) by[s.d] = { ...by[s.d], ...s };
  const out = Object.values(by);
  saveScans(out);
  return loadScans();
}
export const deleteScan = (d: string) => saveScans(loadScans().filter(s => s.d !== d));

const cells = (line: string) => line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));

function toDay(raw: string): string | null {
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const us = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (us) return `${us[3]}-${us[1].padStart(2, '0')}-${us[2].padStart(2, '0')}`;
  return null;
}

const FIELDS: Record<string, keyof Omit<Scan, 'd'>> = {
  BodyWeight: 'w', FatPercentage: 'fatPct', FatMass: 'fatKg', MuscleMass: 'muscle',
  VisceralFatRating: 'visceral', TrunkFatMass: 'trunkFat', WaterMass: 'water',
};

/** Scans in a Boditrax export. Throws with a readable message if there is no scan section. */
export function parseBoditrax(text: string): Scan[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  let i = lines.findIndex(l => /^\s*"?User Scan Details/i.test(l));
  // Some exports may have no section titles: look for the header row directly.
  let h = -1;
  for (let j = Math.max(0, i); j < lines.length; j++) {
    const c = cells(lines[j]).map(x => x.toLowerCase());
    if (c.includes('value') && (c.includes('measurement') || c.includes('bodymetrictypeid'))) { h = j; break; }
    if (i >= 0 && j > i + 3) break;
  }
  if (h < 0) throw new Error('No scan data found — is this the Boditrax account export (CSV)?');
  i = h;
  const head = cells(lines[i]).map(x => x.toLowerCase());
  const cName = head.findIndex(x => x === 'measurement' || x === 'bodymetrictypeid');
  const cVal = head.indexOf('value');
  const cDate = head.findIndex(x => x === 'scantimeutc' || x === 'createddate' || x.includes('date') || x.includes('time'));
  const by: Record<string, Scan> = {};
  for (let j = i + 1; j < lines.length; j++) {
    const line = lines[j];
    if (!line.trim()) break; // the section ends at a blank line
    const c = cells(line);
    if (c.length < 3) break;
    const field = FIELDS[c[cName]];
    const d = toDay(c[cDate] ?? '');
    const v = parseFloat(c[cVal]);
    if (!field || !d || isNaN(v)) continue;
    (by[d] ??= { d })[field] = v;
  }
  const out = Object.values(by).map(s => (s.fatPct === undefined && s.fatKg && s.w ? { ...s, fatPct: Math.round((s.fatKg / s.w) * 1000) / 10 } : s));
  if (!out.length) throw new Error('The file has a scan section but no readings in it.');
  return out.sort((a, b) => a.d.localeCompare(b.d));
}

const days = (a: string, b: string) => Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000);

/** Change from the first scan to the latest, per week, and weeks to the top of the abs range at that rate. */
export function scanTrend(s: Scan[]) {
  const withPct = s.filter(x => x.fatPct !== undefined);
  if (withPct.length < 2) return null;
  const a = withPct[0], b = withPct[withPct.length - 1];
  const span = days(a.d, b.d);
  if (span < 21) return { span, short: true as const };
  const perWeek = ((b.fatPct! - a.fatPct!) / span) * 7;
  const toAbs = b.fatPct! - ABS_PCT[1];
  const weeks = toAbs <= 0 ? 0 : perWeek < -0.02 ? Math.ceil(toAbs / -perWeek) : null;
  return {
    span, short: false as const, perWeek,
    fatKg: a.fatKg !== undefined && b.fatKg !== undefined ? b.fatKg - a.fatKg : undefined,
    muscle: a.muscle !== undefined && b.muscle !== undefined ? b.muscle - a.muscle : undefined,
    weeks,
  };
}
