import { container, defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Log out: a door frame with a doorway cut in its right side and an arrow leaving through it on
 * the 11.25 row. The frame is a container, so it takes the house corner: sharp at the top-right,
 * r.outer elsewhere. The doorway edges stop 3.75 either side of the shaft and the head's wings sit
 * 3.75 clear of the frame, so nothing merges at 16px. Hover pushes the arrow out.
 */
export default defineIcon({
  id: 'log-out',
  tier: 'lean',
  tags: ['sign out', 'exit', 'leave', 'logout'],
  category: 'account',
  parts: ({ p, r }) => ({
    door: container(
      polyline([
        p(12.75, 7.5),
        [...p(12.75, 3.75), r.outer],
        [...p(3.75, 3.75), r.outer],
        [...p(3.75, 20.25), r.outer],
        [...p(12.75, 20.25), r.outer],
        p(12.75, 15),
      ]),
    ),
    arrow: part([line(p(8.25, 11.25), p(20.25, 11.25)), polyline([p(16.5, 7.5), p(20.25, 11.25), p(16.5, 15)])]),
  }),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
