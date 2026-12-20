// Runs the docs/training-reference.md section 10 checks against the plan in src/data/gymPlan.ts and prints
// every failure. Part of `npm run build`; it never fails the build — the owner decides what to change.
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = mkdtempSync(join(tmpdir(), 'plancheck-'));
const out = join(dir, 'check.mjs');
try {
  await build({ entryPoints: ['src/lib/planCheck.ts'], bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error' });
  const { checkPlan, weeklySets } = await import(pathToFileURL(out).href);
  const week = weeklySets();
  console.log('\nPlan check (docs/training-reference.md §10)');
  console.log('  sets a week: ' + Object.entries(week).sort((a, b) => b[1] - a[1]).map(([m, v]) => `${m} ${Math.round(v * 10) / 10}`).join(' · '));
  const res = checkPlan();
  for (const r of res) console.log(`  ${r.ok ? 'PASS' : 'FAIL'} ${r.n}. ${r.name} — ${r.detail}`);
  const fails = res.filter(r => !r.ok).length;
  console.log(`  ${fails ? fails + ' check(s) failed' : 'all checks pass'}\n`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
