import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { renderPng, renderSheetPng, repoRoot, sheetSvg, themes, type SheetColumn } from '@castalia/render';
import type { IconDefinition, Tier } from '@castalia/dsl';
import { carriedIcons, constructionHashes } from './carry.js';
import { L2_PER_SHEET, OURS, SIZES } from './config.js';
import { compileUi, inkDensity, loadGolden, loadOne, partNames, pickNeighbours, resolveIconFiles, type Neighbour } from './icons.js';
import type { ArenaKey, L2Manifest, L3Key, Level } from './judging.js';
import { failedLoad, runL1, type L1Result } from './l1.js';
import { l2Prompt, l3Prompt } from './prompts.js';
import { fetchPlanned, loadAliases, loadConcepts, planReferences, type FetchedRef } from './refs.js';
import { jsonSchema } from './schema.js';
import { arenaSeed, shuffleArena } from './shuffle.js';
import { batchDir, latestRound, readJsonIf, roundDir, write, writeJson, type BatchFile } from './runs.js';

export interface PrepareOptions {
  readonly batch: string;
  /** ids or glob; omitted → the batch's existing icon list. */
  readonly icons?: string;
  readonly round?: number;
  readonly level: Level;
  /** L3 only: leave out icons whose last L3 result is a pass on an unchanged construction (carried forward). */
  readonly onlyChanged?: boolean;
  /** With `onlyChanged`: icons to treat as unchanged when their passing round recorded no hashes. */
  readonly assumeUnchanged?: readonly string[];
  readonly log?: (msg: string) => void;
}

export interface RoundMeta {
  readonly batch: string;
  readonly round: number;
  readonly icons: readonly string[];
  readonly files: Readonly<Record<string, string>>;
  readonly parts: Readonly<Record<string, readonly string[]>>;
  /** Each icon's detail tier from its construction (`lean` changes the pass rule). Older rounds lack it. */
  readonly tiers?: Readonly<Record<string, Tier>>;
  /** Icons marked `glyph: true` (judged on the lean-glyph rule). Older rounds lack it. */
  readonly glyphs?: readonly string[];
  /** Icons the rulebook draws with no signature mark (round or fully rounded forms). */
  readonly unmarked?: readonly string[];
  /** Content hash of each icon's construction file at prepare time (carry-forward). Older rounds lack it. */
  readonly hashes?: Readonly<Record<string, string>>;
  readonly goldenSource: string;
  readonly references: Readonly<Record<string, { noReference: boolean; equivalent: string | null; sources: Record<string, string> }>>;
  readonly levels: readonly Level[];
  readonly prepared: string;
}

export interface PrepareResult {
  readonly round: number;
  readonly dir: string;
  readonly l1: readonly L1Result[];
  readonly packet: string | null;
  readonly key: string | null;
  /** L3 with `onlyChanged`: icons left out of the arenas → round of their last real pass. */
  readonly carried: Readonly<Record<string, number>>;
}

/** Round number `prepare` uses when none is given: a new round for L2, the latest round for L3. */
export function defaultRound(batch: string, level: Level): number {
  const last = latestRound(batch);
  if (last === null) return 1;
  return level === 'l3' ? last : last + 1;
}

const rel = (f: string): string => relative(repoRoot(), f);

/**
 * An icon's tier as recorded at prepare time; for rounds prepared before tiers were recorded, read
 * `tier: '…'` from the construction file. Unknown → `standard`.
 */
export function tierOf(meta: Pick<RoundMeta, 'tiers' | 'files'>, id: string): Tier {
  const known = meta.tiers?.[id];
  if (known) return known;
  const file = meta.files[id];
  if (!file) return 'standard';
  try {
    const m = /\btier:\s*['"](lean|standard|rich)['"]/.exec(readFileSync(join(repoRoot(), file), 'utf8'));
    return (m?.[1] as Tier | undefined) ?? 'standard';
  } catch {
    return 'standard';
  }
}

/**
 * Whether an icon is a glyph (lean-glyph pass rule), as recorded at prepare time; for rounds prepared before
 * glyphs were recorded, read `glyph: true` from the construction file.
 */
/** True when the compiled UI outline carries no signature mark (the rulebook's round and fully rounded forms). */
export function isUnmarked(def: IconDefinition): boolean {
  try {
    return compileUi(def).mark === null;
  } catch {
    return false;
  }
}

export function isGlyph(meta: Pick<RoundMeta, 'glyphs' | 'files'>, id: string): boolean {
  if (meta.glyphs) return meta.glyphs.includes(id);
  const file = meta.files[id];
  if (!file) return false;
  try {
    return /\bglyph:\s*true\b/.test(readFileSync(join(repoRoot(), file), 'utf8'));
  } catch {
    return false;
  }
}

export interface Evaluation {
  readonly ids: string[];
  readonly loaded: { file: string; def: IconDefinition }[];
  readonly l1: L1Result[];
  readonly svgs: Map<string, string>;
  readonly neighboursOf: Map<string, Neighbour[]>;
  readonly parts: Record<string, string[]>;
  readonly refs: Map<string, { plan: ReturnType<typeof planReferences>; fetched: FetchedRef[] }>;
  readonly goldenSource: string;
}

/** Load, compile and run L1 on construction files (no files written except the reference cache). */
export async function evaluate(files: readonly string[], log: (msg: string) => void = () => {}): Promise<Evaluation> {
  const loaded: { file: string; def: IconDefinition }[] = [];
  const l1: L1Result[] = [];
  for (const f of files) {
    const r = await loadOne(f);
    if (r.ok) loaded.push({ file: f, def: r.icon.def });
    else l1.push(failedLoad(f.replace(/^.*\/|\.ts$/g, ''), rel(f), r.error));
  }
  const ids = [...loaded.map((l) => l.def.id), ...l1.map((r) => r.icon)];

  // -- golden neighbours
  const golden = await loadGolden(ids);
  const goldenRendered = golden.icons.flatMap((g) => {
    try {
      const svg = compileUi(g.def).svg;
      return [{ def: g.def, svg, ink: inkDensity(svg) }];
    } catch {
      return [];
    }
  });
  log(`golden: ${goldenRendered.length} icons from ${golden.source}`);

  // -- references
  const concepts = loadConcepts();
  const aliases = loadAliases();
  const refs = new Map<string, { plan: ReturnType<typeof planReferences>; fetched: FetchedRef[] }>();
  for (const { def } of loaded) {
    const plan = planReferences(def.id, concepts, aliases);
    const fetched = await fetchPlanned(plan.plans, (m) => log(`warn: ${m}`));
    refs.set(def.id, { plan, fetched });
  }

  // -- L1
  const neighboursOf = new Map<string, Neighbour[]>();
  const parts: Record<string, string[]> = {};
  const svgs = new Map<string, string>();
  for (const { file, def } of loaded) {
    parts[def.id] = partNames(def);
    let svg: string | null = null;
    try {
      svg = compileUi(def).svg;
    } catch {
      /* reported by runL1 */
    }
    const nbs = svg ? pickNeighbours(def, inkDensity(svg), goldenRendered, ids) : [];
    neighboursOf.set(def.id, nbs);
    const r = refs.get(def.id)!;
    l1.push(runL1(def, rel(file), parts[def.id]!, nbs, r.fetched.map((x) => ({ source: x.lib.id, name: x.name, svg: x.svg }))));
    if (svg) svgs.set(def.id, svg);
  }
  l1.sort((a, b) => ids.indexOf(a.icon) - ids.indexOf(b.icon));
  return { ids, loaded, l1, svgs, neighboursOf, parts, refs, goldenSource: golden.source };
}

export async function prepare(o: PrepareOptions): Promise<PrepareResult> {
  const log = o.log ?? (() => {});
  const bdir = batchDir(o.batch);
  const existing = readJsonIf<BatchFile>(join(bdir, 'batch.json'));
  if (!o.icons && !existing) throw new Error(`batch "${o.batch}" does not exist yet: pass --icons`);
  const files = o.icons ? resolveIconFiles(o.icons) : Object.values(existing!.files).map((f) => join(repoRoot(), f));
  const round = o.round ?? defaultRound(o.batch, o.level);
  const dir = roundDir(o.batch, round);

  const { ids, loaded, l1, svgs, neighboursOf, parts, refs, goldenSource } = await evaluate(files, log);
  const batch: BatchFile = {
    name: o.batch,
    icons: ids,
    files: Object.fromEntries([...loaded.map((l) => [l.def.id, rel(l.file)] as const), ...l1.filter((r) => !loaded.some((l) => l.def.id === r.icon)).map((r) => [r.icon, r.file] as const)]),
    created: existing?.created ?? new Date().toISOString(),
  };
  writeJson(join(bdir, 'batch.json'), batch);
  for (const [id, svg] of svgs) {
    write(join(dir, 'renders', `${id}.svg`), svg);
    for (const px of SIZES) for (const t of [themes.light, themes.dark]) write(join(dir, 'renders', `${id}@${px}-${t.name}.png`), renderPng(svg, px, t));
  }
  writeJson(join(dir, 'l1.json'), l1);
  const passing = l1.filter((r) => r.ok).map((r) => r.icon);
  for (const r of l1.filter((r) => !r.ok)) log(`L1 fail ${r.icon}: ${r.failures.join(' | ')}`);

  const prevMeta = readJsonIf<RoundMeta>(join(dir, 'meta.json'));
  const meta: RoundMeta = {
    batch: o.batch,
    round,
    icons: ids,
    files: batch.files,
    parts,
    tiers: Object.fromEntries(loaded.map((l) => [l.def.id, l.def.tier] as const)),
    glyphs: loaded.filter((l) => l.def.glyph).map((l) => l.def.id),
    unmarked: loaded.filter((l) => isUnmarked(l.def)).map((l) => l.def.id),
    hashes: constructionHashes(batch.files),
    goldenSource,
    references: Object.fromEntries(
      [...refs].map(([id, r]) => [id, { noReference: r.fetched.length === 0, equivalent: r.plan.equivalent, sources: Object.fromEntries(r.fetched.map((f) => [f.lib.id, `${f.lib.pkg}@${f.lib.version}/${f.lib.file(f.name)}`])) }]),
    ),
    levels: [...new Set([...(prevMeta?.levels ?? []), o.level])],
    prepared: new Date().toISOString(),
  };
  writeJson(join(dir, 'meta.json'), meta);

  if (!passing.length) {
    log('no icon passed L1: nothing to judge');
    return { round, dir, l1, packet: null, key: null, carried: {} };
  }

  const ldir = join(dir, o.level);
  const packet = join(ldir, 'packet');
  if (existsSync(packet)) rmSync(packet, { recursive: true });

  const allCarried = o.level === 'l3' && o.onlyChanged ? carriedIcons(o.batch, round, meta.hashes ?? {}, o.assumeUnchanged) : {};
  const carried: Record<string, number> = Object.fromEntries(passing.filter((id) => id in allCarried).map((id) => [id, allCarried[id]!] as const));
  for (const [id, r] of Object.entries(carried)) log(`carried: ${id} passed in round ${r}, construction unchanged → not re-judged`);
  const toJudge = passing.filter((id) => !(id in carried));
  if (o.level === 'l3' && !toJudge.length) {
    const keyFile = join(ldir, 'key.json');
    writeJson(keyFile, { level: 'l3', arenas: {}, carried } satisfies L3Key);
    log('every L1-passing icon is carried forward: nothing to judge');
    return { round, dir, l1, packet: null, key: keyFile, carried };
  }
  writeJson(join(packet, 'schema.json'), jsonSchema(o.level));

  if (o.level === 'l2') {
    const sheets: { file: string; icons: string[] }[] = [];
    for (let i = 0; i < passing.length; i += L2_PER_SHEET) {
      const rows = passing.slice(i, i + L2_PER_SHEET);
      const n = sheets.length + 1;
      const total = Math.ceil(passing.length / L2_PER_SHEET);
      const columns: SheetColumn[] = [
        { label: 'candidate', cells: rows.map((id) => svgs.get(id) ?? null) },
        ...Array.from({ length: 4 }, (_, k) => ({ label: `golden ${k + 1}`, cells: rows.map((id) => neighboursOf.get(id)?.[k]?.svg ?? null) })),
      ];
      const file = `sheet-${String(n).padStart(2, '0')}.png`;
      write(
        join(packet, file),
        renderSheetPng(sheetSvg({ title: `Candidates — sheet ${n} of ${total}`, subtitle: 'Column 1: candidate. Columns 2–5: approved golden-set neighbours.', rows, columns, sizes: SIZES })),
      );
      sheets.push({ file, icons: rows });
    }
    const passingParts = Object.fromEntries(passing.map((id) => [id, parts[id] ?? []]));
    write(join(packet, 'prompt.md'), l2Prompt({ sheets, parts: passingParts }));
    const manifest: L2Manifest = { level: 'l2', icons: passing, parts: passingParts };
    const keyFile = join(ldir, 'manifest.json');
    writeJson(keyFile, { ...manifest, neighbours: Object.fromEntries(passing.map((id) => [id, neighboursOf.get(id)?.map((n) => n.id) ?? []])) });
    log(`L2 packet: ${sheets.length} sheet(s), ${passing.length} icons → ${rel(packet)}`);
    return { round, dir, l1, packet, key: keyFile, carried };
  }

  const unmarked = new Set(meta.unmarked ?? []);
  const arenas: { file: string; arena: string; letters: string[]; unmarked: boolean }[] = [];
  const keyArenas: Record<string, ArenaKey> = {};
  for (const id of toJudge) {
    const r = refs.get(id)!;
    const entries = [{ source: OURS, value: svgs.get(id)! }, ...r.fetched.map((f) => ({ source: f.lib.id, value: f.svg }))];
    const seed = arenaSeed(o.batch, round, id);
    const { letters, key } = shuffleArena(entries, seed);
    const file = `arena-${id}.png`;
    write(
      join(packet, file),
      renderSheetPng(
        sheetSvg({
          title: `Arena: ${id}`,
          subtitle: 'Same concept, different icon sets, random order.',
          rows: letters.map((l) => l.letter),
          columns: [{ label: 'entry', cells: letters.map((l) => l.value) }],
          sizes: SIZES,
        }),
      ),
    );
    arenas.push({ file, arena: id, letters: letters.map((l) => l.letter), unmarked: unmarked.has(id) });
    keyArenas[id] = {
      seed,
      key,
      names: Object.fromEntries(r.fetched.map((f) => [f.lib.id, f.name])),
      noReference: r.fetched.length === 0,
      equivalent: r.plan.equivalent,
    };
  }
  write(join(packet, 'prompt.md'), l3Prompt({ arenas }));
  const key: L3Key = { level: 'l3', arenas: keyArenas, ...(Object.keys(carried).length ? { carried } : {}) };
  const keyFile = join(ldir, 'key.json');
  writeJson(keyFile, key);
  log(`L3 packet: ${arenas.length} arena(s) → ${rel(packet)} (key: ${rel(keyFile)}, never hand it to a judge)`);
  return { round, dir, l1, packet, key: keyFile, carried };
}
