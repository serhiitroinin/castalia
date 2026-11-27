import { defineIcon } from '@castalia/dsl';
import { badgeGear, GEAR_C } from './folder-settings.ts';
import { badgedWifi } from './wifi.ts';

/**
 * Wifi-settings: wifi's mark with folder-settings' badge gear bottom right, the fan placed beside it and its
 * outer wave cut back round the gear with the badge gap. No solid.
 */
export default defineIcon({
  id: 'wifi-settings',
  tier: 'standard',
  tags: ['wireless', 'network settings', 'configure', 'gear', 'preferences', 'router'],
  category: 'devices',
  parts: (ctx) => badgedWifi(ctx, badgeGear(ctx), GEAR_C, { trimOuter: true }),
});
