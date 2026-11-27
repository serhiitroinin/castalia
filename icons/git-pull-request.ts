import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { clear, gitArrow, layout, node, trunk } from './git-branch.ts';

/**
 * The right column of a pull request: a foot node whose line rises, turns at the top row and runs left as an
 * arrow, its tip one stroke clear of the top-left node's ring.
 */
export function request(ctx: Ctx) {
  const { l, r, t, b, R } = layout(ctx);
  return [node(ctx, r, b), ...gitArrow(ctx, [r, b - R], [l + clear(ctx), t], [r, t])];
}

/** git-branch's trunk on the left; on the right a node whose line turns over into an arrow at the top node. No solid. */
export default defineIcon({
  id: 'git-pull-request',
  tier: 'standard',
  tags: ['pull request', 'git', 'version control', 'merge request', 'code review', 'pr'],
  category: 'dev',
  parts: (ctx) => ({
    trunk: part(trunk(ctx)),
    request: part(request(ctx)),
  }),
});
