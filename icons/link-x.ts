import { defineIcon } from '@castalia/dsl';
import { badgeX } from './copy-x.ts';
import { badgedLink } from './link-plus.ts';

/**
 * Link-x: link-plus's chain with copy-x's badge x at the rulebook badge centre (18 18): half-runs 2.5, 2.75
 * at 16, where the rulebook x (2.25) closes up into a blot under the 2.25 stroke. No solid.
 */
export default defineIcon({
  id: 'link-x',
  tier: 'lean',
  tags: ['link', 'chain', 'hyperlink', 'url', 'remove', 'cancel'],
  category: 'actions',
  parts: (ctx) => badgedLink(ctx, badgeX(ctx, [18, 18], ctx.stroke / ctx.s(1) > 2 ? 2.75 : 2.5)),
});
