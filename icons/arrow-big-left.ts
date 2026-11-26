import { defineIcon, part } from '@castalia/dsl';
import { bigArrow } from './arrow-big-right.ts';

/** arrow-big-right turned 180°: the same block arrow pointing left. No solid. */
export default defineIcon({
  id: 'arrow-big-left',
  tier: 'lean',
  glyph: true,
  tags: ['back', 'previous', 'left', 'bold', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(bigArrow(ctx, 180)) }),
});
