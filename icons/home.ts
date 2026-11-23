import { container, defineIcon, polygon, polyline, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * House: one outline with a chimney stepped out of the right roof slope, so the chimney's
 * top-right is the signature corner (roof apex kept). Door on the axis. Walls, floor and door sit on the 16px pixel grid. Solid: filled, door cut out.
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
          [...p(3.75, 10), r.detail],
          [...p(12, 3), r.detail],
          [...p(15.75, 6.18), r.detail],
          [...p(15.75, 3.75), r.detail],
          p(18.75, 3.75),
          [...p(18.75, 8.73), r.detail],
          [...p(20.25, 10), r.detail],
          [...p(20.25, 20.25), r.inner],
          [...p(3.75, 20.25), r.inner],
        ],
        { fill: true, gap: { at: p(20.25, 14), mode: 'break', priority: 1 } },
      ),
      { keep: [1] },
    ),
    door: solid
      ? roundedRect(s(9.75), s(14.25), s(4.5), s(4.5), r.detail, { hole: true })
      : polyline(
          [
            p(9.75, 20.25),
            [...p(9.75, 15.75), r.detail],
            [...p(14.25, 15.75), r.detail],
            p(14.25, 20.25),
          ],
          { gap: { at: p(9.75, 20.25), mode: 'meet' } },
        ),
  }),
  motion: { recipes: [nudge('house', [0, -1], 'hover', 'hop')] },
});
