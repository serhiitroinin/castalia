import { circle, defineIcon, line, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { badgedBook, is16 } from './book.ts';

/**
 * Magnifier badge (UI units), copied from image-search (which exports none): search's lens scaled down, ring
 * r 2.75 at (17.25, 17.25) (2.5 at 16, so its hole stays open), handle at 45° from just off the rim to 21.25.
 */
export function magnifier(ctx: Ctx, c: Vec = [17.25, 17.25], tip = 21.25): Element[] {
  const { p, s } = ctx;
  const r = is16(ctx) ? 2.5 : 2.75;
  const rim = c[0] + r * Math.SQRT1_2;
  return [circle(p(...c), s(r)), line(p(rim + 0.2, c[1] - c[0] + rim + 0.2), p(tip, c[1] - c[0] + tip))];
}

/** Book-search: the `book` with search's magnifier as a badge bottom right, the book cut back around it. No solid. */
export default defineIcon({
  id: 'book-search',
  tier: 'standard',
  tags: ['book', 'find', 'lookup', 'magnifier', 'browse', 'library'],
  category: 'files',
  parts: (ctx) => badgedBook(ctx, magnifier(ctx)),
});
