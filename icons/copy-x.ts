import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { cornerGlyph } from './_badge.ts';
import { badgedCopy, COPY_BADGE_C } from './copy-check.ts';

/** An x of half-run `d` centred on `c` (copy-x's old badge x; copy-x now draws `_badge`'s). Kept for importers. */
export function badgeX({ p }: Ctx, c = COPY_BADGE_C, d = 2.5): Element[] {
  const [x, y] = c;
  return [line(p(x - d, y - d), p(x + d, y + d)), line(p(x + d, y - d), p(x - d, y + d))];
}

/**
 * Copy-x: copy.ts's two sheets, text lines kept, with `_badge`'s corner x (the rulebook badge, as user-x) at the
 * front sheet's lower-right corner, the sheet cut back around it. No solid: at 16 the notch around the x leaves
 * the small front sheet a sliver a stroke from its own edge.
 */
export default defineIcon({
  id: 'copy-x',
  tier: 'standard',
  tags: ['duplicate', 'clone', 'remove', 'cancel', 'clear', 'delete'],
  category: 'files',
  parts: (ctx) => badgedCopy(ctx, cornerGlyph(ctx, 'x')),
});
