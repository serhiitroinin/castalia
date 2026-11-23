// Merge harvested library names + usage into Castalia concepts and write research/*.json + summary.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { normalize, idFromTokens, dedigit, hyphenize, SYN } from './normalize.mjs';
import { OUT as LIBDIR, lucideAliases, pascalToKebab } from './harvest.mjs';
import { LIBS } from '../sources.mjs';
import * as C from '../classify.mjs';

const RESEARCH = new URL('../../../research/', import.meta.url).pathname;
const LIB_ORDER = SYN.conceptIdPreference.order;
const CATEGORIZED = new Set(['lucide', 'tabler', 'phosphor', 'material', 'remix', 'bootstrap']);
const CONTAINERS = new Set(['circle', 'square', 'triangle', 'octagon', 'hexagon', 'diamond', 'badge', 'shield']);
const readJSON = (p) => JSON.parse(readFileSync(p, 'utf8'));
const log = (...a) => console.log('[build]', ...a);
/** A concept found in at least this many of the 11 libraries is core ("consensus"); one library fewer is "review". */
export const CORE_MIN_LIBS = 4;
const REVIEW_MIN_LIBS = 3;
const REVIEW_RANGE = REVIEW_MIN_LIBS === CORE_MIN_LIBS - 1 ? `${REVIEW_MIN_LIBS}` : `${REVIEW_MIN_LIBS}–${CORE_MIN_LIBS - 1}`;
const SPELLED_DIGIT = /(^|-)(zero|one|two|three|four|five|six|seven|eight|nine)(-|$)/;

function libCats(lib, cats) {
  const m = C.LIB_CATEGORY[lib] || {};
  return (cats || []).map((c) => m[c]).filter(Boolean);
}

// ---------- concept alias map (synonyms.json "concepts") ----------
function aliasMap() {
  const toCanon = new Map(); // key -> canonical key
  const idOf = new Map(); // canonical key -> id
  const aliasesOf = new Map(); // canonical key -> [alias strings]
  const warn = [];
  for (const [id, aliases] of Object.entries(SYN.concepts)) {
    if (id.startsWith('_')) continue;
    const ck = normalize('*', id).key;
    if (idOf.has(ck) && idOf.get(ck) !== id) warn.push(`canonical clash ${id} vs ${idOf.get(ck)}`);
    idOf.set(ck, id);
    aliasesOf.set(ck, aliases);
  }
  for (const [id, aliases] of Object.entries(SYN.concepts)) {
    if (id.startsWith('_')) continue;
    const ck = normalize('*', id).key;
    for (const a of aliases) {
      const ak = normalize('*', a).key;
      if (ak === ck) continue;
      if (idOf.has(ak)) { warn.push(`alias "${a}" of ${id} is itself canonical ${idOf.get(ak)} (ignored)`); continue; }
      if (toCanon.has(ak) && toCanon.get(ak) !== ck) { warn.push(`alias "${a}" claimed by ${idOf.get(toCanon.get(ak))} and ${id}`); continue; }
      toCanon.set(ak, ck);
    }
  }
  return { toCanon, idOf, aliasesOf, warn };
}

// ---------- usage name -> (lib, raw, baseLib) ----------
const RI_BASE = { bs: 'bootstrap', md: 'material', hi: 'heroicons', hi2: 'heroicons', ri: 'remix' };
function usageName(hit, lucAlias) {
  let n = hit.name;
  switch (hit.lib) {
    case 'lucide': {
      n = pascalToKebab(n.replace(/^Lucide(?=[A-Z])/, '').replace(/Icon$/, ''));
      return { lib: 'lucide', raw: lucAlias[n] || n, label: n };
    }
    case 'tabler': n = pascalToKebab(n.replace(/^Icon/, '')); return { lib: 'tabler', raw: n, label: n };
    case 'phosphor': n = pascalToKebab(n.replace(/Icon$/, '')); return { lib: 'phosphor', raw: n, label: n };
    case 'radix': n = pascalToKebab(n.replace(/Icon$/, '')); return { lib: 'radix', raw: n, label: n };
    case 'heroicons': n = pascalToKebab(n.replace(/Icon$/, '')); return { lib: 'heroicons', raw: n, label: n };
    case 'iconoir': n = pascalToKebab(n.replace(/Icon$/, '')); return { lib: 'iconoir', raw: n, label: n };
    case 'react-icons': {
      const code = hit.module.split('/')[1];
      const k = pascalToKebab(n);
      return { lib: `react-icons:${code}`, raw: k, baseLib: RI_BASE[code], label: `${code}/${n}` };
    }
  }
  return { lib: '*', raw: pascalToKebab(n), label: n };
}

export function build(usage) {
  const { toCanon, idOf, aliasesOf, warn } = aliasMap();
  const resolve = (key) => toCanon.get(key) ?? key;

  // ---------- load members ----------
  const members = [];
  for (const lib of Object.keys(LIBS)) {
    const d = readJSON(`${LIBDIR}${lib}.json`);
    for (const ic of d.icons) {
      const cats = libCats(lib, ic.categories);
      const brand = cats.includes('BRAND');
      let raw = ic.name;
      if (brand) raw = hyphenize(raw).replace(/(^|-)(brand|logo|logos)(?=-|$)/g, '$1').replace(/^-|-$/g, '') || raw;
      const n = normalize(lib, raw);
      members.push({ lib, name: ic.name, tokens: n.tokens, key: brand ? n.key : resolve(n.key), tags: ic.tags || [], cats, brand, filled: !!ic.filled });
    }
  }
  const brandKeys = new Set(members.filter((m) => m.brand).map((m) => m.key));
  const nonBrandCatKeys = new Set(members.filter((m) => !m.brand && CATEGORIZED.has(m.lib)).map((m) => m.key));
  for (const m of members) {
    if (!m.brand && !CATEGORIZED.has(m.lib) && brandKeys.has(m.key) && !nonBrandCatKeys.has(m.key)) m.brand = true;
    if (m.brand) m.gkey = `brand:${m.key}`;
    else m.gkey = m.key;
  }

  // ---------- group ----------
  const groups = new Map();
  const G = (k) => {
    if (!groups.has(k)) groups.set(k, { key: k, members: [], usage: { count: 0, projects: new Set(), names: new Set() } });
    return groups.get(k);
  };
  for (const m of members) G(m.gkey).members.push(m);

  // ---------- usage ----------
  const lucAlias = lucideAliases();
  const usageRows = new Map(); // lib|label -> row
  const unmatched = [];
  for (const hit of usage.hits) {
    const u = usageName(hit, lucAlias);
    const n = normalize(u.lib, u.raw, u.baseLib);
    let key = resolve(n.key);
    let gk = key;
    if (!groups.has(gk)) {
      if (brandKeys.has(key)) gk = `brand:${key}`;
      else if (groups.has(`brand:${key}`)) gk = `brand:${key}`;
    }
    if (!groups.has(gk)) {
      unmatched.push(`${hit.lib}:${u.label}`);
      G(gk).members.push({ lib: 'usage', name: u.raw, tokens: n.tokens, key, tags: [], cats: [], brand: false, usageOnly: true });
    }
    const g = groups.get(gk);
    g.usage.count++;
    g.usage.projects.add(hit.project);
    g.usage.names.add(`${hit.lib}:${hit.name}`);
    const rk = `${hit.lib}|${hit.name}`;
    if (!usageRows.has(rk)) usageRows.set(rk, { lib: hit.lib, name: hit.name, module: hit.module, gk, count: 0, projects: new Set() });
    const r = usageRows.get(rk);
    r.count++;
    r.projects.add(hit.project);
  }

  // ---------- per group: libs, tiers, ids ----------
  const rank = (lib) => { const i = LIB_ORDER.indexOf(lib); return i < 0 ? 99 : i; };
  const nameScore = (m) => (/\d/.test(m.name) ? 100 : 0) + m.name.length;
  const digitTokens = (m) => (m.tokens.some((t) => /\d/.test(t)) ? 1 : 0);
  const concepts = [];
  const dropped = [];
  const usedIds = new Map();
  for (const g of groups.values()) {
    const libs = {};
    for (const m of [...g.members].sort((a, b) => nameScore(a) - nameScore(b))) {
      if (m.lib === 'usage') continue;
      if (!(m.lib in libs)) libs[m.lib] = m.name;
    }
    const libCount = Object.keys(libs).length;
    const used = g.usage.count > 0;
    const rep = [...g.members].filter((m) => !m.brand || true).sort((a, b) => digitTokens(a) - digitTokens(b) || rank(a.lib) - rank(b.lib) || nameScore(a) - nameScore(b))[0];
    const canonKey = g.key.replace(/^brand:/, '');
    let id = (!g.key.startsWith('brand:') && idOf.get(canonKey)) || dedigit(idFromTokens(rep.tokens));
    if (g.key.startsWith('brand:')) {
      dropped.push({ id, reason: 'brand', libCount, libs, ...(used ? { usage: g.usage.count } : {}) });
      continue;
    }
    const source = [];
    if (used) source.push('usage');
    if (libCount >= CORE_MIN_LIBS) source.push('consensus');
    else if (libCount >= REVIEW_MIN_LIBS) source.push('review');
    if (!source.length) { dropped.push({ id, reason: 'rare', libCount, libs }); continue; }
    if (SPELLED_DIGIT.test(id) && !idOf.has(canonKey)) warn.push(`spelled-out digits in id "${id}" (${Object.values(libs).join(', ')}): name it in synonyms.json concepts`);
    if (usedIds.has(id)) {
      warn.push(`id collision "${id}": ${usedIds.get(id)} vs ${g.key}`);
      id = `${id}-${g.key.split('-').find((t) => !id.split('-').includes(t)) || 'alt'}`;
    }
    usedIds.set(id, g.key);
    concepts.push({ g, id, libs, libCount, source, rep });
  }

  // ---------- tags ----------
  for (const c of concepts) {
    const syn = (aliasesOf.get(c.g.key) || []).map((a) => a.replace(/-/g, ' '));
    const names = new Set();
    for (const m of c.g.members) {
      const nm = dedigit(hyphenize(m.name).split('-').filter((t) => !/^\d+$/.test(t)).join('-')).replace(/-/g, ' ');
      if (nm !== c.id.replace(/-/g, ' ')) names.add(nm);
    }
    const freq = new Map();
    for (const m of c.g.members) for (const t of m.tags) freq.set(t, (freq.get(t) || 0) + 1);
    const libTags = [...freq].sort((a, b) => b[1] - a[1]).map(([t]) => t);
    const all = [...new Set([...syn, ...names, ...libTags].map((t) => t.toLowerCase().trim()).filter((t) => t && t !== c.id))];
    c.tags = all.slice(0, Math.max(24, syn.length + names.size));
  }

  // ---------- classify ----------
  const ruleCat = (tok) => {
    for (const [cat, re] of C.TOKEN_RULES) if (re.test(tok)) return cat;
    return null;
  };
  for (const c of concepts) {
    const toks = c.id.split('-');
    let head = toks[0];
    if (CONTAINERS.has(head) && toks.length > 1 && !C.SOLID_MODIFIERS_OK.has(toks[1])) head = toks[1];
    let cat = C.CATEGORY_OVERRIDE[c.id] || ruleCat(`${toks[0]}-${toks[1] || ''}`) || ruleCat(head);
    if (!cat) {
      const votes = new Map();
      for (const m of c.g.members) {
        const cats = m.cats.filter((x) => x !== 'BRAND');
        for (const x of cats) votes.set(x, (votes.get(x) || 0) + (C.LIB_WEIGHT[m.lib] || 1) * (C.WEAK_CATEGORIES.has(x) ? 0.4 : 1) / cats.length);
      }
      cat = [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] || 'misc';
    }
    c.category = cat;
    c.tier = C.TIER_OVERRIDE[c.id] || (C.LEAN_HEADS.has(toks[0]) && toks.length <= 3 ? 'lean' : C.RICH_HEADS.has(toks[0]) && !C.NOT_RICH_PREFIXES.has(`${toks[0]}-${toks[1]}`) ? 'rich' : 'standard');
  }

  // solid: score-based, core only
  const isCore = (c) => c.source.includes('usage') || c.source.includes('consensus');
  for (const c of concepts) {
    const toks = c.id.split('-');
    const rest = toks.slice(1);
    let s = 0;
    if (c.g.members.some((m) => m.lib === 'tabler' && m.filled)) s += 2;
    if (C.SOLID_HEADS.has(toks[0]) && rest.every((t) => C.SOLID_MODIFIERS_OK.has(t))) s += 2;
    if (CONTAINERS.has(toks[0]) && toks.length === 2) s += 1;
    if (C.SOLID_HEADS.has(c.id)) s += 1;
    if (c.g.usage.count >= 5) s += 1;
    if (c.libCount >= 9) s += 1;
    if (toks.length > 3) s -= 2;
    if (/^(arrow|arrows|chevron|chevrons|corner|align|list|text|letter|type|heading)$/.test(toks[0])) s -= 3;
    else if (C.LEAN_HEADS.has(toks[0]) && !CONTAINERS.has(toks[0])) s -= 3; // plain strokes (plus, search, link) gain nothing from a fill
    if (/^(download|upload|backspace|zoom|external|log|filter)$/.test(toks[0])) s -= 2;
    c.solidScore = s;
  }
  const SOLID_MIN = Number(process.env.SOLID_MIN || 2);
  for (const c of concepts) c.solid = isCore(c) && (C.SOLID_OVERRIDE[c.id] ?? c.solidScore >= SOLID_MIN);

  // motion
  const byId = new Map(concepts.map((c) => [c.id, c]));
  for (const c of concepts) { c.motion = 'none'; c.morphWith = null; }
  for (const [a, b] of C.MORPH_PAIRS) {
    const A = byId.get(a), B = byId.get(b);
    if (!A || !B || !isCore(A) || !isCore(B)) continue;
    if (!A.morphWith) { A.motion = 'state'; A.morphWith = b; }
    if (!B.morphWith) { B.motion = 'state'; B.morphWith = a; }
  }
  const setM = (list, m) => { for (const id of list) { const c = byId.get(id); if (c && isCore(c) && c.motion === 'none') c.motion = m; } };
  setM(C.MOTION_LOOP, 'loop');
  setM(C.MOTION_REVEAL, 'reveal');
  setM(C.MOTION_HOVER, 'hover');

  // ---------- outputs ----------
  const catOrder = (a, b) => a.category.localeCompare(b.category) || a.id.localeCompare(b.id);
  const out = concepts.sort(catOrder).map((c) => ({
    id: c.id, category: c.category, pack: 'core', tags: c.tags, tier: c.tier, solid: c.solid, motion: c.motion,
    morphWith: c.morphWith, source: c.source, libCount: c.libCount, libs: c.libs,
    usage: { count: c.g.usage.count, projects: [...c.g.usage.projects].sort() },
  }));
  const idOfGroup = new Map(concepts.map((c) => [c.g.key, c.id]));
  const droppedIdOfGroup = (gk) => (gk.startsWith('brand:') ? `brand:${gk.slice(6)}` : null);

  const usageOut = {
    root: '~/src',
    note: 'Import counts per icon component (one per import statement occurrence). concept = Castalia id; brand:* = excluded brand icon.',
    filesScanned: usage.filesScanned,
    hits: usage.hits.length,
    byLibrary: {},
    projects: {},
    icons: [...usageRows.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).map((r) => ({
      lib: r.lib, name: r.name, ...(r.lib === 'react-icons' ? { module: r.module } : {}),
      concept: idOfGroup.get(r.gk) || droppedIdOfGroup(r.gk) || null, count: r.count, projects: [...r.projects].sort(),
    })),
  };
  for (const r of usageRows.values()) {
    const b = (usageOut.byLibrary[r.lib] ||= { distinctNames: 0, hits: 0, projects: new Set() });
    b.distinctNames++; b.hits += r.count; r.projects.forEach((p) => b.projects.add(p));
    for (const p of r.projects) (usageOut.projects[p] ||= new Set()).add(r.lib);
  }
  for (const b of Object.values(usageOut.byLibrary)) b.projects = [...b.projects].sort();
  for (const p of Object.keys(usageOut.projects)) usageOut.projects[p] = [...usageOut.projects[p]].sort();
  const lucideConcepts = new Set(usageOut.icons.filter((i) => i.lib === 'lucide').map((i) => i.concept));
  usageOut.byLibrary.lucide && (usageOut.byLibrary.lucide.distinctConcepts = lucideConcepts.size);

  const lines = (arr) => '[\n' + arr.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n';
  writeFileSync(`${RESEARCH}concepts.json`, lines(out));
  writeFileSync(`${RESEARCH}usage.json`, JSON.stringify({ ...usageOut, icons: undefined }, null, 1).replace(/\n}$/, ',\n "icons": ' + lines(usageOut.icons).trimEnd() + '\n}\n'));
  dropped.sort((a, b) => a.reason.localeCompare(b.reason) || b.libCount - a.libCount || a.id.localeCompare(b.id));
  writeFileSync(`${RESEARCH}dropped.json`, lines(dropped));
  writeFileSync(`${RESEARCH}concepts-summary.md`, summary(out, dropped, usageOut));
  writeFileSync(new URL('../.downloads/build-warnings.txt', import.meta.url), [...warn, '', 'UNMATCHED USAGE:', ...new Set(unmatched)].join('\n'));
  log(`concepts ${out.length} (core ${out.filter((c) => c.source.includes('usage') || c.source.includes('consensus')).length}), dropped ${dropped.length}, warnings ${warn.length}, unmatched usage ${new Set(unmatched).size}`);
  return out;
}

function summary(out, dropped, usageOut) {
  const core = out.filter((c) => c.source.includes('usage') || c.source.includes('consensus'));
  const review = out.filter((c) => !c.source.includes('usage') && !c.source.includes('consensus'));
  const cnt = (arr, f) => { const m = {}; for (const x of arr) for (const k of [].concat(f(x))) m[k] = (m[k] || 0) + 1; return m; };
  const table = (m, h) => `| ${h} | count |\n|---|---:|\n` + Object.entries(m).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`).join('\n');
  const only = (c) => (c.source.includes('usage') && !c.source.includes('consensus') ? 'usage only' : c.source.includes('usage') ? 'usage + consensus' : 'consensus only');
  const motion = cnt(core.filter((c) => c.motion !== 'none'), (c) => c.motion);
  const s = [];
  s.push('# Castalia concepts: research summary', '');
  s.push(`Generated by \`node pipeline/research/run.mjs\`. Versions: see \`research/libraries/_sources.json\` and \`pipeline/research/README.md\`.`, '');
  s.push(`- **Core** (usage ∪ consensus ≥${CORE_MIN_LIBS} libraries): **${core.length}**`);
  s.push(`- **Review** (${REVIEW_RANGE} libraries, unused): **${review.length}**`);
  s.push(`- Dropped: ${dropped.filter((d) => d.reason === 'rare').length} rare (≤${REVIEW_MIN_LIBS - 1} libraries, unused), ${dropped.filter((d) => d.reason === 'brand').length} brand`);
  s.push(`- Solid companions (core): **${core.filter((c) => c.solid).length}**`);
  s.push(`- Animated (core, motion ≠ none): **${core.filter((c) => c.motion !== 'none').length}** (${Object.entries(motion).map(([k, v]) => `${k} ${v}`).join(', ')})`, '');
  s.push('## By source', '', table({ ...cnt(core, only), review: review.length }, 'source'), '');
  s.push('## Core by category', '', table(cnt(core, (c) => c.category), 'category'), '');
  s.push('## Core by tier', '', table(cnt(core, (c) => c.tier), 'tier'), '');
  s.push('## Top 50 most-used concepts', '', '| # | id | imports | projects | libs |', '|---:|---|---:|---:|---:|');
  core.filter((c) => c.usage.count).sort((a, b) => b.usage.count - a.usage.count || b.usage.projects.length - a.usage.projects.length).slice(0, 50)
    .forEach((c, i) => s.push(`| ${i + 1} | \`${c.id}\` | ${c.usage.count} | ${c.usage.projects.length} | ${c.libCount} |`));
  s.push('', '## Morph pairs', '', core.filter((c) => c.morphWith && c.id < c.morphWith).map((c) => `\`${c.id}\` ↔ \`${c.morphWith}\``).join(', ') || '(none)', '');
  s.push('## Review list (accept / reject)', '', `Concepts present in ${REVIEW_RANGE} of the 11 libraries and not used in ~/src. Tick to accept into core.`, '');
  const byCat = {};
  for (const c of review) (byCat[c.category] ||= []).push(c);
  for (const cat of Object.keys(byCat).sort()) {
    s.push(`### ${cat} (${byCat[cat].length})`, '');
    for (const c of byCat[cat]) s.push(`- [ ] \`${c.id}\` (${c.libCount}: ${Object.entries(c.libs).map(([l, n]) => `${l}:${n}`).join(', ')})`);
    s.push('');
  }
  return s.join('\n');
}
