// Rendered check: opens each tool in headless Chrome from the file system with
// #selftest, which makes the page load its own example, run it, and write the
// result summary onto <body data-selftest>. Proves the page works as a page,
// not only that its core functions pass unit tests.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, TOOLS_DIR, toolDirs } from './core-harness.mjs';

const only = process.argv.includes('--only')
  ? process.argv[process.argv.indexOf('--only') + 1]
  : null;
const shotsIdx = process.argv.indexOf('--shots');
const shotsDir = shotsIdx > -1 ? process.argv[shotsIdx + 1] : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });

const CANDIDATES = [process.env.CHROME_PATH, 'google-chrome', 'chromium', 'chromium-browser', 'chrome'].filter(Boolean);
const chrome = CANDIDATES.find((c) => {
  const r = spawnSync(c, ['--version'], { encoding: 'utf8' });
  return r.status === 0;
});
if (!chrome) {
  console.error('render-check: no Chrome/Chromium found (set CHROME_PATH)');
  process.exit(2);
}

function decodeAttr(s) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'");
}

let failed = 0;
const rows = [];
for (const slug of toolDirs()) {
  if (only && slug !== only) continue;
  const page = join(TOOLS_DIR, slug, 'index.html');
  if (!existsSync(page)) { rows.push([slug, 'MISSING index.html']); failed++; continue; }
  const url = 'file://' + page + '#selftest';
  const run = spawnSync(chrome, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--virtual-time-budget=4000', '--window-size=1280,1400', '--dump-dom', url,
  ], { encoding: 'utf8', timeout: 90000 });
  const dom = run.stdout || '';
  const m = dom.match(/data-selftest="([^"]*)"/);
  if (!m) { rows.push([slug, 'no selftest marker (page did not run its example)']); failed++; continue; }
  let result;
  try { result = JSON.parse(decodeAttr(m[1])); }
  catch (e) { rows.push([slug, 'selftest marker is not JSON: ' + decodeAttr(m[1]).slice(0, 120)]); failed++; continue; }
  const ok = result && result.ok === true;
  rows.push([slug, (ok ? 'PASS' : 'FAIL') + '  ' + (result.verdict || '') + '  ' + (result.summary || '')]);
  if (!ok) failed++;
  if (shotsDir) {
    const shot = join(shotsDir, slug + '.png');
    spawnSync(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
      '--virtual-time-budget=4000', '--window-size=1280,1600', '--screenshot=' + shot, url],
      { encoding: 'utf8', timeout: 90000 });
  }
}
const width = Math.max(...rows.map((r) => r[0].length), 4);
for (const [slug, line] of rows) console.log(slug.padEnd(width) + '  ' + line);
console.log(failed ? `\nrender-check: ${failed} tool(s) failed` : `\nrender-check: ${rows.length} tool(s) rendered and passed`);
process.exit(failed ? 1 : 0);
