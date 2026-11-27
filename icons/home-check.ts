import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { drawOn } from './_motion.ts';
import { badgedHome } from './home.ts';

/**
 * Home-check: home's house (door dropped) with `_badge`'s corner check (the rulebook badge, bottom right), cut
 * back around it with the badge gap. No solid. Motion: the check draws on.
 */
export default defineIcon({
  id: 'home-check',
  tier: 'standard',
  tags: ['house', 'home', 'verified', 'done', 'approved', 'confirmed'],
  category: 'navigation',
  parts: (ctx) => badgedHome(ctx, cornerGlyph(ctx, 'check'), badgeCentre('check')),
  motion: { recipes: [drawOn(['badge'])] },
});
