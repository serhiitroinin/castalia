import { container, defineIcon, polygon } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Funnel with a straight rim band, so the mouth is a container corner like every other body: the top-right
 * is the signature mitre, the rest are rounded. Rim, shoulders (45° on pixel diagonals) and spout all sit
 * on the 16px grid. The band is two pixels deep at 16px, so the mitred top-right reads as a true square
 * corner against the rounded top-left. The shoulders run a full 6 units in to a narrow spout 4.5 wide
 * (edges on the 9.75 / 14.25 pixel columns), so the silhouette tapers like a funnel instead of reading as
 * a cup or a T, and the spout counter still keeps one clear pixel at 16px. The rim sits on 5.25, not 3.75:
 * the funnel is top-heavy, and this puts its optical centre on the grid centre.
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
          [...p(3.75, 5.25), r.outer],
          [...p(20.25, 5.25), r.outer],
          [...p(20.25, 8.25), r.detail],
          [...p(14.25, 14.25), r.detail],
          [...p(14.25, 20.25), r.detail],
          [...p(9.75, 20.25), r.detail],
          [...p(9.75, 14.25), r.detail],
          [...p(3.75, 8.25), r.detail],
        ],
        { fill: true },
      ),
      { keep: [2, 3, 4, 5, 6, 7] },
    ),
  }),
  motion: { recipes: [wiggle('funnel')] },
});
