import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/** circle-plus's plus (arms `markArm`) centred on the shield's mark line. */
export function shieldPlus({ p }: Ctx, options: { knock?: boolean } = {}, vertical = true): Element[] {
  const y = SHIELD_MARK_Y;
  return [
    line(p(12 - markArm, y), p(12 + markArm, y), options),
    ...(vertical ? [line(p(12, y - markArm), p(12, y + markArm), options)] : []),
  ];
}

/** Shield-plus: the shield holding circle-plus's plus. Solid: filled shield, plus cut out. */
export default defineIcon({
  id: 'shield-plus',
  tier: 'standard',
  tags: ['security', 'protection', 'add', 'insurance', 'health', 'secure'],
  category: 'security',
  solid: true,
  parts: (ctx) => ({
    shield: part([shieldOutline(ctx, { fill: true })], { origin: ctx.p(12, SHIELD_MARK_Y) }),
    mark: part(shieldPlus(ctx, { knock: ctx.solid }), { origin: ctx.p(12, SHIELD_MARK_Y) }),
  }),
});
