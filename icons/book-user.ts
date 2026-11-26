import { circle, defineIcon, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { badgedBook } from './book.ts';

/**
 * user's person as a badge (UI units), bottom right, centred on x 18: head r 2 and open shoulders
 * 7 wide, a stroke of ink between them. The gap grows with the stroke.
 */
export function person(ctx: Ctx, cx = 18): Element[] {
  const { p, s, stroke } = ctx;
  const k = stroke / s(1);
  // r 2.1 at 20: a 3.5px head, so both snapped extremes land on the grid and it stays round.
  const hr = k > 1.6 && k < 2 ? 2.1 : 2;
  const crown = 21.25 - 2.75; // shoulders' top
  const hc = crown - 2 * k - hr;
  const w = 3.5;
  const d = `M${cx - w} 21.25C${cx - w} 19.6 ${cx - 1.9} ${crown} ${cx} ${crown}S${cx + w} 19.6 ${cx + w} 21.25`;
  return [circle(p(cx, hc), s(hr)), path(transformPath(d, { scale: s(1) }))];
}

/** Book-user: the `book` with user's person as a badge bottom right, the book cut back around it. No solid. */
export default defineIcon({
  id: 'book-user',
  tier: 'standard',
  tags: ['book', 'author', 'profile', 'contacts', 'person', 'biography'],
  category: 'files',
  parts: (ctx) => badgedBook(ctx, person(ctx)),
});
