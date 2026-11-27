import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { drawOn } from './_motion.ts';
import { badgedCloud } from './cloud.ts';

/**
 * Cloud-check: cloud's outline with `_badge`'s corner check (the rulebook badge, bottom right), cut back
 * around it with the badge gap. Solid: the filled cloud notched along the same line, the check drawn in the
 * notch. Motion: the check draws on.
 */
export default defineIcon({
  id: 'cloud-check',
  tier: 'standard',
  tags: ['cloud', 'synced', 'saved', 'backup', 'done', 'uploaded'],
  category: 'weather',
  solid: true,
  parts: (ctx) => badgedCloud(ctx, cornerGlyph(ctx, 'check'), badgeCentre('check')),
  motion: { recipes: [drawOn(['badge'])] },
});
