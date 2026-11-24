import { container, defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Log out: a door frame with a doorway cut in its right side and an arrow leaving through it on
 * the 11.25 row. The doorway edges stop 4.5 either side of the shaft (symmetric about it), so the
 * short returns leave a clear pixel and more round the arrow at 16px. The frame is a container;
 * its top return is too short for a chamfer, so the top-right is one sharp mitred corner and the
 * other corners are tight. Hover pushes the arrow out.
 */
export default defineIcon({
  id: 'log-out',
  tier: 'lean',
  tags: ['sign out', 'exit', 'leave', 'logout'],
  category: 'account',
  parts: ({ p, r }) => ({
    door: container(
      polyline([
        p(12.75, 6.75),
        [...p(12.75, 3.75), r.outer],
        [...p(3.75, 3.75), r.outer],
        [...p(3.75, 20.25), r.outer],
        [...p(12.75, 20.25), r.outer],
        p(12.75, 15.75),
      ]),
    ),
    arrow: part([line(p(8.25, 11.25), p(20.25, 11.25)), polyline([p(16.5, 7.5), p(20.25, 11.25), p(16.5, 15)])]),
  }),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
