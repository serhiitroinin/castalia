import { defineIcon } from '@castalia/dsl';
import { BADGED, badgedCloud, type Place } from './cloud.ts';
import { badgeGear, GEAR_C } from './folder-settings.ts';

/** The gear is heavier than a badge glyph: the cloud sits half a unit further up-left to balance it. */
const PLACE: Place = { c: [BADGED.c[0] - 0.5, BADGED.c[1] - 0.5], f: BADGED.f };

/**
 * Cloud-settings: the cloud with folder-settings' badge gear over its lower-right lobe, the outline cut back
 * around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'cloud-settings',
  tier: 'standard',
  tags: ['cloud', 'gear', 'cog', 'configure', 'preferences', 'server'],
  category: 'weather',
  parts: (ctx) => badgedCloud(ctx, badgeGear(ctx), GEAR_C, PLACE),
});
