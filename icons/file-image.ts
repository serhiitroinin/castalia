import { elementGeometry, defineIcon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { FILE, filePage, markedFile, strokeK } from './file-check.ts';
import { insideOf, sun, trim } from './image.ts';

/**
 * image's ridge refitted to the sheet (UI units): one soft mountain, peak right of centre (reach 3), the
 * long slope running down to the page's left side, the short one to its right side. Authored past the page
 * and clipped to its centreline, as image clips its ridge to the frame, so the page is the picture's frame
 * (as file-excel's page is the table's). The peak sits two strokes and a bit under the fold's floor, so it
 * drops a little at the smaller sizes.
 */
function ridge(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const top = FILE.foldY + 2 * strokeK(ctx) + 1.25;
  const inside = insideOf(elementGeometry(filePage(ctx), ctx.grid)[0]!);
  const raw = polyline([p(2, top + 8.5), [...p(14.5, top), s(3)], p(22, top + 6)]);
  return trim(ctx, raw, (q) => !inside(q));
}

/** image's sun (a ring at 20 and up, a disc at 16), left of the fold and above the slope, a stroke clear of both. */
function sunAt(ctx: Ctx): { el: Element; c: Vec } {
  const k = strokeK(ctx);
  const c: Vec = k > 2 ? [9, 10.25] : k > 1.6 ? [9, 9.75] : [9, 9];
  return { el: sun(ctx, c), c };
}

/**
 * File-image: a picture on the sheet. image's ridge and sun drawn straight onto the page, the page's own
 * outline standing in for image's frame: the ridge's ends land on the page's sides, the sun sits left of
 * the fold. No solid.
 */
export default defineIcon({
  id: 'file-image',
  tier: 'standard',
  tags: ['document', 'image', 'photo', 'picture', 'jpeg', 'png'],
  category: 'files',
  parts: (ctx) => {
    const { el, c } = sunAt(ctx);
    return markedFile(ctx, [...ridge(ctx), el], c);
  },
});
