import { container, defineIcon, polygon, polyline, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * House: one outline with a chimney stepped out of the right roof slope, so the chimney's
 * top-right is the signature corner (roof apex kept). Door on the axis. Solid: filled, door cut out.
 */
export default defineIcon({
  id: 'home',
  tier: 'standard',
  tags: ['house', 'start', 'main'],
  category: 'navigation',
  solid: true,
  parts: ({ p, s, r, solid }) => ({
    house: container(
      polygon(
        [
          [...p(3.5, 10), r.detail],
          [...p(12, 3), r.detail],
          [...p(15.75, 6.09), r.detail],
          [...p(15.75, 3.75), r.detail],
          p(18.75, 3.75),
          [...p(18.75, 8.57), r.detail],
          [...p(20.5, 10), r.detail],
          [...p(20.5, 20.5), r.inner],
          [...p(3.5, 20.5), r.inner],
        ],
        { fill: true, gap: { at: p(20.5, 14), mode: 'break', priority: 1 } },
      ),
      { keep: [1] },
    ),
    door: solid
      ? roundedRect(s(9.75), s(13.5), s(4.5), s(5), r.detail, { hole: true })
      : polyline(
          [
            p(9.5, 20.5),
            [...p(9.5, 15), r.detail],
            [...p(14.5, 15), r.detail],
            p(14.5, 20.5),
          ],
          { gap: { at: p(9.5, 20.5), mode: 'meet' } },
        ),
  }),
  motion: { recipes: [nudge('house', [0, -1], 'hover', 'hop')] },
});
