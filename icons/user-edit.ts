import { defineIcon, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { badgePencil } from './clipboard-edit.ts';
import { badgedUser } from './user-plus.ts';

/** Pencil centre (UI units): mail-edit's stub, laid across the lower-right corner. */
const PENCIL_C: Vec = [18.75, 16.5];

/**
 * User-edit: user-plus's person with clipboard-edit's pencil stub (pencil.ts at 0.76) across the lower-right
 * corner, as mail-edit, the right shoulder cut back around it with the badge gap. Edit a profile. No solid.
 */
export default defineIcon({
  id: 'user-edit',
  tier: 'standard',
  tags: ['person', 'profile', 'pencil', 'modify', 'account', 'update'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, badgePencil(ctx, PENCIL_C), PENCIL_C),
  motion: { recipes: [wiggle('badge')] },
});
