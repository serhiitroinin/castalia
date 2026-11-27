import { defineIcon } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { badgedCloud } from './cloud.ts';
import { mailBadgeGlyph } from './mail-open.ts';

/**
 * Cloud-check: the cloud with the mail badge's check (check.ts's mark at the plus's width) over its lower-right
 * lobe, the outline cut back around it with the badge gap. Solid: the filled cloud notched along the same line,
 * the check drawn in the notch. Motion: the check draws on.
 */
export default defineIcon({
  id: 'cloud-check',
  tier: 'standard',
  tags: ['cloud', 'synced', 'saved', 'backup', 'done', 'uploaded'],
  category: 'weather',
  solid: true,
  parts: (ctx) => badgedCloud(ctx, mailBadgeGlyph(ctx, 'check')),
  motion: { recipes: [drawOn(['badge'])] },
});
