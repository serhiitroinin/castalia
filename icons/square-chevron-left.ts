import { defineIcon } from '@castalia/dsl';
import { squareChevron } from './square-chevron-right.ts';

/** square-chevron-right's box and chevron, pointing left. No solid. */
export default defineIcon({
  id: 'square-chevron-left',
  tier: 'lean',
  tags: ['previous', 'back', 'navigation', 'direction', 'square', 'button'],
  category: 'arrows',
  parts: (ctx) => squareChevron(ctx, 'left'),
});
