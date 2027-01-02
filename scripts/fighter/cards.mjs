/*
 * Draws the card pictures in src/assets/strikes from the same 3D fighter the app animates: <id>.webp is the grey body and
 * the opponent, <id>-m.webp the working muscles as a mask the page colours with the theme's accent.
 * Run after changing moves.ts or `lit` in data/strikes.ts:  node scripts/fighter/cards.mjs [id ...]
 */
import { createRequire } from 'node:module'; import { buildSync } from 'esbuild'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright/index.js');
const root = new URL('../../', import.meta.url).pathname, W = 340, H = 380;
const js = buildSync({ stdin: { contents: `
  import { Stage, parseMesh } from './src/lib/fighter/gl'; import { track, sceneAt, reach, fit, camOf } from './src/lib/fighter/play'; import { MOVES } from './src/lib/fighter/moves'; import { STRIKES, COMBOS } from './src/data/strikes';
  const AT = { slip: 760, roll: 800, parry: 690, pullback: 700, cover: 860, check: 800, catch: 880, axe: 860, checkhook: 840 };
  window.make = (b64, only) => { const c = document.createElement('canvas'); c.width = ${W * 2}; c.height = ${H * 2}; const st = new Stage(c, parseMesh(Uint8Array.from(atob(b64), x => x.charCodeAt(0)).buffer), true), rig = st.solver, small = document.createElement('canvas'); small.width = ${W}; small.height = ${H}; const x = small.getContext('2d'); const out = {};
    const bad = COMBOS.flatMap(k => k.ids).concat(STRIKES.map(s => s.id)).filter(i => !MOVES[i]); if (bad.length) throw new Error('no move for ' + bad);
    for (const s of STRIKES) { if (only.length && !only.includes(s.id)) continue; const tr = track(rig, [s.id]), t = AT[s.id] ?? MOVES[s.id].hit, sc = sceneAt(rig, tr, t); delete sc.hit; delete sc.trail;
      const all = reach(rig, tr, t, t, 0), half = all.length / 2, foe = all.slice(half), me = all.slice(0, half), head = foe.reduce((a, p) => p[1] > a[1] ? p : a), pts = me.concat([[head[0], head[1] - .1, head[2]]]), view = fit(pts, camOf(s.id), .07, ${W} / ${H}, .1);
      for (const [mode, k] of [[1, s.id], [2, s.id + '-m']]) { st.draw({ ...sc, view, accent: [1, 1, 1], lit: s.lit, mode }); x.clearRect(0, 0, ${W}, ${H}); x.imageSmoothingQuality = 'high'; x.filter = mode === 1 ? 'brightness(1.18)' : 'none'; x.drawImage(c, 0, 0, ${W}, ${H}); out[k] = small.toDataURL('image/webp', mode === 1 ? .82 : .7); } }
    return out; };`, resolveDir: root, loader: 'ts' }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
p.on('pageerror', e => console.error(e.message)); await p.setContent('<body>'); await p.addScriptTag({ content: js });
const out = await p.evaluate(([x, o]) => make(x, o), [fs.readFileSync(root + 'src/assets/fighter.bin').toString('base64'), process.argv.slice(2)]); await b.close();
let n = 0; for (const [k, u] of Object.entries(out)) { const buf = Buffer.from(u.split(',')[1], 'base64'); n += buf.length; fs.writeFileSync(`${root}src/assets/strikes/${k}.webp`, buf); }
console.log(Object.keys(out).length, 'pictures', Math.round(n / 1024), 'KB');
