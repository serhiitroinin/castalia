// Turn the cached metadata into research/libraries/<lib>.json: [{name, tags, categories, aliases?}]
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import { LIBS, EXTRA } from '../sources.mjs';
import { DL, listingPath } from './fetch.mjs';

export const OUT = new URL('../../../research/libraries/', import.meta.url).pathname;
const readJSON = (p) => JSON.parse(readFileSync(p, 'utf8'));
const files = (lib) => readJSON(listingPath(lib)).files.map((f) => f.name);

export function pascalToKebab(s) {
  return s
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .replace(/(\d)([a-zA-Z])/g, '$1-$2')
    .toLowerCase();
}
const ascii = (t) => /^[\x20-\x7e]+$/.test(t);
const cleanTags = (tags) => [...new Set((tags || []).map((t) => String(t).trim().toLowerCase()).filter((t) => t && ascii(t) && t !== '*new*' && t !== '*updated*'))];

// lucide-react export alias map: { 'trash-2': 'trash', 'alert-triangle': 'triangle-exclamation-point', ... }
export function lucideAliases() {
  const src = readFileSync(join(DL, 'lucide-react-esm.txt'), 'utf8');
  const map = {};
  for (const m of src.matchAll(/export \{([^}]*)\} from '\.\/icons\/([a-z0-9-]+)\.mjs'/g)) {
    const target = m[2];
    for (const a of m[1].matchAll(/default as (\w+)/g)) {
      const n = a[1];
      if (n.startsWith('Lucide') || n.endsWith('Icon')) continue;
      map[pascalToKebab(n)] = target;
    }
  }
  return map;
}

const H = {
  lucide() {
    const tags = readJSON(join(DL, 'lucide-tags.json'));
    const cats = readJSON(join(DL, 'lucide-categories.json'));
    const al = lucideAliases();
    const byTarget = {};
    for (const [a, t] of Object.entries(al)) if (a !== t) (byTarget[t] ||= []).push(a);
    return Object.keys(tags).map((name) => ({ name, tags: cleanTags(tags[name]), categories: cats[name] || [], aliases: (byTarget[name] || []).sort() }));
  },
  tabler() {
    const d = readJSON(join(DL, 'tabler-icons.json'));
    return Object.values(d).map((i) => ({ name: i.name, tags: cleanTags(i.tags), categories: i.category ? [i.category] : [], filled: !!i.styles?.filled }));
  },
  phosphor() {
    const src = readFileSync(join(DL, 'phosphor-index.mjs.txt'), 'utf8');
    // enum e = categories; parse `i.KEY = "value"` inside the `e = ...` IIFE.
    const enumSrc = src.match(/\be = \/\* @__PURE__ \*\/ \(\(i\) => \(([^;]*?)\)\)\(e \|\| \{\}\)/)[1];
    const E = Object.fromEntries([...enumSrc.matchAll(/i\.(\w+) = "([^"]+)"/g)].map((m) => [m[1], m[2]]));
    const out = [];
    for (const m of src.matchAll(/\{\s*name: "([^"]+)",\s*pascal_name: "[^"]+",\s*(?:alias: \{[^}]*\},\s*)?categories: \[([^\]]*)\],[\s\S]*?tags: \[([^\]]*)\]/g)) {
      const categories = [...m[2].matchAll(/e\.(\w+)/g)].map((x) => E[x[1]]).filter(Boolean);
      const tags = [...m[3].matchAll(/"([^"]*)"/g)].map((x) => x[1]);
      out.push({ name: m[1], tags: cleanTags(tags), categories });
    }
    return out;
  },
  heroicons() {
    return files('heroicons').filter((f) => f.startsWith('/24/outline/') && f.endsWith('.svg')).map((f) => ({ name: basename(f, '.svg'), tags: [], categories: [] }));
  },
  material() {
    const d = JSON.parse(readFileSync(join(DL, 'material-meta.txt'), 'utf8').replace(/^\)\]\}'\s*/, ''));
    return d.icons
      .filter((i) => !i.unsupported_families.includes('Material Symbols Outlined'))
      .map((i) => ({ name: i.name.replace(/_/g, '-'), tags: cleanTags(i.tags).slice(0, 15), categories: i.categories || [], popularity: i.popularity }));
  },
  iconoir() {
    return files('iconoir').filter((f) => f.startsWith('/icons/regular/') && f.endsWith('.svg')).map((f) => ({ name: basename(f, '.svg'), tags: [], categories: [] }));
  },
  remix() {
    const tagsByCat = readJSON(join(DL, 'remix-tags.json'));
    const tagOf = {};
    for (const [cat, m] of Object.entries(tagsByCat)) if (cat !== '_comment') for (const [n, t] of Object.entries(m)) tagOf[n] = String(t).split(',');
    const seen = new Map();
    for (const f of files('remix')) {
      const m = f.match(/^\/icons\/([^/]+)\/(.+)\.svg$/);
      if (!m) continue;
      const base = m[2].replace(/-(line|fill)$/, '');
      if (!seen.has(base)) seen.set(base, { name: base, tags: cleanTags(tagOf[base]), categories: [m[1]] });
    }
    return [...seen.values()];
  },
  radix() {
    return files('radix')
      .filter((f) => /^\/dist\/\w+Icon\.d\.ts$/.test(f))
      .map((f) => ({ name: pascalToKebab(basename(f, '.d.ts').replace(/Icon$/, '')), tags: [], categories: [] }));
  },
  bootstrap() {
    const docs = {};
    const walk = (d) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.name.endsWith('.md')) docs[basename(e.name, '.md')] = readFileSync(p, 'utf8');
      }
    };
    walk(join(DL, 'bootstrap-docs'));
    const fm = (src, key) => {
      const m = src.match(new RegExp(`^${key}:\\s*\\n((?:\\s+- .*\\n?)+)`, 'm'));
      return m ? m[1].split('\n').map((l) => l.replace(/^\s+- /, '').replace(/^["']|["']$/g, '').trim()).filter(Boolean) : [];
    };
    return files('bootstrap')
      .filter((f) => /^\/icons\/[^/]+\.svg$/.test(f))
      .map((f) => {
        const name = basename(f, '.svg');
        const src = docs[name] || '';
        return { name, tags: cleanTags(fm(src, 'tags')), categories: fm(src, 'categories') };
      });
  },
  fluent() {
    const seen = new Set();
    for (const f of files('fluent')) {
      const m = f.match(/^\/icons\/(.+?)_\d+_(regular|filled|light|color)\.svg$/);
      if (m) seen.add(m[1].replace(/_/g, '-'));
    }
    return [...seen].map((name) => ({ name, tags: [], categories: [] }));
  },
  hugeicons() {
    return files('hugeicons')
      .filter((f) => /^\/dist\/types\/\w+Icon\.d\.ts$/.test(f))
      .map((f) => ({ name: pascalToKebab(basename(f, '.d.ts').replace(/Icon$/, '')), tags: [], categories: [] }))
      .filter((i) => i.name && i.name !== 'index');
  },
};

export function harvestAll() {
  mkdirSync(OUT, { recursive: true });
  const summary = {};
  for (const lib of Object.keys(LIBS)) {
    const icons = H[lib]().sort((a, b) => a.name.localeCompare(b.name));
    // de-dupe by name
    const uniq = [...new Map(icons.map((i) => [i.name, i])).values()];
    const body = { library: LIBS[lib].label, package: LIBS[lib].pkg, version: LIBS[lib].version, count: uniq.length, icons: uniq };
    // one icon per line keeps the files diffable and compact
    const text = `{"library":${JSON.stringify(body.library)},"package":${JSON.stringify(body.package)},"version":${JSON.stringify(body.version)},"count":${body.count},"icons":[\n` + uniq.map((i) => JSON.stringify(i)).join(',\n') + '\n]}\n';
    writeFileSync(join(OUT, `${lib}.json`), text);
    summary[lib] = { package: body.package, version: body.version, count: uniq.length, withTags: uniq.filter((i) => i.tags.length).length, withCategories: uniq.filter((i) => i.categories.length).length };
    console.log(`  ${lib.padEnd(10)} ${String(uniq.length).padStart(5)} icons  tags:${summary[lib].withTags} cats:${summary[lib].withCategories}`);
  }
  writeFileSync(join(OUT, '_sources.json'), JSON.stringify({ libraries: summary, extra: EXTRA }, null, 2) + '\n');
  return summary;
}
