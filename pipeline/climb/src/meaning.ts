import { conceptsOf, loadConcepts, loadMeaning, type Concept, type Meaning } from './refs.js';

/**
 * Words of a name, lower case, punctuation dropped, simple plurals folded ("notifications" → "notification",
 * "boxes" stays "boxe" on both sides, which is all matching needs). Library suffixes like "-01" vanish.
 */
export function words(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter((w) => w && !/^\d+$/.test(w))
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));
}

/**
 * Names that count as reading an icon right: its id, the concepts it draws (meaning.json `concepts`), every
 * library's name for those concepts, and meaning.json `accept`. Deduplicated, as word lists.
 */
export function acceptedNames(icon: string, concepts: ReadonlyMap<string, Concept> = loadConcepts(), meaning: Meaning = loadMeaning()): string[] {
  const names = [icon, ...(meaning.concepts[icon] ?? [])];
  for (const c of conceptsOf(icon, concepts, meaning)) names.push(c.id, ...Object.values(c.libs ?? {}));
  names.push(...(meaning.accept[icon] ?? []));
  const seen = new Map<string, string>();
  for (const n of names) {
    const w = words(n).join(' ');
    if (w && !seen.has(w)) seen.set(w, w);
  }
  return [...seen.keys()];
}

/**
 * True when the guess contains every word of one accepted name as whole words, in any order ("warning sign" ⊇
 * "warning", "down left arrow" ⊇ "arrow down left"). Order is ignored because judges say directions and
 * modifiers in natural order while ids put them last.
 */
export function matches(guess: string, accepted: readonly string[]): boolean {
  const g = new Set(words(guess));
  return accepted.some((a) => a.split(' ').every((w) => g.has(w)));
}

/** 1-based position of the first correct guess, or null when none is right. */
export function hitAt(guesses: readonly string[], accepted: readonly string[]): number | null {
  const i = guesses.findIndex((g) => matches(g, accepted));
  return i < 0 ? null : i + 1;
}
