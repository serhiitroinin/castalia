import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/** The bowl (UI units, centrelines): salad's bowl, its rim lowered to y 13 to make room for the steam. */
const BOWL = 'M2.75 13H21.25C21.25 17.75 17.25 21.25 12 21.25C6.75 21.25 2.75 17.75 2.75 13Z';
/** A wisp of steam (coffee's, taller): an S from y 8.5 (4.5 clear of the rim) up to y 2.75. */
const steam = (x: number): string => `M${x} 8.5C${x - 2.25} 6.75 ${x + 2.25} 4.75 ${x} 2.75`;

/**
 * Soup: a deep bowl, rim level, with three wisps of steam rising from it (spaced 4.5, two strokes at 16px).
 * Solid: the bowl fills, the steam stays lines. Motion: the steam draws on (hover), like coffee.
 */
export default defineIcon({
  id: 'soup',
  tier: 'standard',
  tags: ['bowl', 'hot', 'broth', 'stew', 'ramen', 'starter'],
  category: 'food',
  solid: true,
  parts: ({ s, p }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      bowl: part([path(T(BOWL), { fill: true })], { origin: p(12, 21.25) }),
      steam: part([7.5, 12, 16.5].map((x) => path(T(steam(x))))),
    };
  },
  motion: { recipes: [drawOn(['steam'], 'hover', 'steam')] },
});
