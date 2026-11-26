import { defineIcon, part } from '@castalia/dsl';
import { houseOutline, is16 } from './home.ts';
import { SHIELD_MARK_Y, shieldOutline } from './shield-help.ts';

/**
 * Shield-home: shield-help's shield holding home's house shrunk to half (0.42 at 16, where the stroke needs
 * the room), centred on the shield's mark line, reaches snapped to the ladder. The door is dropped: at half
 * size its notch is narrower than a stroke of counter. No solid.
 */
export default defineIcon({
  id: 'shield-home',
  tier: 'standard',
  tags: ['security', 'home', 'house', 'protection', 'safety', 'insurance'],
  category: 'status',
  parts: (ctx) => ({
    shield: part([shieldOutline(ctx)], { origin: ctx.p(12, 12) }),
    house: part([houseOutline(ctx, { c: [12, SHIELD_MARK_Y], f: is16(ctx) ? 0.42 : 0.5, door: false })], {
      origin: ctx.p(12, SHIELD_MARK_Y),
    }),
  }),
});
