// Fails when any `[Ryan: …]` placeholder is left in site content or source,
// so a merge to main can't put one on the live site. Branch previews skip it.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { findPlaceholders } from '../src/lib/placeholders.ts';

const ROOTS = ['src/content', 'src/pages', 'src/components'];
const EXTENSIONS = /\.(json|mdoc|astro|ts)$/;

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (EXTENSIONS.test(entry.name)) yield path;
  }
}

const found = [];
for (const root of ROOTS) {
  for (const path of walk(root)) {
    for (const placeholder of findPlaceholders(readFileSync(path, 'utf8'))) {
      found.push(`${path}: ${placeholder}`);
    }
  }
}

if (found.length > 0) {
  console.error(`${found.length} placeholder(s) left:\n${found.join('\n')}`);
  process.exit(1);
}
console.log('No placeholders left.');
