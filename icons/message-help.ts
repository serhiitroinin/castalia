import { defineIcon, type Ctx, type Element } from '@castalia/dsl';
import { questionMark, type QuestionSize } from './help.ts';
import { bubble, bubbleMedia, bubbleSlot, type BubbleSlot } from './message.ts';

/**
 * help's question mark sized to the bubble's slot (circle-help's shape with a smaller bowl): 9 tall at 24,
 * 8 at 20; at 16 mail-help's badge mark (7.25), which runs a little past the slot so the dot keeps its air.
 */
const slotQuestion = (ctx: Ctx): QuestionSize => {
  const k = ctx.stroke / ctx.s(1);
  if (k > 2) return { bowl: 1.75, hook: 0.75, stem: 0, gap: 3 };
  if (k > 1.6) return { bowl: 2.1, hook: 0.75, stem: 0, gap: 3 };
  return { bowl: 2.5, hook: 1, stem: 0, gap: 3 };
};

/** The question mark moved from (12, 12) onto the slot centre. */
export function bubbleQuestion(ctx: Ctx, slot: BubbleSlot): Element[] {
  const [cx, cy] = slot.c;
  const at = { ...ctx, p: (x: number, y: number) => ctx.p(x - 12 + cx, y - 12 + cy) } as Ctx;
  return questionMark(at, slotQuestion(ctx));
}

/** Message-help: message's bubble holding help's question mark. No solid. */
export default defineIcon({
  id: 'message-help',
  tier: 'standard',
  tags: ['chat', 'question', 'support', 'faq', 'ask', 'unknown'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(bubble(ctx), bubbleQuestion(ctx, bubbleSlot(ctx))),
});
