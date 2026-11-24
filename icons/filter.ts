import { container, defineIcon, polygon } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Funnel with a straight rim band, so the mouth is a container corner like every other body: the top-right
 * is the signature mitre, the rest are rounded. Rim, shoulders (45° on pixel diagonals) and spout all sit
 * on the 16px grid. The band is two pixels deep at 16px, so the mitred top-right reads as a true square
 * corner against the rounded top-left (and the mouth reads as a funnel, not a glass); the spout is 7.5
 * wide (edges on the 8.25 / 15.75 pixel columns), so its counter stays about three clear pixels at 16px
 * instead of closing to a slit.
 * Shoulders and spout are features (kept at the detail radius). Hover: a small tip.
 */
export default defineIcon({
  id: 'filter',
  tier: 'lean',
  tags: ['funnel', 'sort', 'refine', 'narrow'],
  category: 'actions',
  solid: true,
  parts: ({ p, r }) => ({
    funnel: container(
      polygon(
        [
          [...p(3.75, 3.75), r.outer],
          [...p(20.25, 3.75), r.outer],
          [...p(20.25, 6.75), r.detail],
          [...p(15.75, 11.25), r.detail],
          [...p(15.75, 20.25), r.detail],
          [...p(8.25, 20.25), r.detail],
          [...p(8.25, 11.25), r.detail],
          [...p(3.75, 6.75), r.detail],
        ],
        { fill: true },
      ),
      { keep: [2, 3, 4, 5, 6, 7] },
    ),
  }),
  motion: { recipes: [wiggle('funnel')] },
});
