import { defineIcon, polyline, type Ctx, type Element } from '@castalia/dsl';
import { markedFile, strokeK } from './file-check.ts';

/**
 * The W (UI units): one stroke of four legs, 10 wide (x 7–17, two strokes clear of the page's sides at 24) and 6
 * tall (y 12.5–18.5, under the fold, a stroke and more above the floor); its middle peak stands lower (13.75), as
 * a printed W. At 16 the heavy legs would crowd, so the W squats (y 13–18.5) and its middle peak drops to 15.5:
 * the inner legs lean further than the outer ones, so no two legs run parallel a stroke apart; and it narrows to
 * x 8–16, or its outer tips merge with the page's sides.
 */
function wordMark(ctx: Ctx): Element {
  const { p } = ctx;
  const [t, b, mid, l, r] = strokeK(ctx) > 2 ? [13, 18.5, 15.5, 8, 16] : [12.5, 18.5, 13.75, 7, 17];
  const q = (r - l) / 4;
  return polyline([p(l, t), p(l + q, b), p(12, mid), p(r - q, b), p(r, t)]);
}

/**
 * File-word: a word-processor document. The sheet holding a W, the one file-* that carries a letter: a justified
 * paragraph alone read as file-text, so the W is what tells it apart. No solid.
 */
export default defineIcon({
  id: 'file-word',
  tier: 'standard',
  tags: ['document', 'docx', 'text', 'writing', 'word processor', 'paragraph'],
  category: 'files',
  parts: (ctx) => markedFile(ctx, [wordMark(ctx)], [12, 15.5]),
});
