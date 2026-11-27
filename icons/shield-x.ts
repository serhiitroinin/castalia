import { defineIcon, line, part } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/** Half an arm's diagonal run: circle-x's 3 (three quarters of circle-plus's arm). */
const D = markArm * 0.75;

/** Shield-x: the shield holding circle-x's x on its mark line. Solid: filled shield, x cut out. */
export default defineIcon({
  id: 'shield-x',
  tier: 'standard',
  tags: ['security', 'unprotected', 'blocked', 'threat', 'error', 'insecure'],
  category: 'security',
  solid: true,
  parts: (ctx) => {
    const { p, solid } = ctx;
    const y = SHIELD_MARK_Y;
    const o = { knock: solid };
    return {
      shield: part([shieldOutline(ctx, { fill: true })], { origin: p(12, y) }),
      mark: part([line(p(12 - D, y - D), p(12 + D, y + D), o), line(p(12 + D, y - D), p(12 - D, y + D), o)], {
        origin: p(12, y),
      }),
    };
  },
});
