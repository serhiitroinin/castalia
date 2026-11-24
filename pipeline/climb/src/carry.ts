import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from '@castalia/render';
import { styleEpoch } from './config.js';
import type { RoundMeta } from './prepare.js';
import { readJsonIf, roundDir, rounds } from './runs.js';
import type { RoundScore } from './score.js';

/** Content hash of a construction file (repo-relative path); null when the file is gone. */
export function constructionHash(file: string): string | null {
  const f = join(repoRoot(), file);
  if (!existsSync(f)) return null;
  return createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16);
}

/** Hashes of every construction file a round uses, keyed by icon id. */
export function constructionHashes(files: Readonly<Record<string, string>>): Record<string, string> {
  return Object.fromEntries(Object.entries(files).flatMap(([id, f]) => {
    const h = constructionHash(f);
    return h ? [[id, h] as const] : [];
  }));
}

/**
 * Icons that can skip judging this round (`--only-changed`), mapped to the round where they last passed for real.
 * An icon carries when its latest scored L3 status before `round` is `pass` and its construction hash equals the
 * hash recorded in that passing round. A passing round without recorded hashes counts as changed, unless the icon
 * is listed in `assumeUnchanged`. Rounds before the batch's style epoch never carry: the hash covers the
 * construction file only, not the compiler's house style.
 */
export function carriedIcons(batch: string, round: number, hashes: Readonly<Record<string, string>>, assumeUnchanged: readonly string[] = []): Record<string, number> {
  const scored = rounds(batch)
    .filter((r) => r < round && r >= (styleEpoch[batch] ?? 0))
    .map((r) => readJsonIf<RoundScore>(join(roundDir(batch, r), 'l3', 'score.json')))
    .filter((s): s is RoundScore => !!s)
    .reverse();
  const out: Record<string, number> = {};
  for (const [id, hash] of Object.entries(hashes)) {
    const latest = scored.map((s) => ({ s, i: s.icons.find((x) => x.icon === id) })).find((x) => x.i);
    if (!latest || latest.i!.status !== 'pass') continue;
    const origin = latest.i!.carried ?? latest.s.round;
    const recorded = readJsonIf<RoundMeta>(join(roundDir(batch, origin), 'meta.json'))?.hashes?.[id];
    if (recorded === undefined ? assumeUnchanged.includes(id) : recorded === hash) out[id] = origin;
  }
  return out;
}
