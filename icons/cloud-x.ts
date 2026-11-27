import { defineIcon } from '@castalia/dsl';
import { badgedCloud } from './cloud.ts';
import { mailBadgeGlyph } from './mail-open.ts';

/**
 * Cloud-x: the cloud with the mail badge's x (heart-plus's plus turned 45°) over its lower-right lobe, the outline
 * cut back around it with the badge gap. Solid: the filled cloud notched along the same line, the x drawn in it.
 */
export default defineIcon({
  id: 'cloud-x',
  tier: 'standard',
  tags: ['cloud', 'sync error', 'failed', 'offline', 'cancel', 'error'],
  category: 'weather',
  solid: true,
  parts: (ctx) => badgedCloud(ctx, mailBadgeGlyph(ctx, 'x')),
});
