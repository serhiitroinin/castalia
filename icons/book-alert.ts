import { defineIcon, part } from '@castalia/dsl';
import { bookOutline, centredOn, coverCentre, is16 } from './book.ts';
import { exclamation } from './circle-alert.ts';

/**
 * Book-alert: the `book` with circle-alert's exclamation centred on the cover panel. At 16 the stem is
 * cut to 3.5 and the dot pulled up (3), so the mark keeps a pixel clear of the top and the page block.
 * No solid.
 */
export default defineIcon({
  id: 'book-alert',
  tier: 'standard',
  tags: ['book', 'warning', 'error', 'exclamation', 'attention', 'reading'],
  category: 'files',
  parts: (ctx) => ({
    book: part(bookOutline(ctx), { origin: ctx.p(12, 12) }),
    mark: part(is16(ctx) ? exclamation(centredOn(ctx, coverCentre(ctx)), 3.5, 3) : exclamation(centredOn(ctx, coverCentre(ctx)))),
  }),
});
