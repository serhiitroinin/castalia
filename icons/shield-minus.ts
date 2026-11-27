import { defineIcon, part } from '@castalia/dsl';
import { shieldPlus } from './shield-plus.ts';
import { SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/** Shield-minus: shield-plus without its upright, circle-minus's bar. Solid: filled shield, bar cut out. */
export default defineIcon({
  id: 'shield-minus',
  tier: 'standard',
  tags: ['security', 'protection', 'remove', 'subtract', 'disable', 'secure'],
  category: 'security',
  solid: true,
  parts: (ctx) => ({
    shield: part([shieldOutline(ctx, { fill: true })], { origin: ctx.p(12, SHIELD_MARK_Y) }),
    mark: part(shieldPlus(ctx, { knock: ctx.solid }, false), { origin: ctx.p(12, SHIELD_MARK_Y) }),
  }),
});
