import { defineIcon, part, path, roundedRect, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { badgedBook, is16 } from './book.ts';

/**
 * Padlock at the badge (UI units), bottom right: body 6 × 4.25 (x 15–21, y 17–21.25, reach 1.5) under a
 * shackle 4 wide (legs at 16 and 20, arc r 2). 16: body 6.5 × 5 and the shackle 4.75 wide, so the
 * shackle legs and body edges keep a stroke of ink between them.
 */
export function padlock(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const big = is16(ctx);
  const [l, r, t, b] = big ? [14.75, 21.25, 16.25, 21.25] : [15, 21, 17, 21.25];
  const half = big ? 2.375 : 2;
  const cx = (l + r) / 2;
  const legTop = t - 1.5;
  return [
    roundedRect(...p(l, t), s(r - l), s(b - t), s(1.5)),
    path(
      transformPath(`M${cx - half} ${t}V${legTop}a${half} ${half} 0 0 1 ${2 * half} 0V${t}`, { scale: s(1) }),
    ),
  ];
}

/** Book-lock: the `book` with a padlock badge bottom right, the book cut back around it. No solid. */
export default defineIcon({
  id: 'book-lock',
  tier: 'standard',
  tags: ['book', 'locked', 'private', 'secure', 'protected', 'restricted'],
  category: 'files',
  parts: (ctx) => badgedBook(ctx, padlock(ctx)),
});
