import { defineIcon, part, type Ctx, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { badgeGear, GEAR_C } from './folder-settings.ts';
import { is16, serverHousing, serverLights, serverSlots } from './server.ts';

/** Gear centre: folder-settings' GEAR_C, half a unit further in at 16 as home-settings does. */
const gearAt = (ctx: Ctx): Vec => (is16(ctx) ? [16.5, 16.5] : GEAR_C);

/**
 * Server-settings: server.ts's rack with folder-settings' badge gear over the lower-right corner, the rack
 * cut back around it with the badge gap (a stroke at 16). The lower unit's drive slot would sit under the
 * gear, so only the top unit keeps one. No solid.
 */
export default defineIcon({
  id: 'server-settings',
  tier: 'rich',
  tags: ['server', 'gear', 'cog', 'configure', 'admin', 'preferences'],
  category: 'devices',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const gear = badgeGear(ctx, gearAt(ctx));
    const gap = Math.max(grid.badge.gap, stroke);
    const base = [...serverHousing(ctx), ...serverSlots(ctx, [0]), ...serverLights(ctx)];
    return {
      server: part(clearOf(ctx, base, gear, gap)),
      badge: part(gear),
    };
  },
});
