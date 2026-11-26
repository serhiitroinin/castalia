import { circle, defineIcon, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { clipboardParts, strokeK } from './clipboard-check.ts';

/** Corner badge centre (UI units): bottom right, over the board's lower-right corner. */
export const CLOCK_C: Vec = [17.75, 17.75];

/**
 * A small clock: a ring (r 4.25, 4.5 at 16 so the hands keep a counter) with rotate-ccw-clock's bent hands,
 * 12 o'clock and 3 o'clock, as one stroke with a soft elbow (reach 1.2). Hands 1.75 / 1.5 long at 24 / 20,
 * 1.25 / 1 at 16.
 */
export function badgeClock({ p, s, stroke }: Ctx, c: Vec = CLOCK_C): Element[] {
  const k = stroke / s(1);
  const r = k > 2 ? 4.25 : 4;
  const [up, out] = k > 2 ? [1.25, 1.25] : [1.75, 1.5];
  const [x, y] = c;
  return [circle(p(x, y), s(r)), polyline([p(x, y - up), [...p(x, y), s(1.2)], p(x + out, y)])];
}

/**
 * The clipboard with a corner badge (bell-plus's convention): board and clip cut back wherever they come
 * within the badge gap (1.5) of the glyph's ink, via camera's `clearOf`. Outline only.
 */
export function badgedClipboard(ctx: Ctx, glyph: readonly Element[], origin: Vec = CLOCK_C) {
  const { board, clip } = clipboardParts(ctx) as ReturnType<typeof clipboardParts> & { clip: { elements: Element[] } };
  return {
    board: part(clearOf(ctx, board.elements as Element[], glyph)),
    clip: part(clearOf(ctx, clip.elements as Element[], glyph)),
    badge: part([...glyph], { origin: ctx.p(...origin) }),
  };
}

/**
 * Clipboard-clock: the clipboard with a small clock at its lower-right corner, the board cut back around
 * it with the badge gap. Pending, scheduled, time tracking. No solid.
 */
export default defineIcon({
  id: 'clipboard-clock',
  tier: 'standard',
  tags: ['pending', 'scheduled', 'timesheet', 'deadline', 'history', 'time'],
  category: 'files',
  parts: (ctx) => badgedClipboard(ctx, badgeClock(ctx)),
});
