import { defineIcon } from '@castalia/dsl';
import { badgedFile } from './file-check.ts';
import { badgeGear, GEAR_C } from './folder-settings.ts';

/**
 * File-settings: the bare sheet with folder-settings' badge gear (gear.ts's wheel at badge size) over its
 * lower-right corner, the page cut back around it. No solid, as folder-settings: a badge has no fill.
 */
export default defineIcon({
  id: 'file-settings',
  tier: 'standard',
  tags: ['document', 'gear', 'cog', 'configure', 'preferences', 'config'],
  category: 'files',
  parts: (ctx) => badgedFile(ctx, badgeGear(ctx), GEAR_C),
});
