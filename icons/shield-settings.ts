import { defineIcon, part, type Ctx, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { badgeGear, GEAR_C } from './folder-settings.ts';
import { is16, SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/** Gear centre: folder-settings' GEAR_C, half a unit further in at 16 (as home-settings). */
const gearAt = (ctx: Ctx): Vec => (is16(ctx) ? [16.5, 16.5] : GEAR_C);

/**
 * Shield-settings: shield's outline with folder-settings' badge gear over the lower-right edge, the shield cut
 * back a stroke clear of the gear (camera's `clearOf`). No solid, as folder-settings.
 */
export default defineIcon({
  id: 'shield-settings',
  tier: 'standard',
  tags: ['security', 'settings', 'gear', 'cog', 'preferences', 'configure'],
  category: 'security',
  parts: (ctx) => {
    const gear = badgeGear(ctx, gearAt(ctx));
    const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
    return {
      shield: part(clearOf(ctx, [shieldOutline(ctx)], gear, gap), { origin: ctx.p(12, SHIELD_MARK_Y) }),
      gear: part(gear, { origin: ctx.p(...gearAt(ctx)) }),
    };
  },
});
