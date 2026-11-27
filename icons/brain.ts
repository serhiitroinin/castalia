import { defineIcon, line, part, path, smoothClosed, transformPath, type Vec } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/**
 * Brain outline points (UI units), seen from above: two hemispheres meeting in a notch at front and back,
 * each side a soft, slightly lobed curve. Clockwise from the front notch.
 */
const OUTLINE: Vec[] = [
  [12, 4.25], [14.5, 2.75], [17.5, 3.25], [19.75, 5.5], [20.75, 8.5], [21, 12], [20.5, 15.5], [18.75, 18.75],
  [15.5, 21], [12, 20], [8.5, 21], [5.25, 18.75], [3.5, 15.5], [3, 12], [3.25, 8.5], [4.25, 5.5], [6.5, 3.25],
  [9.5, 2.75],
];

/** The folds (UI units), mirrored left and right: an upper fold curling in from the side, a lower one rising from the back edge. */
const FOLDS = {
  upper: 'M3.1 11C5.75 11 7.75 9.75 7.75 6.75',
  lower: 'M6.75 20.25C6.75 17 8.25 15 10.25 14.5',
};
const mirror = (d: string): string => d.replace(/([\d.]+) ([\d.]+)/g, (_, x, y) => `${24 - Number(x)} ${y}`);

/**
 * Brain: seen from above, two hemispheres either side of the midline fissure, each with an upper fold curling
 * in from the side and, from 20, a lower fold rising from the back edge. Solid: filled, fissure and folds cut out.
 * Motion: a slow pulse.
 */
export default defineIcon({
  id: 'brain',
  tier: 'rich',
  tags: ['mind', 'think', 'intelligence', 'memory', 'idea', 'neuro'],
  category: 'ai',
  solid: true,
  parts: ({ p, s, solid }) => {
    const knock = solid ? { knock: true as const } : {};
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      brain: part(
        [
          smoothClosed(OUTLINE.map((v) => p(...v)), { fill: true }),
          line(p(12, 4.25), p(12, 20), knock),
          path(T(FOLDS.upper), knock),
          path(T(mirror(FOLDS.upper)), knock),
          path(T(FOLDS.lower), { ...knock, min: 20 }),
          path(T(mirror(FOLDS.lower)), { ...knock, min: 20 }),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: { recipes: [pulse(['brain'], 'scale')] },
});
