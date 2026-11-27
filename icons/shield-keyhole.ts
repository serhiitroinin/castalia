import { circle, defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/**
 * The keyhole per size (UI units): the bowl's radius (whole half pixels across, so it snaps round) and the
 * slot's length below it. The pair is centred on the shield's mark line.
 */
const KEY = (k: number) => (k > 2 ? { r: 1.875, slot: 3.75 } : k > 1.6 ? { r: 2.1, slot: 3.6 } : { r: 2.25, slot: 3.5 });

/**
 * Shield-keyhole: shield's outline with a keyhole on its mark line: a round bowl and a slot dropping from it
 * (lock's keyhole slot grown a bowl). No solid.
 */
export default defineIcon({
  id: 'shield-keyhole',
  tier: 'standard',
  tags: ['security', 'privacy', 'protection', 'keyhole', 'access', 'secure'],
  category: 'security',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const { r, slot } = KEY(stroke / s(1));
    const cy = SHIELD_MARK_Y - (slot + r) / 2 + 0.25;
    return {
      shield: part([shieldOutline(ctx)], { origin: p(12, SHIELD_MARK_Y) }),
      keyhole: part([circle(p(12, cy), s(r)), line(p(12, cy + r), p(12, cy + r + slot))], { origin: p(12, SHIELD_MARK_Y) }),
    };
  },
});
