import { defineIcon } from '@castalia/dsl';
import { squareChevron } from './square-chevron-right.ts';

/** square-chevron-right's box and chevron, pointing down. No solid. */
export default defineIcon({
  id: 'square-chevron-down',
  tier: 'lean',
  tags: ['expand', 'down', 'navigation', 'direction', 'square', 'button'],
  category: 'arrows',
  parts: (ctx) => squareChevron(ctx, 'down'),
});
