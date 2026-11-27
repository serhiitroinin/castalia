import { defineIcon, type Ctx, type Element } from '@castalia/dsl';
import { questionMark, type QuestionSize } from './help.ts';
import { bubbleMedia, type BubbleSlot } from './message.ts';
import { roundBubble, roundBubbleSlot } from './message-circle.ts';

/**
 * circle-help's question mark cut to the round slot (half-height 5.5 / 4.9 / 4 at 24 / 20 / 16): bowl 3 at 24,
 * stepping down so the whole mark stays inside the slot.
 */
const roundQuestion = (k: number): QuestionSize =>
  k > 2
    ? { bowl: 2, hook: 0.75, stem: 0.25, gap: 2.75 }
    : k > 1.6
      ? { bowl: 2.5, hook: 1, stem: 0.5, gap: 2.75 }
      : { bowl: 3, hook: 1.25, stem: 0.5, gap: 3 };

/** The question mark moved from (12, 12) onto the slot centre, as mail-help moves its own. */
export function roundHelp(ctx: Ctx, slot: BubbleSlot): Element[] {
  const [cx, cy] = slot.c;
  const at = { ...ctx, p: (x: number, y: number) => ctx.p(x - 12 + cx, y - 12 + cy) } as Ctx;
  return questionMark(at, roundQuestion(ctx.stroke / ctx.s(1)));
}

/** Message-circle-help: message-circle's round bubble holding circle-help's question mark. No solid. */
export default defineIcon({
  id: 'message-circle-help',
  tier: 'standard',
  tags: ['chat', 'comment', 'question', 'support', 'faq', 'ask'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(roundBubble(ctx), roundHelp(ctx, roundBubbleSlot(ctx))),
});
