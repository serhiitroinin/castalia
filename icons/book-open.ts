import { defineIcon, line, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * Open book (UI units), front view: two pages 9.25 wide from a centre spine at x 12. Each page's top
 * edge sags from the spine (y 7) out to its outer corner (y 4.75), the bottom edge dips to the spine
 * (y 20.75); outer corners are squircles reaching about 2. Ink spans the 20-wide landscape guide.
 */
export const OPEN_BOOK =
  'M12 7C10.25 5.6 7.9 4.75 5 4.75C3.2 4.75 2.75 5.2 2.75 7V17C2.75 18.6 3.2 19 5 19C7.6 19 10.3 19.6 12 20.75C13.7 19.6 16.4 19 19 19C20.8 19 21.25 18.6 21.25 17V7C21.25 5.2 20.8 4.75 19 4.75C16.1 4.75 13.75 5.6 12 7Z';
export const SPINE = { x: 12, t: 7, b: 20.75 } as const;

/** The open book: both pages as one closed outline (`fill` in solid) and the spine (cut out in solid, a stroke short of each end). */
export function openBook(ctx: Ctx): Element[] {
  const { p, s, stroke, solid } = ctx;
  const inset = solid ? stroke / s(1) : 0;
  return [
    path(transformPath(OPEN_BOOK, { scale: s(1) }), { fill: true }),
    line(p(SPINE.x, SPINE.t + inset), p(SPINE.x, SPINE.b - inset), { knock: solid }),
  ];
}

/** Book-open: an open book, two pages from a centre spine. Solid: filled pages, the spine cut out. */
export default defineIcon({
  id: 'book-open',
  tier: 'standard',
  tags: ['reading', 'open book', 'reader', 'library', 'study', 'pages'],
  category: 'files',
  solid: true,
  parts: (ctx) => ({ book: part(openBook(ctx), { origin: ctx.p(12, 12) }) }),
});
