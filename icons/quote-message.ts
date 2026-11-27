import { defineIcon, elementGeometry, geometry as G, path, type Element } from '@castalia/dsl';
import { bubbleMedia } from './message.ts';
import { roundBubble, roundBubbleSlot } from './message-circle.ts';
import { bubbleQuotes } from './message-square-quote.ts';

/**
 * Quote-message: message-circle's round bubble holding message-square-quote's pair of opening quote marks, so
 * the pair splits round (this) and square (message-square-quote). The two tails ship as one path (bubble, two blobs
 * and the tails keep the lean budget of 4). No solid.
 */
export default defineIcon({
  id: 'quote-message',
  tier: 'lean',
  tags: ['chat quote', 'comment quote', 'quoted reply', 'citation', 'message', 'quote'],
  category: 'text-editing',
  parts: (ctx) => {
    const marks = bubbleQuotes(ctx, roundBubbleSlot(ctx));
    const blobs = marks.filter((el) => el.kind === 'dot');
    const tails: Element = path(G.subpathsToD(marks.filter((el) => el.kind !== 'dot').flatMap((el) => elementGeometry(el, ctx.grid))));
    return bubbleMedia(roundBubble(ctx), [...blobs, tails]);
  },
});
