import { circle, defineIcon, line, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { cornerGlyph } from './_badge.ts';
import { badgedBook, is16 } from './book.ts';

/**
 * A magnifier at any place (UI units): search's lens scaled down, ring r 2.75 at `c` (2.5 at 16, so its hole
 * stays open), handle at 45° from just off the rim to `tip`. For marks that are not corner badges (list-search,
 * sql, seo …); a corner badge uses `_badge`'s 'search' glyph.
 */
export function magnifier(ctx: Ctx, c: Vec = [17.25, 17.25], tip = 21.25): Element[] {
  const { p, s } = ctx;
  const r = is16(ctx) ? 2.5 : 2.75;
  const rim = c[0] + r * Math.SQRT1_2;
  return [circle(p(...c), s(r)), line(p(rim + 0.2, c[1] - c[0] + rim + 0.2), p(tip, c[1] - c[0] + tip))];
}

/** Book-search: the `book` with `_badge`'s corner magnifier (the rulebook badge, bottom right), the book cut back around it. No solid. */
export default defineIcon({
  id: 'book-search',
  tier: 'standard',
  tags: ['book', 'find', 'lookup', 'magnifier', 'browse', 'library'],
  category: 'files',
  parts: (ctx) => badgedBook(ctx, cornerGlyph(ctx, 'search')),
});
