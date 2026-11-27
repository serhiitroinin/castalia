import { defineIcon, part } from '@castalia/dsl';
import { bubble } from './message.ts';

/** Body corner reach of the square bubble: 2, a tight squircle beside message's 5. */
export const SQUARE_REACH = 2;

/**
 * Message-square: message's bubble (same body, same tail) with tighter corners (reach 2), so it reads as a
 * squared-off box at 16. Marks use message's `bubbleSlot`. Solid: filled.
 */
export default defineIcon({
  id: 'message-square',
  tier: 'standard',
  tags: ['chat', 'comment', 'speech bubble', 'conversation', 'square', 'reply'],
  category: 'communication',
  solid: true,
  parts: (ctx) => ({ bubble: part([bubble(ctx, SQUARE_REACH)], { origin: ctx.p(12, 12) }) }),
});
