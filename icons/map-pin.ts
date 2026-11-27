import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { PIN, pinElements } from './map-pin-check.ts';

/**
 * Map-pin: map-pin-check's map pin alone, centred (head, round window, soft point). The anchor every
 * map-pin-* icon takes its pin from. Solid: the pin fills, the window is cut out. Hover: the pin hops up.
 */
export default defineIcon({
  id: 'map-pin',
  tier: 'standard',
  tags: ['location', 'place', 'marker', 'address', 'poi', 'gps'],
  category: 'maps',
  solid: true,
  parts: (ctx) => ({
    pin: part(pinElements(ctx, undefined, { fill: true }), { origin: ctx.p(12, PIN.tipY) }),
  }),
  motion: { recipes: [nudge('pin', [0, -1])] },
});
