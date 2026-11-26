import { defineIcon, part } from '@castalia/dsl';
import { chevron } from './chevrons-right.ts';

/** Tip offsets from the edge: 24px (compact, 2 units between inner arm ends) and the 16px branch. */
const TIP = 5.75;
const TIP16 = 5.25;

/**
 * Select / expand: an up head over a down head, tips pointing apart. Same 4.5 heads as the other
 * chevrons. A glyph: no solid. 16px branch: the heavier stroke needs the heads a little further
 * apart to keep the inner arm ends from closing into a diamond.
 */
export default defineIcon({
  id: 'chevrons-up-down',
  tier: 'lean',
  glyph: true,
  tags: ['select', 'dropdown', 'expand', 'sort', 'unfold', 'picker'],
  category: 'arrows',
  parts: (ctx) => {
    const tip = ctx.stroke / ctx.s(1) > 2 ? TIP16 : TIP;
    return {
      up: part([chevron(ctx, 12, tip, 'up')]),
      down: part([chevron(ctx, 12, 24 - tip, 'down')]),
    };
  },
});
