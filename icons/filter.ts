import { container, defineIcon, polygon } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Funnel with a straight rim, so the mouth is a container corner like every other body: the top-right
 * is the signature mitre, the rest take the outer radius. Rim, shoulders (45° on pixel diagonals) and
 * spout all sit on the 16px grid. The rim rides high with short steps so the mouth is wide and the
 * mitred corner sits at the very top-right; the spout is long enough to read as a stem at 16px.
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
          [...p(20.25, 5.25), r.detail],
          [...p(14.25, 11.25), r.detail],
          [...p(14.25, 20.25), r.detail],
          [...p(9.75, 20.25), r.detail],
          [...p(9.75, 11.25), r.detail],
          [...p(3.75, 5.25), r.detail],
        ],
        { fill: true },
      ),
      { keep: [2, 3, 4, 5, 6, 7] },
    ),
  }),
  motion: { recipes: [wiggle('funnel')] },
});
