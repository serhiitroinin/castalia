import { defineIcon } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { badgeCheck } from './file-check.ts';
import { badgedHome, HOME_BADGE_C } from './home.ts';

/**
 * Home-check: home's house (door dropped) with file-check's badge check (check.ts's mark, 6 wide) over the
 * lower-right corner, the house cut back around it with the badge gap. No solid. Motion: the check draws on.
 */
export default defineIcon({
  id: 'home-check',
  tier: 'standard',
  tags: ['house', 'home', 'verified', 'done', 'approved', 'confirmed'],
  category: 'navigation',
  parts: (ctx) => badgedHome(ctx, [badgeCheck(ctx, HOME_BADGE_C)]),
  motion: { recipes: [drawOn(['badge'])] },
});
