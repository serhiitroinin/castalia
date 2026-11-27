import { defineIcon } from '@castalia/dsl';
import { triangleParts } from './triangle.ts';

/** triangle-up turned 90° counter-clockwise about the optical centre. Solid: filled. */
export default defineIcon({
  id: 'triangle-left',
  tier: 'lean',
  tags: ['caret', 'left', 'back', 'previous', 'collapse', 'disclosure'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => triangleParts(ctx, 270, true),
});
