import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { openBook } from './book-open.ts';

/**
 * Text lines on both pages of the open book, mirrored about the spine: three per page at 24 (y 9.5, 12.5,
 * 15.5, x 5.5–9), two at 20 (y 10.25, 14.25), two short ones at 16 (y 10, 14.5), each a stroke of ink
 * (a pixel at 16) clear of the spine and the page edge.
 */
export function pageText(ctx: Ctx): Element[] {
  const { p, s, stroke } = ctx;
  const k = stroke / s(1);
  const ys = k > 2 ? [10, 14.5] : k > 1.6 ? [10.25, 14.25] : [9.5, 12.5, 15.5];
  const [a, b] = k > 2 ? [6.25, 8.5] : k > 1.6 ? [5.75, 8.75] : [5.5, 9];
  return ys.flatMap((y) => [line(p(a, y), p(b, y)), line(p(24 - b, y), p(24 - a, y))]);
}

/** Book-open-text: the open book with text lines on both pages. No solid. */
export default defineIcon({
  id: 'book-open-text',
  tier: 'rich',
  tags: ['reading', 'open book', 'text', 'article', 'read', 'pages'],
  category: 'files',
  parts: (ctx) => ({
    book: part(openBook(ctx), { origin: ctx.p(12, 12) }),
    text: part(pageText(ctx)),
  }),
});
