import { defineIcon, type Ctx } from '@castalia/dsl';
import { badgeGear, GEAR_C } from './folder-settings.ts';
import { BADGED, badgedUser, is16, type Place } from './user-plus.ts';

/**
 * The gear is heavier than a badge glyph and reaches up to the head: the person sits further up-left (1 and 0.75;
 * 1.5 and 1.25 at 16), as cloud-settings moves its cloud, so the head keeps whole.
 */
const place = (ctx: Ctx): Place => {
  const [dx, dy] = is16(ctx) ? [1.5, 1.25] : [1, 0.75];
  return { c: [BADGED.c[0] - dx, BADGED.c[1] - dy], f: BADGED.f };
};

/**
 * User-settings: user-plus's person with folder-settings' badge gear (gear.ts's wheel at badge size) as the
 * corner badge, the person further up-left, the right shoulder
 * cut back around it with the badge gap. Account settings. No solid.
 */
export default defineIcon({
  id: 'user-settings',
  tier: 'standard',
  tags: ['person', 'gear', 'cog', 'preferences', 'account', 'configure'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, badgeGear(ctx, GEAR_C), GEAR_C, place(ctx)),
});
