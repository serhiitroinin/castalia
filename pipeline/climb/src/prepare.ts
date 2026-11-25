import { existsSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { renderPng, renderSheetPng, repoRoot, sheetSvg, themes } from '@castalia/render';
import type { IconDefinition } from '@castalia/dsl';
import { SIZES } from './config.js';
import { draw16, draw24, loadOne, resolveIconFiles, seedInk } from './icons.js';
import { failedLoad, runL1, type L1Result } from './l1.js';
import { jsonSchema, namingPrompt, type NamingKey } from './naming.js';
import { fetchPlanned, loadConcepts, loadMeaning, planReferences, type FetchedRef } from './refs.js';
import { batchDir, latestRound, readJsonIf, roundDir, write, writeJson, type BatchFile } from './runs.js';

/** FNV-1a 32-bit hash: stable seeds from strings. */
export function hashSeed(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Deterministic shuffle (mulberry32): same seed, same order. */
export function shuffle<T>(xs: readonly T[], seed: number): T[] {
  let a = seed >>> 0;
  const rnd = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Image codes for a round: icons shuffled per (batch, round) and numbered q-01, q-02… */
export function assignCodes(batch: string, round: number, icons: readonly string[]): Record<string, string> {
  const width = icons.length > 99 ? 3 : 2;
  return Object.fromEntries(shuffle(icons, hashSeed(`${batch}/${round}`)).map((id, i) => [`q-${String(i + 1).padStart(width, '0')}`, id]));
}

export interface RoundMeta {
  readonly batch: string;
  readonly round: number;
  readonly icons: readonly string[];
  readonly files: Readonly<Record<string, string>>;
  /** Near-copy references compared per icon: library id → path in the pinned package. */
  readonly references: Readonly<Record<string, Readonly<Record<string, string>>>>;
  readonly seedInk: number | null;
  readonly prepared: string;
}

export interface Evaluation {
  readonly ids: string[];
  readonly loaded: { file: string; def: IconDefinition }[];
  readonly l1: L1Result[];
  readonly refs: Map<string, FetchedRef[]>;
  readonly seedInk: number | null;
}

const rel = (f: string): string => relative(repoRoot(), f);

/** Load, compile and run L1 on construction files. Writes nothing but the reference cache. */
export async function evaluate(files: readonly string[], log: (msg: string) => void = () => {}): Promise<Evaluation> {
  const loaded: { file: string; def: IconDefinition }[] = [];
  const l1: L1Result[] = [];
  for (const f of files) {
    const r = await loadOne(f);
    if (r.ok) loaded.push({ file: f, def: r.icon.def });
    else l1.push(failedLoad(f.replace(/^.*\/|\.ts$/g, ''), rel(f), r.error));
  }
  const ids = [...loaded.map((l) => l.def.id), ...l1.map((r) => r.icon)];
  const ink = await seedInk();
  if (ink === null) log('warn: no seed icon compiles, ink density is not checked');

  const concepts = loadConcepts();
  const meaning = loadMeaning();
  const refs = new Map<string, FetchedRef[]>();
  for (const { file, def } of loaded) {
    const fetched = await fetchPlanned(planReferences(def.id, concepts, meaning), (m) => log(`warn: ${m}`));
    refs.set(def.id, fetched);
    l1.push(runL1(def, rel(file), ink, fetched.map((x) => ({ source: x.lib.id, name: x.name, svg: x.svg }))));
  }
  l1.sort((a, b) => ids.indexOf(a.icon) - ids.indexOf(b.icon));
  return { ids, loaded, l1, refs, seedInk: ink };
}

export interface PrepareOptions {
  readonly batch: string;
  /** ids or glob; omitted → the batch's existing icon list. */
  readonly icons?: string;
  /** Defaults to a new round after the latest. */
  readonly round?: number;
  readonly log?: (msg: string) => void;
}

export interface PrepareResult {
  readonly round: number;
  readonly dir: string;
  readonly l1: readonly L1Result[];
  /** The folder a judge sees; null when no icon passed L1. */
  readonly packet: string | null;
}

/** L1 every icon, then write the blind naming packet for the ones that pass. */
export async function prepare(o: PrepareOptions): Promise<PrepareResult> {
  const log = o.log ?? (() => {});
  const bdir = batchDir(o.batch);
  const existing = readJsonIf<BatchFile>(join(bdir, 'batch.json'));
  if (!o.icons && !existing) throw new Error(`batch "${o.batch}" does not exist yet: pass --icons`);
  const files = o.icons ? resolveIconFiles(o.icons) : Object.values(existing!.files).map((f) => join(repoRoot(), f));
  const round = o.round ?? (latestRound(o.batch) ?? 0) + 1;
  const dir = roundDir(o.batch, round);

  const { ids, loaded, l1, refs, seedInk: ink } = await evaluate(files, log);
  const batch: BatchFile = {
    name: o.batch,
    icons: ids,
    files: Object.fromEntries(l1.map((r) => [r.icon, r.file] as const)),
    created: existing?.created ?? new Date().toISOString(),
  };
  writeJson(join(bdir, 'batch.json'), batch);
  const meta: RoundMeta = {
    batch: o.batch,
    round,
    icons: ids,
    files: batch.files,
    references: Object.fromEntries([...refs].map(([id, fs]) => [id, Object.fromEntries(fs.map((f) => [f.lib.id, `${f.lib.pkg}@${f.lib.version}/${f.lib.file(f.name)}`]))])),
    seedInk: ink,
    prepared: new Date().toISOString(),
  };
  writeJson(join(dir, 'meta.json'), meta);
  writeJson(join(dir, 'l1.json'), l1);
  for (const r of l1.filter((r) => !r.ok)) log(`L1 fail ${r.icon}: ${r.failures.join(' | ')}`);

  const drawings = new Map<string, { s16: string; s24: string }>();
  for (const { def } of loaded) {
    if (!l1.find((r) => r.icon === def.id)?.ok) continue;
    const d = { s16: draw16(def).svg, s24: draw24(def).svg };
    drawings.set(def.id, d);
    write(join(dir, 'renders', `${def.id}.svg`), d.s24);
    write(join(dir, 'renders', `${def.id}-16.svg`), d.s16);
    for (const t of [themes.light, themes.dark]) {
      write(join(dir, 'renders', `${def.id}@16-${t.name}.png`), renderPng(d.s16, 16, t));
      write(join(dir, 'renders', `${def.id}@24-${t.name}.png`), renderPng(d.s24, 24, t));
    }
  }

  const packet = join(dir, 'packet');
  if (existsSync(packet)) rmSync(packet, { recursive: true });
  if (!drawings.size) {
    log('no icon passed L1: nothing to name');
    return { round, dir, l1, packet: null };
  }
  const codes = assignCodes(o.batch, round, [...drawings.keys()]);
  for (const [code, id] of Object.entries(codes)) {
    const d = drawings.get(id)!;
    const sheet = sheetSvg({
      title: `Image ${code}`,
      rows: [code],
      columns: [
        { label: 'small', cells: [d.s16] },
        { label: 'regular', cells: [d.s24] },
      ],
      sizes: SIZES,
    });
    write(join(packet, `${code}.png`), renderSheetPng(sheet));
  }
  writeJson(join(packet, 'schema.json'), jsonSchema());
  write(join(packet, 'prompt.md'), namingPrompt(Object.keys(codes).map((c) => `${c}.png`)));
  writeJson(join(dir, 'key.json'), { codes } satisfies NamingKey);
  log(`naming packet: ${drawings.size} image(s) → ${rel(packet)} (key: ${rel(join(dir, 'key.json'))}, never hand it to a judge)`);
  return { round, dir, l1, packet };
}
