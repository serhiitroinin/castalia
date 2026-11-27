import { arc, circle, defineIcon, part, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Three bubbles (UI units): centre and radius. Each pair keeps at least 3 between rims (ink air of a stroke at 24). */
const BUBBLES: readonly (readonly [Vec, number])[] = [
  [[8.25, 15.25], 5.75],
  [[17, 6], 3.75],
  [[18.75, 17.5], 2],
];

/**
 * Bubbles: a large, a medium and a small bubble scattered across the canvas, each with the house highlight in its
 * upper left (the large from 20px, the medium from 24px; the small is too small to hold one). No solid. Motion: they
 * pop in one after another.
 */
export default defineIcon({
  id: 'bubbles',
  tier: 'standard',
  tags: ['soap', 'foam', 'suds', 'bath', 'clean', 'fizz'],
  category: 'home',
  parts: ({ p, s }) =>
    Object.fromEntries(
      BUBBLES.map(([c, r], i) => {
        const hl = i === 0 ? [arc(p(...c), s(r - 2.25), 195, 255, { min: 20 })] : i === 1 ? [arc(p(...c), s(r - 1.75), 200, 250, { min: 24 })] : [];
        return [['large', 'medium', 'small'][i]!, part([circle(p(...c), s(r)), ...hl], { origin: p(...c) })];
      }),
    ),
  motion: { recipes: [pop(['large', 'medium', 'small'], 'hover', 'pop', 60)] },
});
