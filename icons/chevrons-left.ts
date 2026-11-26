import { defineIcon } from '@castalia/dsl';
import { doubleChevron } from './chevrons-right.ts';

/** Mirror of chevrons-right: same heads, same step. A direction glyph: no solid. */
export default defineIcon({
  id: 'chevrons-left',
  tier: 'lean',
  glyph: true,
  tags: ['first', 'start', 'back', 'rewind', 'previous', 'double'],
  category: 'arrows',
  parts: (ctx) => doubleChevron(ctx, 'left'),
});
