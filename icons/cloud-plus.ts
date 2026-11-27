import { defineIcon } from '@castalia/dsl';
import { badgedCloud } from './cloud.ts';
import { mailBadgeGlyph } from './mail-open.ts';

/**
 * Cloud-plus: the cloud with the mail badge's plus (heart-plus's, arms 2.75) over its lower-right lobe, the
 * outline cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'cloud-plus',
  tier: 'standard',
  tags: ['cloud', 'add', 'create', 'storage', 'online', 'new'],
  category: 'weather',
  parts: (ctx) => badgedCloud(ctx, mailBadgeGlyph(ctx, 'plus')),
});
