import { defineIcon, line, part } from '@castalia/dsl';
import { bookOutline, centredOn, coverCentre, is16 } from './book.ts';
import { coverMarkArm } from './book-plus.ts';

/**
 * Book-x: the `book` with book-plus's cover mark turned 45°, as bookmark-x turns bookmark-plus: diagonal
 * runs of 0.85 × the arm, the full arm at 16 (so the cross doesn't shrink to a dot). No solid.
 */
export default defineIcon({
  id: 'book-x',
  tier: 'standard',
  tags: ['book', 'remove', 'cancel', 'unavailable', 'reading', 'library'],
  category: 'files',
  parts: (ctx) => {
    const d = (is16(ctx) ? 1 : 0.85) * coverMarkArm(ctx);
    const { p } = centredOn(ctx, coverCentre(ctx));
    return {
      book: part(bookOutline(ctx), { origin: ctx.p(12, 12) }),
      mark: part([line(p(12 - d, 12 - d), p(12 + d, 12 + d)), line(p(12 + d, 12 - d), p(12 - d, 12 + d))], {
        origin: p(12, 12),
      }),
    };
  },
});
