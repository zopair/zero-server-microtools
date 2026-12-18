// Static verification of the promise the programme makes: every tool is one
// self-contained file, works offline, is tested, and is documented.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, TOOLS_DIR, toolDirs, loadCore, loadHtml } from './core-harness.mjs';

const MAX_BYTES = 200 * 1024;
const FORBIDDEN = [
  [/https?:\/\//i, 'external URL (tools must not reference the network)'],
  [/<script[^>]+\bsrc\s*=/i, 'external script'],
  [/<link\b/i, 'external stylesheet or resource link'],
  [/@import/i, 'CSS @import'],
  [/\bfetch\s*\(/, 'fetch()'],
  [/XMLHttpRequest/, 'XMLHttpRequest'],
  [/new\s+WebSocket/, 'WebSocket'],
  [/new\s+EventSource/, 'EventSource'],
  [/sendBeacon/, 'sendBeacon'],
  [/new\s+Worker/, 'Worker'],
  [/\bimport\s*\(/, 'dynamic import()'],
  [/<iframe\b/i, 'iframe'],
  [/navigator\.sendBeacon|localStorage\.setItem\(['"]telemetry/i, 'telemetry'],
];
const MERGE_MARKER = /^(?:<{7}\s.*|={7}\s*|>{7}\s.*|\|{7}\s.*)$/m;
const REQUIRED_README = [
  ['Problem', /^##\s+Problem/m],
  ['Who it is for', /^##\s+Who it is for/m],
  ['What it does', /^##\s+What it does/m],
  ['How to run it offline', /^##\s+How to run it offline/m],
  ['Inputs', /^##\s+Inputs/m],
  ['Outputs', /^##\s+Outputs/m],
  ['Limits', /^##\s+Limits/m],
  ['Tests', /^##\s+Tests/m],
  ['Licence', /^##\s+Licence/m],
];

let errors = 0;
const fail = (slug, msg) => { console.error(`FAIL ${slug}: ${msg}`); errors++; };

const dirs = toolDirs();
if (dirs.length === 0) fail('repo', 'no tool directories found');

const documentation = ['README.md', 'PLAN.md', 'LICENSE', 'LICENSING.md', 'NOTICE'];
for (const slug of dirs) documentation.push('tools/' + slug + '/README.md', 'tools/' + slug + '/POST.md');
for (const path of documentation) {
  const fullPath = join(ROOT, path);
  if (existsSync(fullPath) && MERGE_MARKER.test(readFileSync(fullPath, 'utf8'))) {
    fail(path, 'contains an unresolved merge-conflict marker');
  }
}

for (const slug of dirs) {
  const dir = join(TOOLS_DIR, slug);
  const htmlPath = join(dir, 'index.html');
  const readmePath = join(dir, 'README.md');
  const testPath = join(dir, 'tests', 'core.test.mjs');
  for (const [p, label] of [[htmlPath, 'index.html'], [readmePath, 'README.md'], [testPath, 'tests/core.test.mjs']]) {
    if (!existsSync(p)) fail(slug, `missing ${label}`);
  }
  if (!existsSync(htmlPath) || !existsSync(readmePath)) continue;

  const bytes = statSync(htmlPath).size;
  if (bytes > MAX_BYTES) fail(slug, `index.html is ${bytes} bytes, over the ${MAX_BYTES} byte budget`);

  const html = loadHtml(htmlPath);
  for (const [re, label] of FORBIDDEN) {
    if (re.test(html)) fail(slug, `contains ${label}`);
  }
  if (!/<script id="core">/.test(html)) fail(slug, 'no <script id="core"> block');
  if (!/location\.hash\s*===\s*['"]#selftest['"]/.test(html)) fail(slug, 'no #selftest hook');
  if (!/document\.body\.dataset\.selftest/.test(html)) fail(slug, 'selftest does not publish a result');
  if (!/No network|no network/.test(html)) fail(slug, 'page does not state the offline promise');

  try {
    const core = loadCore(htmlPath);
    if (!core || !core.meta || core.meta.id !== slug) fail(slug, 'CORE.meta.id does not match the folder name');
  } catch (e) {
    fail(slug, 'core does not load: ' + e.message);
  }

  const readme = readFileSync(readmePath, 'utf8');
  for (const [label, re] of REQUIRED_README) {
    if (!re.test(readme)) fail(slug, `README is missing the "${label}" section`);
  }
  if (!/ALY HUSSEIN ZOPAIR/.test(readme)) fail(slug, 'README does not carry the copyright line');
}

console.log(`verify: ${dirs.length} tool(s) checked, ${errors} problem(s)`);
process.exit(errors ? 1 : 0);
