import { defineIcon } from '@castalia/dsl';
import { doubleChevron } from './chevrons-right.ts';

/** chevrons-right turned to point up: same heads, same step. A direction glyph: no solid. */
export default defineIcon({
  id: 'chevrons-up',
  tier: 'lean',
  glyph: true,
  tags: ['top', 'scroll up', 'raise', 'expand', 'up', 'double'],
  category: 'arrows',
  parts: (ctx) => doubleChevron(ctx, 'up'),
});
