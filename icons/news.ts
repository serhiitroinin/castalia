import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { strokeK } from './file-check.ts';

/** The page (centrelines): portrait 16 × 18.5 (x 4–20, y 2.75–21.25), the container reach 4.5. */
const PAGE = { l: 4, r: 20, t: 2.75, b: 21.25 } as const;

/**
 * The article (UI units): a headline block across the top of the page (reach 1.2) and lines of copy
 * under it, the last short. Everything keeps a stroke of ink clear of the page and of each other: at 16
 * the block is inset further and only one line fits under it.
 */
function article(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const block = (l: number, t: number, r: number, b: number) => roundedRect(...p(l, t), s(r - l), s(b - t), s(1.2));
  if (k > 2) return [block(8.5, 7.25, 15.5, 11.25), line(p(8.5, 16.25), p(15.5, 16.25))];
  if (k > 1.6) return [block(7.75, 6.5, 16.25, 10), line(p(7.75, 13.75), p(16.25, 13.75)), line(p(7.75, 17.5), p(12.5, 17.5))];
  return [block(7.25, 6, 16.75, 10.25), line(p(7.25, 13.5), p(16.75, 13.5)), line(p(7.25, 17), p(12.5, 17))];
}

/**
 * News: a single flat page with a headline block across its top and lines of copy under it, an article
 * in a feed. Unlike newspaper (a folded broadsheet with a masthead and columns), it is one plain page.
 * No solid.
 */
export default defineIcon({
  id: 'news',
  tier: 'standard',
  tags: ['article', 'headline', 'feed', 'blog', 'story', 'press'],
  category: 'files',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      page: part([roundedRect(...p(PAGE.l, PAGE.t), s(PAGE.r - PAGE.l), s(PAGE.b - PAGE.t), s(4.5))]),
      article: part(article(ctx)),
    };
  },
});
