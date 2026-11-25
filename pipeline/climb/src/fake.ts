import type { NamingKey, Verdict } from './naming.js';

/**
 * Synthetic answers for dry runs and tests. NOT a judge: they are generated from the key, so they are never
 * blind. Each image gets its icon id as the first guess, except icons in `misread`, which get a wrong one.
 */
export function fakeVerdict(key: NamingKey, judge: string, misread: readonly string[] = []): Verdict {
  return {
    judge,
    answers: Object.entries(key.codes).map(([image, icon]) => ({
      image,
      guesses: misread.includes(icon) ? ['blob', icon.replace(/-/g, ' ')] : [icon.replace(/-/g, ' ')],
    })),
  };
}
