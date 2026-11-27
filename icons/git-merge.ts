import { defineIcon, line, part, type Vec } from '@castalia/dsl';
import { bend, crisp, heading, layout, node, rim } from './git-branch.ts';

/** Where the side branch meets the merge node: 30° round from straight down, so it peels off clear of the main line. */
const MEET = 30;
/** The main line's open foot (UI units, centreline): its cap reaches the live area's edge, history running on below. */
const FOOT = 21.25;
/** The main column sits 1.5 in from the family's left column: it carries the merge node and the long line. */
const INSET = 1.5;
/** Handle length of the side branch's bend, as a share of its chord: a near quarter circle, not an S. */
const K = 0.4;

/**
 * A merge: the merge node top left on a main line running down and off the foot, and a side branch, a node at the
 * foot right whose line leaves level to the left and sweeps up in one quarter bend into the merge node's ring.
 * Two lines meet in one node. No solid. Motion: none.
 */
export default defineIcon({
  id: 'git-merge',
  tier: 'standard',
  tags: ['merge', 'git', 'version control', 'combine', 'join', 'branches'],
  category: 'dev',
  parts: (ctx) => {
    const { l, r, t, b, R } = layout(ctx, INSET);
    const up: Vec = [-heading(MEET)[0], -heading(MEET)[1]];
    return {
      main: part([line(ctx.p(l, t + R), ctx.p(l, crisp(ctx, FOOT)))]),
      merge: part([node(ctx, l, t)], { origin: ctx.p(l, t) }),
      side: part([node(ctx, r, b), bend(ctx, [r - R, b], [-1, 0], rim(ctx, [l, t], MEET), up, K)]),
    };
  },
});
