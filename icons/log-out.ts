import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Log out: a door frame open to the right, an arrow leaving it on the 11.25 row; the shaft starts
 * level with the frame's arm ends so it never crowds the rail. The shaft stops 0.75
 * short of the head's tip, so the mitre stays one clean point at 16px instead of a knot. Hover pushes the arrow out. */
export default defineIcon({
  id: 'log-out',
  tier: 'lean',
  tags: ['sign out', 'exit', 'leave', 'logout'],
  category: 'account',
  parts: ({ p, r }) => ({
    door: polyline([p(9.75, 3.75), [...p(3.75, 3.75), r.inner], [...p(3.75, 20.25), r.inner], p(9.75, 20.25)]),
    arrow: part([line(p(9.75, 11.25), p(19.5, 11.25)), polyline([p(15, 6), p(20.25, 11.25), p(15, 16.5)], { signature: p(20.25, 11.25) })]),
  }),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
