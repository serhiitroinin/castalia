import { defineIcon, line, part, roundedRect, type Ctx } from '@castalia/dsl';
import { dropShape } from './droplet.ts';

/**
 * Candle: a pillar of wax (8 wide, standing on the live area's floor, soft corners) with a wick and droplet's
 * drop as the flame above it, its bulb resting on the wick. No solid.
 */
export default defineIcon({
  id: 'candle',
  tier: 'standard',
  tags: ['flame', 'light', 'wax', 'birthday', 'memorial', 'candlelight'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const top = small ? 12 : 12.25;
    const bulb = small ? 6.75 : 7;
    const r = small ? 2.25 : 2;
    return {
      flame: part([dropShape(ctx, [12, bulb], r, 2.5)], { origin: p(12, bulb + r) }),
      wick: part([line(p(12, bulb + r), p(12, top))]),
      body: part([roundedRect(...p(8, top), s(8), s(21.25 - top), s(2))]),
    };
  },
});
