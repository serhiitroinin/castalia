import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { FILE, fileSheet, strokeK } from './file-check.ts';

/** Zipper column x (UI units), left of the fold so its teeth can start at the top edge. */
const ZX = 10;
/** Tooth length (UI units) and the shortest bar pull worth drawing. */
const TOOTH = 1.5;
const MIN_BAR = 2.5;
/** Pull at full size: up to 4 wide, up to 4 tall (corners `r.detail`). */
const PULL = { w: 4, h: 4 } as const;

/**
 * The zipper: teeth down x = `ZX` from the page's top edge (which is cut back around the first), each a
 * stroke gap below the last, as many as leave room for a pull; then the pull, a small rounded tab, a
 * stroke clear of the floor and the page's left side (a bar where a tab's counter would close).
 */
function zipper({ p, s, r }: Ctx, k: number): Element[] {
  const floor = FILE.b - 2 * k;
  // A tab needs its counter a stroke wide; where the side room cannot give it one, the pull is a bar.
  const tabMin = 2 * k + 0.25;
  const w = Math.min(PULL.w, 2 * (ZX - FILE.l - 2 * k));
  const tab = w >= tabMin;
  const minPull = tab ? tabMin : MIN_BAR;
  const teeth: Element[] = [];
  let y = FILE.t;
  while (y + TOOTH + 2 * k + minPull <= floor) {
    teeth.push(line(p(ZX, y), p(ZX, y + TOOTH)));
    y += TOOTH + 2 * k;
  }
  const h = Math.min(PULL.h, floor - y);
  if (!tab) return [...teeth, line(p(ZX, y), p(ZX, y + h))];
  return [...teeth, roundedRect(...p(ZX - w / 2, y), s(w), s(h), r.detail)];
}

/**
 * File-archive: a zipped file, the sheet with a zipper (teeth and a pull) running down from its top edge.
 * archive.ts's box (lid and slotted body) has no room under the fold at 16px, so the archive is the
 * zipper, as compressed files are usually drawn. No solid.
 */
export default defineIcon({
  id: 'file-archive',
  tier: 'standard',
  tags: ['zip', 'compressed', 'document', 'package', 'bundle', 'rar'],
  category: 'files',
  parts: (ctx) => {
    const zip = zipper(ctx, strokeK(ctx));
    return {
      page: part(clearOf(ctx, fileSheet(ctx, { fill: false }), zip, ctx.stroke), { origin: ctx.p(12, 12) }),
      zip: part(zip, { origin: ctx.p(ZX, 12) }),
    };
  },
});
