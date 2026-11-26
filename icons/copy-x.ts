import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { badgedCopy, COPY_BADGE_C } from './copy-check.ts';

/**
 * The x for the corner badge: copy-check's check is 6 wide, so the x's half-run is 2.5 (a 5 square, its
 * diagonals' ink as wide as the check), centred on the badge.
 */
export function badgeX({ p }: Ctx, c = COPY_BADGE_C, d = 2.5): Element[] {
  const [x, y] = c;
  return [line(p(x - d, y - d), p(x + d, y + d)), line(p(x + d, y - d), p(x - d, y + d))];
}

/**
 * Copy-x: copy.ts's two sheets, text lines kept, with an x as a corner badge at the front sheet's
 * lower-right corner (copy-check's badge), the sheet cut back around it. No solid.
 */
export default defineIcon({
  id: 'copy-x',
  tier: 'standard',
  tags: ['duplicate', 'clone', 'remove', 'cancel', 'clear', 'delete'],
  category: 'files',
  parts: (ctx) => badgedCopy(ctx, badgeX(ctx)),
});
