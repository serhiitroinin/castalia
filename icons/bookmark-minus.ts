import { defineIcon, line, part } from '@castalia/dsl';
import { bookmarkBody, MARK_C, markArmFor } from './bookmark-check.ts';

/** Bookmark-minus: bookmark-plus with only the bar. Solid: filled, bar cut out. */
export default defineIcon({
  id: 'bookmark-minus',
  tier: 'standard',
  tags: ['remove', 'unsave', 'bookmark', 'subtract', 'favourite', 'delete'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const a = markArmFor(ctx);
    const [x, y] = MARK_C;
    return {
      bookmark: part([bookmarkBody(ctx, { fill: true })], { origin: p(12, 12) }),
      mark: part([line(p(x - a, y), p(x + a, y), { knock: true })]),
    };
  },
});
