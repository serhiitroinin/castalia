import { defineIcon, part } from '@castalia/dsl';
import { bigArrow } from './arrow-big-right.ts';

/** arrow-big-right turned 270°: the same block arrow pointing up. No solid. */
export default defineIcon({
  id: 'arrow-big-up',
  tier: 'lean',
  glyph: true,
  tags: ['up', 'shift', 'ascend', 'bold', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(bigArrow(ctx, 270)) }),
});
