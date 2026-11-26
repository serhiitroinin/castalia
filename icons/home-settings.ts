import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { badgeGear, GEAR_C } from './folder-settings.ts';
import { badgedHome, is16 } from './home.ts';

/** Gear centre: folder-settings' GEAR_C, a further half unit up and left at 16 to keep the optical centre. */
const gearAt = (ctx: Ctx): Vec => (is16(ctx) ? [16.5, 16.5] : GEAR_C);

/**
 * Home-settings: home's house (door dropped) with folder-settings' badge gear (gear.ts's wheel at badge
 * size) over the lower-right corner (half a unit further in at 16, for the optical centre), the house cut
 * back around it. No solid, as folder-settings.
 */
export default defineIcon({
  id: 'home-settings',
  tier: 'standard',
  tags: ['house', 'home', 'gear', 'cog', 'preferences', 'configure'],
  category: 'navigation',
  parts: (ctx) => badgedHome(ctx, badgeGear(ctx, gearAt(ctx)), gearAt(ctx)),
});
