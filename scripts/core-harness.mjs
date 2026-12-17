// Loads the core script out of a tool's single HTML file, so the tests exercise
// exactly the code that ships - there is no separate source file to drift.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const TOOLS_DIR = join(ROOT, 'tools');

export function loadHtml(htmlPath) {
  return readFileSync(htmlPath, 'utf8');
}

export function extractCoreSource(html) {
  const m = html.match(/<script id="core">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('no <script id="core"> block found');
  return m[1];
}

export function loadCore(htmlPath) {
  const src = extractCoreSource(loadHtml(htmlPath));
  // The core block is DOM-free by contract, so it can be evaluated as a plain
  // function body. It must end by defining CORE.
  const factory = new Function(src + '\n;return CORE;');
  return factory();
}

export function toolDirs() {
  return readdirSync(TOOLS_DIR)
    .filter((d) => /^\d{2}-/.test(d) && statSync(join(TOOLS_DIR, d)).isDirectory())
    .sort();
}

export function toolHtml(slug) {
  return join(TOOLS_DIR, slug, 'index.html');
}
