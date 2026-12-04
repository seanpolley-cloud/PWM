// Builds every page in src/pages into public/<slug>.html.  Run: node src/build.mjs
import { readdir, writeFile } from 'node:fs/promises';
import { render } from './layout.mjs';

const dir = new URL('./pages/', import.meta.url);
const out = new URL('../public/', import.meta.url);
const files = (await readdir(dir)).filter((f) => f.endsWith('.mjs')).sort();
const required = ['slug', 'title', 'description', 'body'];

for (const f of files) {
  const { default: page } = await import(new URL(f, dir));
  const missing = required.filter((k) => page[k] === undefined);
  if (missing.length) throw new Error(`${f} is missing ${missing.join(', ')}`);
  const name = page.slug === '' ? 'index' : page.slug;
  await writeFile(new URL(`${name}.html`, out), render(page));
  console.log(`built /${page.slug}`);
}
console.log(`${files.length} pages`);
