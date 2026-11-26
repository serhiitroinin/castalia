import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { BOOK, bookOutline, centredOn, coverCentre, hasSpine, pageY, spineX } from './book.ts';
import { markArm } from './circle-plus.ts';

/**
 * Arm of a cover mark: circle-plus's 4, shrunk until the mark keeps a stroke of ink gap to the spine
 * (or left edge), the right edge, the top and the cover's lower edge (as bookmark-check's markArmFor).
 */
export function coverMarkArm(ctx: Ctx): number {
  const k = ctx.stroke / ctx.s(1);
  const left = hasSpine(ctx) ? spineX(ctx) : BOOK.l;
  return Math.min(markArm, (BOOK.r - left) / 2 - 2 * k, (pageY(ctx) - BOOK.t) / 2 - 2 * k);
}

/** circle-plus's mark at `coverMarkArm`, centred on the cover panel. */
export function coverPlus(ctx: Ctx): Element[] {
  const { p } = centredOn(ctx, coverCentre(ctx));
  const a = coverMarkArm(ctx);
  return [line(p(12 - a, 12), p(12 + a, 12)), line(p(12, 12 - a), p(12, 12 + a))];
}

/** Book-plus: the `book` with circle-plus's mark centred on the cover. At 16 it centres on the whole cover. No solid. */
export default defineIcon({
  id: 'book-plus',
  tier: 'standard',
  tags: ['book', 'add', 'new book', 'create', 'reading', 'library'],
  category: 'files',
  parts: (ctx) => ({
    book: part(bookOutline(ctx), { origin: ctx.p(12, 12) }),
    mark: part(coverPlus(ctx)),
  }),
});
