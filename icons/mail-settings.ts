import { defineIcon } from '@castalia/dsl';
import { badgeGear, GEAR_C } from './folder-settings.ts';
import { badgedMail } from './mail-open.ts';

/**
 * Mail-settings: mail's envelope with folder-settings' badge gear (gear.ts's wheel at badge size) as the
 * corner badge, body and flap cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'mail-settings',
  tier: 'standard',
  tags: ['email', 'envelope', 'gear', 'cog', 'preferences', 'configure'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, badgeGear(ctx, GEAR_C), GEAR_C),
});
