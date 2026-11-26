import { defineIcon, part, path, polygon, polyline, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { FILE } from './file-check.ts';

/** file.ts's sheet at `F` about the canvas centre: 8.8 × 10.45 (x 7.6–16.4, y 6.775–17.225), fold 3.3 wide. */
const F = 0.55;
const at = (x: number, y: number): [number, number] => [12 + (x - 12) * F, 12 + (y - 12) * F];

/** The small page: file.ts's outline at `F`, corners at reach 2 (the ladder step nearest 5·F); its fold from 20px (at 16 it would close up). */
function smallSheet(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const { l, r, t, b, foldX, foldY, foldR } = FILE;
  const reach = s(2);
  const [fx, ft] = at(foldX, t);
  const [, fy] = at(foldX, foldY);
  const [rx] = at(r, t);
  const R = foldR * F;
  return [
    polygon([p(...at(foldX, t)), [...p(...at(l, t)), reach], [...p(...at(l, b)), reach], [...p(...at(r, b)), reach], p(...at(r, foldY))]),
    path(transformPath(`M${fx} ${ft}V${fy - R}a${R} ${R} 0 0 0 ${R} ${R}H${rx}`, { scale: s(1) }), { min: 20 }),
  ];
}

/** Viewfinder corners on the 18 square (focus.ts's, x / y 3 and 21), arms 5 so they keep clear of the page; elbow reach 3.5. */
const ARM = 5;

function corners({ p, s }: Ctx): Element[] {
  const corner = (cx: number, cy: number, dx: number, dy: number) =>
    polyline([p(cx, cy + dy * ARM), [...p(cx, cy), s(3.5)], p(cx + dx * ARM, cy)]);
  return [corner(3, 3, 1, 1), corner(21, 3, -1, 1), corner(21, 21, -1, -1), corner(3, 21, 1, -1)];
}

/**
 * File-scan: focus.ts's four viewfinder corners framing a small file.ts sheet: a document being scanned or
 * captured. Unlike file-scanner (the sheet under a scanner bar). No solid: it frames a scene, as focus.
 */
export default defineIcon({
  id: 'file-scan',
  tier: 'standard',
  tags: ['document', 'scan', 'capture', 'viewfinder', 'frame', 'camera'],
  category: 'files',
  parts: (ctx) => ({
    corners: part(corners(ctx)),
    page: part(smallSheet(ctx), { origin: ctx.p(12, 12) }),
  }),
});
