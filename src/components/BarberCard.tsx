import { useState } from 'react';
import { Scissors, Copy, Check } from 'lucide-react';

/*
 * Aura → Face · Hair · Style → Hair: "Your cut & beard — exact lengths".
 * Pick face shape, hair type, thickness, hairline and beard growth (prefilled
 * from the latest J.A.R.V.I.S. face scan in gymforge_face_dossier when there
 * is one) and get a haircut with fade verdict and lengths per area, a beard
 * with mm per area, and a script to read to the barber. Choices are saved in
 * gymforge_barber, so they sync.
 */

type Shape = 'oval' | 'round' | 'square' | 'long' | 'heart' | 'diamond' | 'triangle';
type HairType = 'straight' | 'wavy' | 'curly' | 'coily';
type Thick = 'fine' | 'medium' | 'thick';
type Line = 'full' | 'maturing' | 'receding';
type Growth = 'full' | 'patchy' | 'little';
interface Pick { shape: Shape; type: HairType; thick: Thick; line: Line; growth: Growth }

const K = 'gymforge_barber';
const SHAPES: [Shape, string, string][] = [
  ['oval', 'Oval', 'A bit longer than wide, jaw slightly narrower than forehead, soft curves'],
  ['round', 'Round', 'About as wide as long, full cheeks, soft jaw'],
  ['square', 'Square', 'Forehead, cheekbones and jaw all similar width, strong angular jaw'],
  ['long', 'Long / oblong', 'Clearly longer than wide, straight sides'],
  ['heart', 'Heart', 'Wide forehead, narrower jaw, pointed chin'],
  ['diamond', 'Diamond', 'Cheekbones widest, narrow forehead and chin'],
  ['triangle', 'Triangle', 'Jaw wider than forehead'],
];
const OPTS = {
  type: [['straight', 'Straight'], ['wavy', 'Wavy'], ['curly', 'Curly'], ['coily', 'Coily / afro']] as [HairType, string][],
  thick: [['fine', 'Fine / thin'], ['medium', 'Medium'], ['thick', 'Thick']] as [Thick, string][],
  line: [['full', 'Full'], ['maturing', 'Slightly up at temples'], ['receding', 'Receding']] as [Line, string][],
  growth: [['full', 'Full'], ['patchy', 'Patchy'], ['little', 'Barely grows']] as [Growth, string][],
};

/** Read the latest face scan, if there is one, to prefill the picks. */
function fromScan(): Partial<Pick> & { found: boolean } {
  try {
    const d = JSON.parse(localStorage.getItem('gymforge_face_dossier') || 'null');
    if (!d) return { found: false };
    const out: Partial<Pick> & { found: boolean } = { found: true };
    const f = String(d.faceShape ?? '').toLowerCase();
    const shape = (['oval', 'round', 'square', 'heart', 'diamond', 'triangle'] as Shape[]).find(s => f.includes(s))
      ?? (/(oblong|long|rectang)/.test(f) ? 'long' : /pear/.test(f) ? 'triangle' : undefined);
    if (shape) out.shape = shape;
    const hp = d.hairProfile ?? {};
    const t = String(hp.type ?? '').toLowerCase();
    out.type = /(coil|afro|kink|4[abc])/.test(t) ? 'coily' : /curl|3[abc]/.test(t) ? 'curly' : /wav|2[abc]/.test(t) ? 'wavy' : t ? 'straight' : undefined;
    const den = String(hp.density ?? '').toLowerCase();
    out.thick = /(thin|fine|low|sparse)/.test(den) ? 'fine' : /(thick|high|dense)/.test(den) ? 'thick' : den ? 'medium' : undefined;
    const nw = parseInt(String(hp.norwood ?? '').replace(/\D/g, ''), 10);
    const hl = String(hp.hairline ?? '').toLowerCase();
    out.line = nw >= 3 || /reced/.test(hl) ? 'receding' : nw === 2 || /matur/.test(hl) ? 'maturing' : (hl || nw) ? 'full' : undefined;
    Object.keys(out).forEach(k => (out as Record<string, unknown>)[k] === undefined && delete (out as Record<string, unknown>)[k]);
    return out;
  } catch { return { found: false }; }
}

const DEFAULT: Pick = { shape: 'oval', type: 'straight', thick: 'medium', line: 'full', growth: 'full' };

// ---------- The haircut ----------
interface Cut { name: string; fade: string; top: string; sides: string; back: string; fringe: string; avoid: string; why: string; product: string }

function haircut(p: Pick): Cut {
  const base: Record<Shape, Cut> = {
    oval: { name: 'Textured crop or a short side part', fade: 'Mid taper (or a low fade if you want it sharper). Your face takes either.', top: '5-7cm, scissor cut, texturised', sides: '#2 at the bottom blending to #3-#4 by the temples', back: 'Tapered to #1-#2 at the nape', fringe: 'Pushed forward and slightly up, or parted', avoid: 'A fringe so heavy it hides the face — you have nothing to hide', why: 'Oval is the most balanced shape, so the aim is just to keep it in proportion: some height, clean sides.', product: 'Matte clay' },
    round: { name: 'Textured quiff — height on top, tight sides', fade: 'Mid-to-high fade, down to #0.5 or skin. Short sides make the face look narrower and longer.', top: '6-8cm, swept up and back with texture', sides: '#0.5-#1 at the bottom, fading to #2 by the temple', back: 'Faded to match the sides', fringe: 'Up and off the forehead — never straight down', avoid: 'Flat fringes, bowl shapes, and long fluffy sides — they all add roundness', why: 'Round faces need length: height on top and tight sides draw the eye up and slim the cheeks.', product: 'Pre-styler (sea salt or volumising spray) + matte paste for hold' },
    square: { name: 'Textured crop, or a soft side part', fade: 'Low or mid taper. You can wear short sides, but keep the top soft — your jaw is already strong.', top: '5-7cm, choppy texture rather than sharp lines', sides: '#2 blending to #3', back: 'Tapered to #2, natural neckline', fringe: 'Messy forward, or a loose side part', avoid: 'Flat-tops and harsh geometric lines — they make a square face boxy', why: 'A square jaw is the most masculine shape; the cut should soften the corners, not repeat them.', product: 'Matte paste' },
    long: { name: 'French crop / textured fringe — NO height', fade: 'Low taper only. A high fade makes a long face look longer — skip it.', top: '5-7cm, pushed FORWARD, not up', sides: 'Keep some bulk: #3-#4, or scissor-cut over the ears', back: 'Low taper to #2', fringe: 'Forward, covering a third to half of the forehead', avoid: 'Quiffs, pompadours and high skin fades — every one adds length', why: 'A long face needs width and a shorter forehead: a fringe cuts the length, fuller sides add width.', product: 'Light matte cream or clay, worked forward' },
    heart: { name: 'Fringe-forward crop or a mid-length side part', fade: 'Low taper. Keep some weight at the sides.', top: '5-7cm, forward or to one side', sides: '#3-#4, so the narrow jaw is not exaggerated', back: 'Low taper to #2', fringe: 'Forward or swept across — narrows the forehead', avoid: 'Slicked-back styles and big volume on top — they widen the forehead', why: 'A wide forehead and narrow chin: cover some forehead with hair, and add weight lower down with the beard.', product: 'Matte cream' },
    diamond: { name: 'Textured fringe or a soft side-swept crop', fade: 'Low taper, not a high fade — a tight high fade exaggerates wide cheekbones.', top: '5-7cm with volume near the forehead', sides: '#3 minimum, fuller at the temples', back: 'Low taper', fringe: 'Forward or swept — adds width at the narrow forehead', avoid: 'Very tight sides and spiky height', why: 'Cheekbones are your widest point; widen the forehead with hair and the chin with the beard to balance it.', product: 'Matte clay' },
    triangle: { name: 'Textured crop with volume on top and at the temples', fade: 'Low taper — keep some width up top.', top: '6-7cm, textured with lift', sides: '#3 at the temples, tapering lower down', back: 'Low taper', fringe: 'Lifted and textured, not flat', avoid: 'Very short tops and tight temples — they make the jaw look heavier', why: 'The jaw is wider than the forehead, so add width and volume high up to balance it.', product: 'Volumising spray + matte clay' },
  };
  const c = { ...base[p.shape] };

  // Hair type
  if (p.type === 'wavy') { c.top = c.top.replace(/(\d)-(\d)cm/, (_, a, b) => `${+a + 1}-${+b + 1}cm`) + ' — let the wave show'; c.product = 'Curl cream or sea-salt spray, air-dry or diffuse'; }
  if (p.type === 'curly') {
    c.top = '7-10cm of curls on top, cut dry with scissors so the barber sees how each curl sits';
    c.fade = p.shape === 'long' ? 'Low taper — curls already add height' : 'Low or mid taper/fade — curly tops look best with clean sides';
    c.product = 'Leave-in conditioner + curl cream on soaking-wet hair; scrunch, then do not touch it while it dries';
    c.avoid += '. Never short curls on top with long sides (the triangle shape)';
  }
  if (p.type === 'coily') {
    c.name = p.shape === 'long' ? 'Short sponge-twist or low cut with a soft shape-up' : 'Short twists / sponge top with a fade';
    c.top = p.shape === 'long' ? '1.5-3cm, kept rounded rather than tall' : '2-5cm (twists or a sponge texture)';
    c.sides = p.shape === 'long' || p.shape === 'heart' || p.shape === 'diamond' ? 'Low fade from #0.5 to #2' : 'Mid or high fade from skin to #1-#2';
    c.back = 'Faded to match';
    c.fringe = 'Natural hairline line-up — keep it on your real hairline, never pushed back';
    c.fade = c.sides;
    c.product = 'Leave-in moisturiser + a light curl sponge or twist gel; durag or satin pillowcase at night';
    c.avoid = 'Line-ups pushed behind your natural hairline — they look sharp for a week and recede your hairline over years';
  }
  // Thickness
  if (p.thick === 'fine') { c.top += '. Fine hair: keep it at the shorter end and choppy — length goes flat'; c.product = 'Volumising pre-styler + matte clay (never gel or wax)'; }
  if (p.thick === 'thick' && p.type !== 'coily') c.top += '. Thick hair: ask for the weight to be taken out (thinning scissors / point cutting), keep the length';
  // Hairline
  if (p.line === 'maturing') { c.fringe = 'Messy and forward — covers the temples. Slightly higher temples are normal at 19 and not a bald spot'; c.avoid += '. No slicked-back or tight side parts that show the temples'; }
  if (p.line === 'receding') {
    c.name = 'Short textured crop with a forward fringe';
    c.top = '3-4cm, choppy and forward';
    c.fringe = 'Forward and textured, cut short and slightly uneven so it does not show a hard line';
    c.fade = 'Mid fade — short sides make the top look fuller';
    c.sides = '#1 fading to #2';
    c.avoid = 'Long hair combed forward or over — it shows more scalp, not less. If it keeps going, a #2-#3 buzz with a low fade looks sharper than hiding it';
  }
  return c;
}

// ---------- The beard ----------
interface Beard { style: string; cheeks: string; jaw: string; chin: string; tache: string; neck: string; cheekLine: string; neckline: string; why: string; upkeep: string }

function beard(p: Pick): Beard {
  const neckline = 'One to two fingers above the Adam\'s apple, a soft U curving up to just behind each earlobe. Everything below it shaved clean.';
  const cheekLine = 'Leave your natural line; only remove strays above it. Never a high, sharp, drawn-on line.';
  if (p.growth === 'little') return {
    style: 'Clean-shaven, or 1-3 days of stubble', cheeks: '0-1.5mm', jaw: '0-1.5mm', chin: '0-1.5mm', tache: '0-1.5mm', neck: 'Shaved',
    cheekLine, neckline: 'If you keep stubble: same line — one to two fingers above the Adam\'s apple.',
    why: 'Sparse growth looks best short or gone. At 19 beards often fill in over the next 3-6 years, so re-test every year.',
    upkeep: 'Shave or trim with no guard (0.5-1mm) every 2-3 days. Moisturise after.',
  };
  if (p.growth === 'patchy') return {
    style: 'Even short stubble — the length where it connects', cheeks: '2-3mm', jaw: '3mm', chin: '3-4mm', tache: '2-3mm', neck: 'Fade 2mm → 0 at the neckline',
    cheekLine: 'Low and natural — shave anything isolated above the patches.', neckline,
    why: 'Short stubble hides gaps; length makes them obvious. A crisp neckline makes even light stubble read as a jawline.',
    upkeep: 'Trim every 3-4 days at 3mm (#1). Grow it out for 6 weeks once a year to check whether it has filled in.',
  };
  const B: Record<Shape, Omit<Beard, 'neckline' | 'cheekLine' | 'upkeep'>> = {
    oval: { style: 'Heavy stubble / short boxed beard', cheeks: '4-5mm', jaw: '5-6mm', chin: '6-8mm', tache: '4-5mm, trimmed off the lip', neck: 'Fade 3mm → 0 at the neckline', why: 'Balanced face: keep it even, a touch fuller at the chin to sharpen the jawline.' },
    round: { style: 'Short sides, longer chin (a short "anchor" or tapered chin beard)', cheeks: '2-3mm', jaw: '3-4mm', chin: '10-15mm, squared off', tache: '4-5mm', neck: 'Fade 2mm → 0', why: 'Tight sides and length at the chin pull the face longer and draw a jaw where there is softness.' },
    square: { style: 'Heavy stubble, chin slightly fuller and rounded', cheeks: '3-4mm', jaw: '4-5mm', chin: '6-8mm, rounded', tache: '4mm', neck: 'Fade 3mm → 0', why: 'Your jaw is already strong — keep the sides short so it shows, and soften the corners at the chin.' },
    long: { style: 'Short boxed beard: fuller sides, SHORT chin', cheeks: '6-8mm', jaw: '6-8mm', chin: '4-6mm (shorter than the sides)', tache: '5mm', neck: 'Fade 3mm → 0', why: 'A long face needs width, not length. Fuller sides widen it; a long chin beard would stretch it.' },
    heart: { style: 'Fuller lower beard — weight at the jaw and chin', cheeks: '3-4mm', jaw: '6-8mm', chin: '8-12mm', tache: '4-5mm', neck: 'Fade 3mm → 0', why: 'Adds the width your narrow jaw and chin lack, balancing the wider forehead.' },
    diamond: { style: 'Short cheeks, fuller chin and jaw', cheeks: '3mm', jaw: '6mm', chin: '8-10mm', tache: '4-5mm', neck: 'Fade 3mm → 0', why: 'Keep the cheeks (your widest point) short and build out the narrow chin.' },
    triangle: { style: 'Even stubble, kept short on the jaw', cheeks: '4-5mm', jaw: '3-4mm', chin: '4-5mm', tache: '4mm', neck: 'Fade 2mm → 0', why: 'The jaw is already your widest point, so do not bulk it out — keep it tight and tidy.' },
  };
  return { ...B[p.shape], cheekLine: p.shape === 'round' ? 'Slightly lower and angled down toward the mouth corners — it slims the cheeks. Keep it natural, not razor-sharp.' : cheekLine, neckline, upkeep: 'Trim weekly with guards set to the lengths above; neckline and cheek strays every 2-3 days. Beard oil once it is past 5mm.' };
}

// ---------- Doing it yourself: OneBlade fade plan ----------
// OneBlade 360's 5-in-1 comb clicks 1-5mm (the standard OneBlade has 1, 3 and 5mm combs); no comb = near-shave.
const MAXC = 5;
/** Top of a "4-5mm" style range → the comb setting to START at (always start long; you can go shorter). */
function setting(s: string): { mm: number; over: boolean; raw: number } {
  const m = s.match(/(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))?mm/);
  if (!m) return { mm: 0, over: false, raw: 0 };
  const top = Math.ceil(parseFloat(m[2] ?? m[1]));
  return { mm: Math.min(MAXC, Math.max(1, top)), over: top > MAXC, raw: top };
}
const comb = (x: { mm: number; over: boolean }) => (x.over ? `${MAXC}mm (max)` : `${x.mm}mm`);

export function diyPlan(p: Pick, c: Cut, b: Beard): [string, string][] {
  // Sides cut very short (skin/#0.5/#1) → sideburns get SHORTER going up; otherwise they get longer to meet #2+ hair.
  const shortSides = /skin|#0\.5|#1 /.test(c.sides);
  const cheek = setting(b.cheeks), jaw = setting(b.jaw), chin = setting(b.chin);
  if (p.growth === 'little') return [
    ['Whole face', 'No comb (or the 1mm comb for a shadow) every 2-3 days, against the grain.'],
    ['Sideburns', `Level with the middle of your ear, at ${shortSides ? '1mm' : '3mm'} — just tidy, no fade needed.`],
    ['Neckline', 'No comb, blade flat: everything below one to two fingers above the Adam\'s apple.'],
  ];
  const longest = [cheek, jaw, chin].reduce((a, x) => (x.raw > a.raw ? x : a));
  const steps: [string, string][] = [
    ['1. Prep', 'Dry, clean beard, combed out. Work in good light with a hand mirror. Comb flat on the skin, move AGAINST the grain (upwards on the neck, slightly down-and-back on the cheeks).'],
    ...([cheek, jaw, chin].some(x => x.over) ? [['Heads up — your lengths go past 5mm', 'The comb tops out at 5mm, so "(max)" below means: grow that area past 5mm and only tidy its shape with scissors, or use a beard trimmer with longer guards for it. Everything 5mm and under, the OneBlade does perfectly.'] as [string, string]] : []),
    ['2. Whole beard at the longest length', `Comb on ${comb(longest)}, go over everything. This evens it out before you start shaping.`],
  ];
  if (jaw.raw > cheek.raw || chin.raw > cheek.raw) {
    const parts = [`Comb on ${comb(cheek)}: cheeks and the upper part of the sides.`];
    if (jaw.raw > cheek.raw && jaw.mm > cheek.mm) parts.push(`Then ${comb(jaw)} along the jaw.`);
    if (chin.raw > jaw.raw) parts.push(`Leave the chin longest${chin.over ? ' — over 5mm it is simply not trimmed shorter; tidy its shape with scissors' : ` at ${comb(chin)}`}.`);
    parts.push('At each border, flick the blade away from the face (a scooping "C" motion) so there is no line.');
    steps.push(['3. Cheeks shorter, chin longest', parts.join(' ')]);
  } else if (jaw.raw < cheek.raw || chin.raw < cheek.raw) {
    steps.push(['3. Jaw and chin shorter', `Cheeks stay at ${comb(cheek)}. Jaw at ${comb(jaw)}, chin at ${comb(chin)} — your face wants width at the sides, not length. Scoop out at each border.`]);
  } else {
    steps.push(['3. Even all over', `Everything at ${comb(cheek)} — your style is one even length.`]);
  }
  const top = shortSides ? 1 : Math.min(MAXC, Math.max(cheek.mm + 2, 3));
  const mid = shortSides ? Math.max(1, Math.min(2, cheek.mm - 1)) : Math.min(MAXC, cheek.mm + 1);
  steps.push(['4. Sideburns — the fade into your hair', shortSides
    ? `Your sides are cut very short, so the sideburn gets SHORTER going up. Ear lobe level: ${cheek.mm}mm (same as cheeks). Middle of the ear: ${mid}mm. Top of the ear, where it meets the hair: 1mm. Each band about 1.5cm tall, scooping out at the top of each.`
    : `Your sides are left longer (#2+ = 6mm+), so the sideburn gets LONGER going up. Ear lobe level: ${cheek.mm}mm (same as cheeks). Middle of the ear: ${mid}mm. Top of the ear: ${top}mm — anything above that is the barber's job, or scissors.`]);
  steps.push(['5. Under the jaw — the jawline fade', `From the jawbone down: the first two finger-widths at ${Math.min(jaw.mm, 3)}mm, the last finger-width above the neckline at 1mm, then no comb on the neckline and everything below it. This band of fading is what draws the jaw in photos.`]);
  steps.push(['6. Lines', 'Comb off. Neckline: one to two fingers above the Adam\'s apple, a U up to behind each earlobe — blade flat, everything below. Cheek line: only remove strays above your natural line. Moustache: comb it down and use the blade\'s edge to clear the lip line.']);
  steps.push(['7. Check and repeat', 'Look at both sides in two mirrors, side-on as well as front-on. Redo the fade every 4-7 days; lines every 2-3 days. Start longer than you think — you can always go shorter, never back.']);
  return steps;
}

function Chips<T extends string>({ value, opts, onPick }: { value: T; opts: [T, string][]; onPick: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {opts.map(([v, l]) => (
        <button key={v} onClick={() => onPick(v)} aria-pressed={value === v}
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${value === v ? 'bg-cyan-400/15 border-cyan-300/50 text-cyan-100' : 'border-white/10 text-gray-500'}`}>{l}</button>
      ))}
    </div>
  );
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="grid grid-cols-[5.5rem_1fr] gap-2 py-1.5 border-b border-white/5 last:border-0">
    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{k}</span>
    <span className="text-[13px] text-gray-200 leading-relaxed">{v}</span>
  </div>
);

export default function BarberCard() {
  const [scan] = useState(fromScan);
  const [p, setP] = useState<Pick>(() => {
    try { const s = JSON.parse(localStorage.getItem(K) || 'null'); if (s) return { ...DEFAULT, ...s }; } catch { /* ignore */ }
    const { found: _f, ...rest } = scan; void _f;
    return { ...DEFAULT, ...rest };
  });
  const [copied, setCopied] = useState(false);
  const set = <K2 extends keyof Pick>(k: K2, v: Pick[K2]) => {
    const next = { ...p, [k]: v };
    setP(next);
    try { localStorage.setItem(K, JSON.stringify(next)); } catch { /* quota */ }
  };
  const c = haircut(p);
  const b = beard(p);
  // First sentence only — split on '. ' so guard numbers like #0.5 survive.
  const first = (t: string) => t.split(/\.\s/)[0].replace(/\.$/, '');
  const script = `${c.name}. Top: ${first(c.top)}. Sides: ${c.sides}. Back: ${c.back}. ${first(c.fade)}. Tapered neckline, not squared. Fringe: ${first(c.fringe).toLowerCase()}.${p.growth === 'little' ? '' : ` Beard: cheeks ${b.cheeks}, jaw ${b.jaw}, chin ${b.chin}, neckline one to two fingers above the Adam's apple.`}`;
  const diy = diyPlan(p, c, b);
  const copy = () => { navigator.clipboard?.writeText(script).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {}); };

  return (
    <div className="bg-[#111] border border-cyan-400/30 rounded-2xl p-4 space-y-4" data-testid="barber-card">
      <div>
        <h3 className="font-black text-cyan-200 flex items-center gap-2"><Scissors size={16} /> Your cut &amp; beard — exact lengths</h3>
        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
          {scan.found ? 'Filled in from your last face scan — change anything that looks wrong.' : 'Pick what matches you. For an accurate face shape, run the J.A.R.V.I.S. Scan tab — it fills this in.'}
          {' '}Guards: #0.5 = 1.5mm · #1 = 3mm · #2 = 6mm · #3 = 9mm · #4 = 12mm.
        </p>
      </div>

      <div className="space-y-2.5">
        <div>
          <p className="text-[11px] font-bold text-gray-400 mb-1">Face shape</p>
          <Chips value={p.shape} opts={SHAPES.map(([v, l]) => [v, l])} onPick={v => set('shape', v)} />
          <p className="text-[11px] text-gray-500 mt-1">{SHAPES.find(s => s[0] === p.shape)![2]}. To check: hair back, photo straight on, compare forehead, cheekbone and jaw width with face length.</p>
        </div>
        <div><p className="text-[11px] font-bold text-gray-400 mb-1">Hair type</p><Chips value={p.type} opts={OPTS.type} onPick={v => set('type', v)} /></div>
        <div><p className="text-[11px] font-bold text-gray-400 mb-1">Thickness</p><Chips value={p.thick} opts={OPTS.thick} onPick={v => set('thick', v)} /></div>
        <div><p className="text-[11px] font-bold text-gray-400 mb-1">Hairline</p><Chips value={p.line} opts={OPTS.line} onPick={v => set('line', v)} /></div>
        <div><p className="text-[11px] font-bold text-gray-400 mb-1">Beard growth</p><Chips value={p.growth} opts={OPTS.growth} onPick={v => set('growth', v)} /></div>
      </div>

      <div className="rounded-xl border border-white/8 bg-black/25 p-3" data-testid="barber-cut">
        <p className="text-[10px] font-black uppercase tracking-[0.15em] text-cyan-300/90">The haircut</p>
        <p className="font-bold text-white mt-0.5">{c.name}</p>
        <p className="text-xs text-gray-400 leading-relaxed mt-1">{c.why}</p>
        <div className="mt-2">
          <Row k="Fade?" v={c.fade} />
          <Row k="Top" v={c.top} />
          <Row k="Sides" v={c.sides} />
          <Row k="Back" v={c.back} />
          <Row k="Fringe" v={c.fringe} />
          <Row k="Product" v={c.product} />
          <Row k="Avoid" v={c.avoid} />
        </div>
      </div>

      <div className="rounded-xl border border-white/8 bg-black/25 p-3" data-testid="barber-beard">
        <p className="text-[10px] font-black uppercase tracking-[0.15em] text-cyan-300/90">Facial hair</p>
        <p className="font-bold text-white mt-0.5">{b.style}</p>
        <p className="text-xs text-gray-400 leading-relaxed mt-1">{b.why}</p>
        <div className="mt-2">
          <Row k="Cheeks" v={b.cheeks} />
          <Row k="Jaw / sides" v={b.jaw} />
          <Row k="Chin" v={b.chin} />
          <Row k="Moustache" v={b.tache} />
          <Row k="Under jaw" v={b.neck} />
          <Row k="Cheek line" v={b.cheekLine} />
          <Row k="Neckline" v={b.neckline} />
          <Row k="Upkeep" v={b.upkeep} />
        </div>
        <p className="text-[11px] text-cyan-100/80 bg-cyan-500/[0.07] rounded-lg px-2.5 py-2 mt-2 leading-relaxed">
          For the jawline: the neckline is the trick. A clean line one to two fingers above the Adam&apos;s apple, with the hair just above it faded shorter, draws a shadow exactly where the jaw should be — in person and in photos. Set it too high (on the jawbone) and it shrinks your jaw.
        </p>
      </div>

      <div className="rounded-xl border border-white/8 bg-black/25 p-3" data-testid="barber-diy">
        <p className="text-[10px] font-black uppercase tracking-[0.15em] text-cyan-300/90">Do it yourself — Philips OneBlade</p>
        <p className="text-xs text-gray-400 leading-relaxed mt-1">Built from your lengths above. The OneBlade 360&apos;s 5-in-1 comb clicks 1-5mm (the basic OneBlade has 1, 3 and 5mm combs); no comb is a near-shave.</p>
        <ol className="mt-2 space-y-2">
          {diy.map(([t, d]) => (
            <li key={t}><p className="text-[13px] font-semibold text-gray-100">{t}</p><p className="text-xs text-gray-400 leading-relaxed">{d}</p></li>
          ))}
        </ol>
      </div>

      <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/[0.05] p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-black uppercase tracking-[0.15em] text-cyan-300/90">Read this to the barber</p>
          <button onClick={copy} className="inline-flex items-center gap-1 text-[11px] text-cyan-200 border border-cyan-300/30 rounded-lg px-2 py-1">{copied ? <Check size={12} /> : <Copy size={12} />}{copied ? 'Copied' : 'Copy'}</button>
        </div>
        <p className="text-[13px] text-gray-200 leading-relaxed mt-1.5" data-testid="barber-script">"{script}"</p>
        <p className="text-[11px] text-gray-500 mt-1.5">Bring two photos of the cut on someone with your hair type. Every 3-4 weeks; book the next one before you leave.</p>
      </div>
    </div>
  );
}
