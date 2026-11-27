import { defineIcon, line, part, polygon } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * The signpost (UI units, centrelines): a board pointing right, its square end softened to 2 and its arrow
 * point to 1.5, on a post a little left of centre so the point's mass balances it.
 */
const SIGN = { l: 3.75, body: 16.5, tip: 21, t: 4.5, b: 12.5, post: 11, foot: 21.25 } as const;

/**
 * Milestone: a signpost, a board with an arrow point on the right standing on one post. No solid.
 * Hover: the board nudges the way it points.
 */
export default defineIcon({
  id: 'milestone',
  tier: 'standard',
  tags: ['signpost', 'waypoint', 'direction', 'road sign', 'progress', 'marker'],
  category: 'maps',
  parts: ({ p, s }) => {
    const { l, body, tip, t, b, post, foot } = SIGN;
    return {
      board: part([
        polygon([
          [...p(l, t), s(2)],
          [...p(body, t), s(1.5)],
          [...p(tip, (t + b) / 2), s(1.5)],
          [...p(body, b), s(1.5)],
          [...p(l, b), s(2)],
        ]),
      ]),
      post: part([line(p(post, b), p(post, foot))]),
    };
  },
  motion: { recipes: [nudge('board', [1, 0])] },
});
