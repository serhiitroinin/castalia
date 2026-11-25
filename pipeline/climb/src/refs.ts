import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from '@castalia/render';
import { referenceLibraries, type ReferenceLibrary } from './config.js';
import { climbDir, readJsonIf, refsCacheDir, write, writeJson } from './runs.js';

export interface Concept {
  readonly id: string;
  readonly libs?: Readonly<Record<string, string>>;
}

let conceptsCache: Map<string, Concept> | null = null;

export function loadConcepts(): Map<string, Concept> {
  if (conceptsCache) return conceptsCache;
  const file = join(repoRoot(), 'research', 'concepts.json');
  const list = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Concept[]) : [];
  conceptsCache = new Map(list.map((c) => [c.id, c]));
  return conceptsCache;
}

export interface Meaning {
  /** Icon id → concept ids in research/concepts.json, for icons whose id is not a concept id. */
  readonly concepts: Readonly<Record<string, readonly string[]>>;
  /** Icon id → extra names a judge may give that count as reading it right. */
  readonly accept: Readonly<Record<string, readonly string[]>>;
}

/** pipeline/climb/meaning.json. */
export function loadMeaning(): Meaning {
  const m = readJsonIf<Partial<Meaning>>(join(climbDir(), 'meaning.json')) ?? {};
  return { concepts: m.concepts ?? {}, accept: m.accept ?? {} };
}

/** Concepts an icon draws: its own id, then any mapped in meaning.json (only those that exist). */
export function conceptsOf(icon: string, concepts: ReadonlyMap<string, Concept>, meaning: Pick<Meaning, 'concepts'>): Concept[] {
  return [icon, ...(meaning.concepts[icon] ?? [])].map((id) => concepts.get(id)).filter((c): c is Concept => !!c);
}

export interface RefPlan {
  readonly lib: ReferenceLibrary;
  /** Library icon name. */
  readonly name: string;
  /** Concept the name came from. */
  readonly concept: string;
}

/** Which reference icon each library contributes to the near-copy check: the first concept it draws. */
export function planReferences(icon: string, concepts: ReadonlyMap<string, Concept>, meaning: Pick<Meaning, 'concepts'> = { concepts: {} }): RefPlan[] {
  const chain = conceptsOf(icon, concepts, meaning);
  const plans: RefPlan[] = [];
  for (const lib of referenceLibraries) {
    const c = chain.find((c) => c.libs?.[lib.conceptKey]);
    if (c) plans.push({ lib, name: c.libs![lib.conceptKey]!, concept: c.id });
  }
  return plans;
}

/** Make a reference render with `color`: libraries that draw with default black fill get currentColor. */
export function normaliseReference(svg: string): string {
  if (/currentColor/.test(svg)) return svg;
  return svg.replace(/<svg\b/, '<svg fill="currentColor"');
}

export interface FetchedRef extends RefPlan {
  readonly svg: string;
}

/**
 * Fetch planned references from jsDelivr at pinned versions into the cache (data only).
 * A 404 is cached as a `.missing` marker; network failures leave the reference out with a warning.
 */
export async function fetchPlanned(plans: readonly RefPlan[], warn: (msg: string) => void = () => {}): Promise<FetchedRef[]> {
  const dir = refsCacheDir();
  const out: FetchedRef[] = [];
  const manifestFile = join(dir, 'manifest.json');
  const manifest = readJsonIf<Record<string, unknown>>(manifestFile) ?? {};
  for (const p of plans) {
    const base = join(dir, `${p.lib.id}@${p.lib.version}`, p.name);
    const file = `${base}.svg`;
    if (existsSync(`${base}.missing`)) continue;
    if (!existsSync(file)) {
      const url = `https://cdn.jsdelivr.net/npm/${p.lib.pkg}@${p.lib.version}/${p.lib.file(p.name)}`;
      try {
        const res = await fetch(url);
        if (res.status === 404) {
          write(`${base}.missing`, url + '\n');
          warn(`reference missing: ${url}`);
          continue;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (!/<svg\b/i.test(text)) throw new Error('not an SVG');
        write(file, text);
        manifest[`${p.lib.id}@${p.lib.version}/${p.name}`] = { package: p.lib.pkg, version: p.lib.version, licence: p.lib.licence, url };
      } catch (err) {
        warn(`reference fetch failed (${url}): ${(err as Error).message}`);
        continue;
      }
    }
    out.push({ ...p, svg: normaliseReference(readFileSync(file, 'utf8')) });
  }
  writeJson(manifestFile, manifest);
  return out;
}
