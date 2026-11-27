import { defineIcon, dot, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { bubble, bubbleMedia, bubbleSlot, type BubbleSlot } from './message.ts';
import { SQUARE_REACH } from './message-square.ts';

/**
 * One opening quote mark (UI units), its blob centred on (`x`, `y`): a round blob (r `blob`, heavier than the
 * stroke) with a tail that leaves its left side and curls up and over to the right, as a printed “. `g`
 * scales the tail (3.75 tall at 1).
 */
function quoteMark({ p, s, stroke }: Ctx, x: number, y: number, blob: number, g: number): Element[] {
  const l = x - blob + stroke / s(1) / 2; // the tail's outer edge runs flush with the blob's
  const d = `M${l} ${y}C${l} ${y - 2.25 * g} ${x - 0.5 * g} ${y - 3.5 * g} ${x + 1.25 * g} ${y - 3.75 * g}`;
  return [dot(p(x, y), s(blob)), path(transformPath(d, { scale: s(1) }))];
}

/**
 * A pair of opening quote marks on the slot centre. Per size (24 / 20 / 16): blob r 1.75 / 1.6 / 1.6, tail
 * scale 1.25 / 1.1 / 1, pitch 6 / 5.5 / 5.5. The pair's ink box is centred on the slot, a quarter left since
 * the tails reach right.
 */
export function bubbleQuotes(ctx: Ctx, slot: BubbleSlot): Element[] {
  const k = ctx.stroke / ctx.s(1);
  const [blob, g, pitch] = k > 2 ? [1.6, 1, 5.5] : k > 1.6 ? [1.6, 1.1, 5.5] : [1.75, 1.25, 6];
  const top = 3.75 * g + k / 2;
  const y = slot.c[1] + (top - blob) / 2;
  const x = slot.c[0] - pitch / 2 - 0.25;
  return [...quoteMark(ctx, x, y, blob, g), ...quoteMark(ctx, x + pitch, y, blob, g)];
}

/** Message-square-quote: message-square's bubble holding a pair of opening quote marks. No solid. */
export default defineIcon({
  id: 'message-square-quote',
  tier: 'standard',
  tags: ['chat', 'comment', 'quote', 'quotation', 'blockquote', 'reply'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(bubble(ctx, SQUARE_REACH), bubbleQuotes(ctx, bubbleSlot(ctx))),
});
