import { defineIcon } from '@castalia/dsl';
import { triangleParts } from './triangle.ts';

/** triangle-up turned 90° clockwise about the optical centre. Solid: filled. */
export default defineIcon({
  id: 'triangle-right',
  tier: 'lean',
  tags: ['caret', 'right', 'forward', 'next', 'expand', 'disclosure'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => triangleParts(ctx, 90, true),
});
