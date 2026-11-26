import { defineIcon } from '@castalia/dsl';
import { doubleChevron } from './chevrons-right.ts';

/** chevrons-right turned to point down: same heads, same step. A direction glyph: no solid. */
export default defineIcon({
  id: 'chevrons-down',
  tier: 'lean',
  glyph: true,
  tags: ['bottom', 'scroll down', 'lower', 'more', 'down', 'double'],
  category: 'arrows',
  parts: (ctx) => doubleChevron(ctx, 'down'),
});
