import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { openSquare } from './box-arrow-left.ts';

/** arrow-left-box turned down: the square open at the bottom, an arrow from inside leaving through it. No solid. */
export default defineIcon({
  id: 'box-arrow-down',
  tier: 'standard',
  tags: ['save', 'archive', 'download', 'receive', 'drop', 'box'],
  category: 'arrows',
  parts: (ctx) => ({
    box: part([openSquare(ctx, 'bottom')]),
    arrow: part(arrowBetween(ctx, [12, 8], [12, 21])),
  }),
});
