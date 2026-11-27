import { defineIcon, part, type Ctx, type Element } from '@castalia/dsl';
import { pulse } from './_motion.ts';
import { ringDots } from './circle-dots.ts';
import { bubble, bubbleMedia, bubbleSlot, toSlot, type BubbleSlot } from './message.ts';

/** circle-dots's three discs (r 1.5 / pitch 4.75 at 24, 1.4 / 4.5 at 16) across the slot centre: the typing ellipsis. */
export function bubbleDots(ctx: Ctx, slot: BubbleSlot): Element[] {
  return toSlot(ctx, slot, ringDots(ctx));
}

/**
 * Message-dots (typing): message's bubble holding circle-dots's row. No solid. Motion: the dots fade in turn
 * on loop, as on dots.
 */
export default defineIcon({
  id: 'message-dots',
  tier: 'standard',
  tags: ['chat', 'typing', 'more', 'ellipsis', 'comment', 'writing'],
  category: 'communication',
  parts: (ctx) => {
    const [a, b, c] = bubbleDots(ctx, bubbleSlot(ctx));
    return { bubble: bubbleMedia(bubble(ctx), []).bubble, start: part([a!]), middle: part([b!]), end: part([c!]) };
  },
  motion: { recipes: [pulse(['start', 'middle', 'end'], 'opacity', 'typing')] },
});
