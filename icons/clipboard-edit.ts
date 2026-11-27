import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { wiggle } from './_motion.ts';
import { badgedClipboard } from './clipboard-clock.ts';

/**
 * Clipboard-edit: the clipboard with `_badge`'s corner pencil (pencil.ts's stub fitted to the rulebook badge,
 * point to the lower left) across its lower-right corner, board cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'clipboard-edit',
  tier: 'standard',
  tags: ['edit', 'write', 'pencil', 'draft', 'compose', 'modify'],
  category: 'files',
  parts: (ctx) => badgedClipboard(ctx, cornerGlyph(ctx, 'edit'), badgeCentre('edit')),
  motion: { recipes: [wiggle('badge')] },
});
