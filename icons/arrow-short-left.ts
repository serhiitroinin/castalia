import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

/**
 * arrow-right mirrored with a shaft cut from 15.5 to 10.5, same 4.5 head, for tight rows (back links).
 * Sits 0.75 right of centre, away from the head, as arrow-right does. No solid.
 */
export default defineIcon({
  id: 'arrow-short-left',
  tier: 'lean',
  glyph: true,
  tags: ['back', 'previous', 'return', 'left', 'small'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, [18, 12], [7.5, 12])),
  }),
});
