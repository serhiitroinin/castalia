import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { badgedDatabase, is16 } from './database.ts';
import { badgeGear, GEAR_C } from './folder-settings.ts';

/** Gear centre: folder-settings' GEAR_C, half a unit further in at 16 as server-settings. */
const gearAt = (ctx: Ctx): Vec => (is16(ctx) ? [16.5, 16.5] : GEAR_C);

/**
 * Database-settings: database's cylinder with folder-settings' badge gear over the lower-right corner, the
 * cylinder cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'database-settings',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'gear', 'configure', 'admin'],
  category: 'dev',
  parts: (ctx) => badgedDatabase(ctx, badgeGear(ctx, gearAt(ctx)), gearAt(ctx)),
});
