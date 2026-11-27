import { defineIcon } from '@castalia/dsl';
import { badgeGear, GEAR_C } from './folder-settings.ts';
import { badgedBubble } from './message-search.ts';

/**
 * Message-settings: message's bubble with folder-settings' badge gear (gear.ts's wheel at badge size) as the
 * corner badge, the bubble cut back around it. No solid.
 */
export default defineIcon({
  id: 'message-settings',
  tier: 'standard',
  tags: ['chat', 'gear', 'cog', 'preferences', 'configure', 'options'],
  category: 'communication',
  parts: (ctx) => badgedBubble(ctx, badgeGear(ctx, GEAR_C), GEAR_C),
});
