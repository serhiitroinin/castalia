import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { bubble, bubbleMedia, bubbleSlot, toSlot, type BubbleSlot } from './message.ts';

/** Text lines: long ones 10 wide, the last 6, left-aligned; pitch two strokes + air (3.5 at 24). */
const LONG = 10;
const SHORT = 6;

/**
 * Text lines on the slot centre: three at 20 and 24 (long, long, short), two at 16 (long, short) where three
 * won't fit with a stroke of air between them. Each line is clipped to the slot's width at its height.
 */
export function bubbleLines(ctx: Ctx, slot: BubbleSlot): Element[] {
  const { p } = ctx;
  const k = ctx.stroke / ctx.s(1);
  const three = k <= 2;
  const pitch = three ? Math.max(3.5, 2 * k) : Math.max(4.5, 2 * k);
  const rows = three ? [-pitch, 0, pitch] : [-pitch / 2, pitch / 2];
  const lens = three ? [LONG, LONG, SHORT] : [LONG, SHORT];
  return toSlot(
    ctx,
    slot,
    rows.map((dy, i) => {
      const half = slot.round ? Math.sqrt(Math.max(0, slot.r ** 2 - dy ** 2)) : slot.hx;
      const x0 = 12 - Math.min(LONG / 2, half);
      const x1 = Math.min(x0 + lens[i]!, 12 + half);
      return line(p(x0, 12 + dy), p(x1, 12 + dy));
    }),
  );
}

/** Message-text: message's bubble holding lines of text. Solid: filled bubble, lines cut out. */
export default defineIcon({
  id: 'message-text',
  tier: 'standard',
  tags: ['chat', 'comment', 'text', 'lines', 'sms', 'conversation'],
  category: 'communication',
  solid: true,
  parts: (ctx) => bubbleMedia(bubble(ctx), bubbleLines(ctx, bubbleSlot(ctx))),
});
