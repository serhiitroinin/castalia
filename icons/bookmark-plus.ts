import { defineIcon, line, part } from '@castalia/dsl';
import { bookmarkBody, MARK_C, markArmFor } from './bookmark-check.ts';

/**
 * Bookmark-plus: the `bookmark` ribbon with `circle-plus`'s plus inside, centred in the upper part; the
 * arm shrinks from 4 to keep a stroke of gap to the sides (3.4 at 20, 2.5 at 16). Solid: filled, plus
 * cut out.
 */
export default defineIcon({
  id: 'bookmark-plus',
  tier: 'standard',
  tags: ['add', 'save', 'new', 'bookmark', 'favourite', 'later'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const a = markArmFor(ctx);
    const [x, y] = MARK_C;
    return {
      bookmark: part([bookmarkBody(ctx, { fill: true })], { origin: p(12, 12) }),
      mark: part([
        line(p(x - a, y), p(x + a, y), { knock: true }),
        line(p(x, y - a), p(x, y + a), { knock: true }),
      ]),
    };
  },
});
