// Builds the one-time standalone download for each tool: the single HTML file
// plus its README, zipped, ready to upload as one Gumroad product.
import { mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, TOOLS_DIR, toolDirs } from './core-harness.mjs';

const dist = join(ROOT, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const slug of toolDirs()) {
  const dir = join(TOOLS_DIR, slug);
  copyFileSync(join(dir, 'index.html'), join(dist, slug + '.html'));
  const zip = join(dist, slug + '.zip');
  const r = spawnSync('zip', ['-q', '-j', zip, join(dir, 'index.html'), join(dir, 'README.md')], { encoding: 'utf8' });
  if (r.status !== 0) {
    console.error('zip failed for ' + slug + ': ' + (r.stderr || r.error));
    process.exit(1);
  }
  console.log(slug + '  dist/' + slug + '.html  dist/' + slug + '.zip');
}
console.log('\npackage: ' + toolDirs().length + ' standalone packages in dist/');
