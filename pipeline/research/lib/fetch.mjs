// Download (and cache) only metadata files and flat file listings.
// Downloaded content is treated as data: parsed as JSON / text, never executed.
import { existsSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { LIBS, EXTRA } from '../sources.mjs';

export const DL = new URL('../.downloads/', import.meta.url).pathname;
const CDN = 'https://cdn.jsdelivr.net/npm';
const API = 'https://data.jsdelivr.com/v1/packages/npm';

export const safe = (s) => s.replace(/[@/]/g, '_');

async function get(url, dest, { force = false } = {}) {
  if (!force && existsSync(dest) && statSync(dest).size > 0) return dest;
  const res = await fetch(url, { headers: { 'user-agent': 'castalia-research' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(dest, buf);
  console.log(`  fetched ${url} (${(buf.length / 1024).toFixed(0)} KB)`);
  return dest;
}

export function listingPath(lib) {
  const { pkg, version } = LIBS[lib];
  return join(DL, 'listings', `${safe(pkg)}_${version}.json`);
}

export async function fetchAll() {
  mkdirSync(join(DL, 'listings'), { recursive: true });
  for (const lib of Object.keys(LIBS)) {
    const { pkg, version } = LIBS[lib];
    await get(`${API}/${pkg}@${version}?structure=flat`, listingPath(lib));
  }
  const L = (lib, p) => `${CDN}/${LIBS[lib].pkg}@${LIBS[lib].version}/${p}`;
  await get(L('lucide', 'tags.json'), join(DL, 'lucide-tags.json'));
  await get(`${CDN}/${EXTRA.lucideReact.pkg}@${EXTRA.lucideReact.version}/${EXTRA.lucideReact.path}`, join(DL, 'lucide-react-esm.txt'));
  await get(EXTRA.lucideCategories.url, join(DL, 'lucide-categories.json'));
  await get(L('tabler', 'icons.json'), join(DL, 'tabler-icons.json'));
  await get(L('phosphor', 'dist/index.mjs'), join(DL, 'phosphor-index.mjs.txt'));
  await get(EXTRA.materialMeta.url, join(DL, 'material-meta.txt'));
  try {
    await get(EXTRA.remixTags.url, join(DL, 'remix-tags.json'));
  } catch {
    await get(EXTRA.remixTags.fallback, join(DL, 'remix-tags.json'));
  }
  const bsDir = join(DL, 'bootstrap-docs');
  if (!existsSync(bsDir)) {
    mkdirSync(bsDir, { recursive: true });
    // Stream the tag tarball through tar, extracting only the icon front-matter .md files.
    execFileSync('/bin/sh', ['-c', `curl -sL "${EXTRA.bootstrapDocs.url}" | tar -xz -C "${bsDir}" --include='*/docs/content/icons/*.md'`]);
    console.log('  extracted bootstrap icon docs');
  }
}
