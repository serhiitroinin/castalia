import { defineIcon, elementGeometry, geometry as G, path, type Element } from '@castalia/dsl';
import { bubble, bubbleMedia, bubbleSlot } from './message.ts';
import { bubbleQuotes } from './message-square-quote.ts';

/**
 * Quote-message: message's round-cornered bubble (reach 5) holding message-square-quote's pair of opening quote
 * marks; the square-cornered bubble is message-square-quote. The two tails ship as one path (bubble, two blobs
 * and the tails keep the lean budget of 4). No solid.
 */
export default defineIcon({
  id: 'quote-message',
  tier: 'lean',
  tags: ['chat quote', 'comment quote', 'quoted reply', 'citation', 'message', 'quote'],
  category: 'text-editing',
  parts: (ctx) => {
    const marks = bubbleQuotes(ctx, bubbleSlot(ctx));
    const blobs = marks.filter((el) => el.kind === 'dot');
    const tails: Element = path(G.subpathsToD(marks.filter((el) => el.kind !== 'dot').flatMap((el) => elementGeometry(el, ctx.grid))));
    return bubbleMedia(bubble(ctx), [...blobs, tails]);
  },
});
