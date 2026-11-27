import { defineIcon, line, part } from '@castalia/dsl';
import { layout, node, strokeU, trunk } from './git-branch.ts';

/**
 * git-pull-request with the arrow replaced by an x on the right column's top row: the right line rises from its
 * node and stops one stroke short of the x (the family's stroke-to-mark gap). The x's half-diagonal is the node
 * radius, so it covers the ring's footprint. No solid.
 */
export default defineIcon({
  id: 'git-pull-request-closed',
  tier: 'standard',
  tags: ['pull request', 'closed', 'rejected', 'git', 'cancelled', 'pr'],
  category: 'dev',
  parts: (ctx) => {
    const { p } = ctx;
    const { r, t, b, R } = layout(ctx);
    const d = R;
    return {
      trunk: part(trunk(ctx)),
      request: part([node(ctx, r, b), line(p(r, b - R), p(r, t + d + 2 * strokeU(ctx)))]),
      x: part([line(p(r - d, t - d), p(r + d, t + d)), line(p(r + d, t - d), p(r - d, t + d))]),
    };
  },
});
