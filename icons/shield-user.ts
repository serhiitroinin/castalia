import { defineIcon, part, type Ctx, type Element } from '@castalia/dsl';
import { SHIELD_MARK_Y, shieldOutline } from './shield.ts';
import { bust, strokeK } from './square-user.ts';

/**
 * The shield's right side (centreline, UI x) at height `y` on its lower sweep: shield-help's SHIELD_D runs
 * (19.25, 11.5) C(19.25, 16.4) (16, 19.6) (12, 21.25); solved by bisection. Mirror about x 12 for the left.
 */
function shieldRightX(y: number): number {
  const bez = (t: number, a: number, b: number, c: number, d: number) => {
    const u = 1 - t;
    return u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d;
  };
  if (y <= 11.5) return 19.25;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const t = (lo + hi) / 2;
    if (bez(t, 11.5, 16.4, 19.6, 21.25) < y) lo = t;
    else hi = t;
  }
  return bez((lo + hi) / 2, 19.25, 19.25, 16, 12);
}

/** Per size (UI units): head radius (a whole number of half pixels across, so the snapped head stays round), where the shoulders meet the shield (y), and their rise. */
const SPEC = (k: number) =>
  k > 2 ? { hr: 1.875, feet: 18.5, rise: 3 } : k > 1.6 ? { hr: 2.1, feet: 18.25, rise: 4 } : { hr: 2.5, feet: 18.25, rise: 4.5 };

/**
 * Shield-user: shield's outline with user's person inside (square-user's `bust`), its shoulders running out
 * to meet the shield's lower sides, as a portrait meets its frame; the head a stroke of ink below the crown.
 * No solid.
 */
export default defineIcon({
  id: 'shield-user',
  tier: 'standard',
  tags: ['admin', 'security', 'account', 'protected', 'guard', 'person'],
  category: 'security',
  parts: (ctx: Ctx) => {
    const { hr, feet, rise } = SPEC(strokeK(ctx));
    const w = shieldRightX(feet) - 12;
    const { head, body } = bust(ctx, { cx: 12, hr, w, rise, feet });
    return {
      shield: part([shieldOutline(ctx)], { origin: ctx.p(12, SHIELD_MARK_Y) }),
      person: part([head, body] as Element[], { origin: ctx.p(12, SHIELD_MARK_Y) }),
    };
  },
});
