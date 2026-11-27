import { defineIcon } from '@castalia/dsl';
import { triangleParts } from './triangle.ts';

/** triangle-up turned 180° about the optical centre. Solid: filled. */
export default defineIcon({
  id: 'triangle-down',
  tier: 'lean',
  tags: ['caret', 'down', 'dropdown', 'expand', 'select', 'descending'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => triangleParts(ctx, 180, true),
});
