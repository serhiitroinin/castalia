import { defineIcon, line, part } from '@castalia/dsl';
import { branchCurve, layout, node } from './git-branch.ts';

/** Where the stem splits (UI units): 5 below the top row, so the stem reads before the two forks leave it. */
const SPLIT = 5;

/**
 * One node top centre splitting into two at the foot (an inverted Y): a short stem drops from the top node, then
 * two branchCurves leave its end straight down and land upright in the two foot nodes on git-branch's columns.
 * No solid.
 */
export default defineIcon({
  id: 'git-fork',
  tier: 'standard',
  tags: ['fork', 'git', 'version control', 'copy', 'split', 'repository'],
  category: 'dev',
  parts: (ctx) => {
    const { l, r, t, b, R } = layout(ctx);
    return {
      source: part([node(ctx, 12, t)]),
      stem: part([line(ctx.p(12, t + R), ctx.p(12, t + SPLIT))]),
      forks: part([branchCurve(ctx, [12, t + SPLIT], [l, b - R]), branchCurve(ctx, [12, t + SPLIT], [r, b - R])]),
      copies: part([node(ctx, l, b), node(ctx, r, b)]),
    };
  },
});
