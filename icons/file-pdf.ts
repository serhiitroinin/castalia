import { defineIcon, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { FILE, fileSheet, strokeK } from './file-check.ts';

/**
 * A ribbon hanging from the page's top edge, left of the fold (UI units): at 24, 4 wide (x 7–11, a stroke
 * clear of the page's side and the fold), down to 11.5 with a notch 2 deep, soft tails (reach 1.2, the
 * notch 1.5), bookmark's ribbon made small. Below 24 two sides and their gaps no longer fit between the
 * page's side and the fold, so the ribbon becomes a single strip (x 9, down to 10.5). It joins the top
 * edge, so page and ribbon read as one bound document.
 */
const RIB = { l: 7, r: 11, b: 11.5, notch: 2 } as const;

function ribbon(ctx: Ctx): Element {
  const { p, s } = ctx;
  const { l, r, b, notch } = RIB;
  if (strokeK(ctx) > 1.6) return line(p((l + r) / 2, FILE.t), p((l + r) / 2, 10.5));
  return polyline([p(l, FILE.t), [...p(l, b), s(1.2)], [...p((l + r) / 2, b - notch), s(1.5)], [...p(r, b), s(1.2)], p(r, FILE.t)]);
}

/**
 * Text lines under the ribbon (UI units), at file.ts's x 8: two at 24 (15 and 18.5, the lower one shorter),
 * one below (16), each a stroke clear of the ribbon and the floor.
 */
function lines(ctx: Ctx): Element[] {
  const { p } = ctx;
  if (strokeK(ctx) > 1.6) return [line(p(8, 16), p(16, 16))];
  return [line(p(8, 15), p(16, 15)), line(p(8, 18.5), p(13, 18.5))];
}

/**
 * File-pdf: a bound, finished document. The sheet with a ribbon marker hanging from its top edge and text
 * lines below, with no letters (labels are not drawn). A PDF has no shape of its own, so this leans on the
 * printed-document reading and stays generic. No solid.
 */
export default defineIcon({
  id: 'file-pdf',
  tier: 'standard',
  tags: ['document', 'pdf', 'acrobat', 'reader', 'portable', 'print'],
  category: 'files',
  parts: (ctx) => ({
    page: part(fileSheet(ctx, { fill: false }), { origin: ctx.p(12, 12) }),
    ribbon: part([ribbon(ctx)], { origin: ctx.p((RIB.l + RIB.r) / 2, FILE.t) }),
    text: part(lines(ctx)),
  }),
});
