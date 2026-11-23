import { anonymise } from '@castalia/render';

/** FNV-1a 32-bit hash: stable seeds from strings. */
export function hashSeed(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Seed for one arena: same batch + round + icon always shuffles the same way; a new round reshuffles. */
export const arenaSeed = (batch: string, round: number, icon: string): number => hashSeed(`${batch}/${round}/${icon}`);

export interface ArenaEntry<T> {
  /** Source label: `castalia` or a library id. Goes into the key only. */
  readonly source: string;
  readonly value: T;
}

/**
 * Shuffle arena entries and letter them A, B, C… Uses the render package's mulberry32 shuffle so
 * the same seed gives the same order as `castalia-render --anon`.
 */
export function shuffleArena<T>(entries: readonly ArenaEntry<T>[], seed: number): { letters: { letter: string; value: T }[]; key: Record<string, string> } {
  const { columns, key } = anonymise(
    entries.map((e) => ({ label: e.source, cells: [] })),
    seed,
  );
  const bySource = new Map(entries.map((e) => [e.source, e.value]));
  if (bySource.size !== entries.length) throw new Error('shuffleArena: duplicate source');
  return { letters: columns.map((c) => ({ letter: c.label, value: bySource.get(key[c.label]!) as T })), key };
}
