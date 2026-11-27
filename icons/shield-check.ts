import { defineIcon, part, polyline } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { scaledCheck } from './check.ts';
import { is16, SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/**
 * Shield-check: the shield holding circle-check's check (check.ts scaled 0.55, 0.5 at 16), set on the shield's
 * mark line and nudged a quarter left, since the check's mass sits in its long leg. Solid: filled shield, check
 * cut out. Motion: the check draws on.
 */
export default defineIcon({
  id: 'shield-check',
  tier: 'standard',
  tags: ['security', 'verified', 'protected', 'safe', 'approved', 'secure'],
  category: 'security',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const [a, b, c] = scaledCheck(is16(ctx) ? 0.5 : 0.55).map(([x, y]) => p(x - 0.25, y + SHIELD_MARK_Y - 12 + 0.25));
    return {
      shield: part([shieldOutline(ctx, { fill: true })], { origin: p(12, SHIELD_MARK_Y) }),
      mark: part([polyline([a!, [...b!, s(1.2)], c!], { knock: solid })]),
    };
  },
  motion: { recipes: [drawOn(['mark'], 'reveal', 'verify')] },
});
