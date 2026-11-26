import { defineIcon, line, part } from '@castalia/dsl';
import { bookmarkBody, MARK_C, markArmFor } from './bookmark-check.ts';

/**
 * Bookmark-x: bookmark-plus's plus turned 45°, as `x` turns `plus`. Diagonal runs are arm / √2 like x's,
 * then widened to 0.85 of the arm so the cross holds its own beside the plus; at 16 to the full arm. Solid: filled, x cut out.
 */
export default defineIcon({
  id: 'bookmark-x',
  tier: 'standard',
  tags: ['remove', 'unsave', 'cancel', 'bookmark', 'clear', 'delete'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    // 16: the cross fills the plus's whole box (the gap still holds), or it shrinks to a dot.
    const d = (stroke / s(1) > 2 ? 1 : 0.85) * markArmFor(ctx);
    const [x, y] = MARK_C;
    return {
      bookmark: part([bookmarkBody(ctx, { fill: true })], { origin: p(12, 12) }),
      mark: part(
        [
          line(p(x - d, y - d), p(x + d, y + d), { knock: true }),
          line(p(x + d, y - d), p(x - d, y + d), { knock: true }),
        ],
        { origin: p(x, y) },
      ),
    };
  },
});
