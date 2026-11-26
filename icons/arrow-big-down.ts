import { defineIcon, part } from '@castalia/dsl';
import { bigArrow } from './arrow-big-right.ts';

/** arrow-big-right turned 90°: the same block arrow pointing down. No solid. */
export default defineIcon({
  id: 'arrow-big-down',
  tier: 'lean',
  glyph: true,
  tags: ['down', 'descend', 'bold', 'download', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(bigArrow(ctx, 90)) }),
});
