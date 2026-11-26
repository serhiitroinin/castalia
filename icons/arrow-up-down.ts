import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { PAIR } from './arrow-left-right.ts';

/** arrow-left-right's pair turned upright: up arrow on the left, down arrow on the right (sort). No solid. */
export default defineIcon({
  id: 'arrow-up-down',
  tier: 'lean',
  glyph: true,
  tags: ['sort', 'swap', 'order', 'reorder', 'vertical', 'exchange'],
  category: 'arrows',
  parts: (ctx) => ({
    up: part(arrowBetween(ctx, [PAIR.near, PAIR.to - PAIR.lag], [PAIR.near, PAIR.from])),
    down: part(arrowBetween(ctx, [PAIR.far, PAIR.from + PAIR.lag], [PAIR.far, PAIR.to])),
  }),
});
