import { defineIcon, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { BOOK, bookOutline, coverCentre } from './book.ts';

/**
 * The ribbon tab hanging from the cover's top edge, centred on the cover panel: 3.75 wide (4.5 at 16, so
 * its sides keep a stroke of ink between them), down to y 9.75 with a soft swallowtail notch 1.5 deep.
 */
export function bookRibbon(ctx: Ctx): Element {
  const { p, s, stroke } = ctx;
  const k = stroke / s(1);
  const w = Math.max(3.75, 2 * k);
  const [cx] = coverCentre(ctx);
  const bottom = 9.75;
  return polyline([
    p(cx - w / 2, BOOK.t),
    [...p(cx - w / 2, bottom), s(1.2)],
    [...p(cx, bottom - 1.5), s(1.2)],
    [...p(cx + w / 2, bottom), s(1.2)],
    p(cx + w / 2, BOOK.t),
  ]);
}

/** Book-bookmark: the `book` with a ribbon bookmark hanging from its top edge. No solid. */
export default defineIcon({
  id: 'book-bookmark',
  tier: 'standard',
  tags: ['book', 'bookmark', 'saved', 'reading', 'ribbon', 'library'],
  category: 'files',
  parts: (ctx) => ({
    book: part(bookOutline(ctx), { origin: ctx.p(12, 12) }),
    ribbon: part([bookRibbon(ctx)]),
  }),
});
