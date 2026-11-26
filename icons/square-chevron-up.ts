import { defineIcon } from '@castalia/dsl';
import { squareChevron } from './square-chevron-right.ts';

/** square-chevron-right's box and chevron, pointing up. No solid. */
export default defineIcon({
  id: 'square-chevron-up',
  tier: 'lean',
  tags: ['collapse', 'up', 'navigation', 'direction', 'square', 'button'],
  category: 'arrows',
  parts: (ctx) => squareChevron(ctx, 'up'),
});
