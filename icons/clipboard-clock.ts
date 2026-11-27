import { defineIcon, part, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { BADGE_C, badgeGap, cornerGlyph } from './_badge.ts';
import { clearOf } from './camera.ts';
import { clipboardParts, strokeK } from './clipboard-check.ts';

/** Corner badge centre (UI units): the rulebook badge (`_badge.ts`), over the board's lower-right corner. */
export const CLOCK_C: Vec = BADGE_C;

/**
 * The clipboard with a corner badge: board and clip cut back wherever they come within `badgeGap` (the badge
 * gap, a stroke at 16) of the glyph's ink, via camera's `clearOf`. Outline only.
 */
export function badgedClipboard(ctx: Ctx, glyph: readonly Element[], origin: Vec = CLOCK_C) {
  const { board, clip } = clipboardParts(ctx) as ReturnType<typeof clipboardParts> & { clip: { elements: Element[] } };
  const gap = badgeGap(ctx);
  return {
    board: part(clearOf(ctx, board.elements as Element[], glyph, gap)),
    clip: part(clearOf(ctx, clip.elements as Element[], glyph, gap)),
    badge: part([...glyph], { origin: ctx.p(...origin) }),
  };
}

/**
 * Clipboard-clock: the clipboard with `_badge`'s corner clock (the rulebook badge, r 3) at its lower-right
 * corner, the board cut back around it with the badge gap. Pending, scheduled, time tracking. No solid.
 */
export default defineIcon({
  id: 'clipboard-clock',
  tier: 'standard',
  tags: ['pending', 'scheduled', 'timesheet', 'deadline', 'history', 'time'],
  category: 'files',
  parts: (ctx) => badgedClipboard(ctx, cornerGlyph(ctx, 'clock')),
});
