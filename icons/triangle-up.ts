import { defineIcon } from '@castalia/dsl';
import { triangleParts } from './triangle.ts';

/** triangle.ts's triangle at caret scale, pointing up, about the optical centre. Solid: filled. */
export default defineIcon({
  id: 'triangle-up',
  tier: 'lean',
  tags: ['caret', 'up', 'collapse', 'dropdown', 'ascending', 'expand'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => triangleParts(ctx, 0, true),
});
