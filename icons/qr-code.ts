import { defineIcon, dot, part, path, roundedRect, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * The QR code's layout (UI units, centrelines) in the square `a`..`b`: three finder boxes `w` wide in the top-left,
 * top-right and bottom-left corners (squircle reach `reach`), each with a centre dot of radius `eye` when one fits
 * (`eye: 0` drops it), and the data modules as dots in the free bottom-right quadrant: on its corners and centre
 * (`five`), its corners (`four`) or one in the middle (`one`). With `blob` each finder is a single dot of that radius
 * (too small to hold a counter).
 */
export interface QrLayout {
  readonly a: number;
  readonly b: number;
  readonly w: number;
  readonly reach: number;
  readonly eye: number;
  readonly data: 'five' | 'four' | 'one';
  readonly blob?: number;
  /** Data dots inset from the quadrant's edges (UI units). */
  readonly inset: number;
  /** Draw the data as separate dots of this radius (bolder, one element each) instead of one path of stroke dots. */
  readonly dataDot?: number;
}

/** qr-code's own layout per size: finders 7.25 wide on the live area's corners, eyes from 20.
 * 16: finders 6.75 so a stroke of air stays between them, and four bolder data dots (r 1.5). */
export function qrLayout(ctx: Ctx): QrLayout {
  const k = ctx.stroke / ctx.s(1);
  if (k > 2) return { a: 2.75, b: 21.25, w: 6.75, reach: 2, eye: 0, data: 'four', inset: 0.75, dataDot: 1.5 };
  return { a: 2.75, b: 21.25, w: 7.25, reach: 2, eye: k > 1.6 ? 0.9 : 1.25, data: 'five', inset: 0.25 };
}

/** The QR mark: finders (one element each, plus their eyes) and the data dots as one path of round dots. */
export function qrMark(ctx: Ctx, L: QrLayout): { finders: Element[]; data: Element[] } {
  const { p, s } = ctx;
  const { a, b, w, reach, eye, data, blob, inset, dataDot } = L;
  const corners: Vec[] = [
    [a, a],
    [b - w, a],
    [a, b - w],
  ];
  const finders = corners.flatMap(([x, y]): Element[] => {
    const c = p(x + w / 2, y + w / 2);
    if (blob !== undefined) return [dot(c, s(blob))];
    const box = roundedRect(...p(x, y), s(w), s(w), s(reach));
    return eye > 0 ? [box, dot(c, s(eye))] : [box];
  });
  // Data: dots on the corners of the free quadrant (b - w .. b), one in its middle when there is room.
  const [lo, hi] = [b - w + inset, b - inset];
  const mid = (lo + hi) / 2;
  const pts: Vec[] =
    data === 'one' ? [[mid, mid]] : [[lo, lo], [hi, lo], [lo, hi], [hi, hi], ...(data === 'five' ? ([[mid, mid]] as Vec[]) : [])];
  if (dataDot !== undefined) return { finders, data: pts.map((q) => dot(p(...q), s(dataDot))) };
  const d = pts
    .map(([x, y]) => {
      const [X, Y] = p(x, y);
      return `M${+X.toFixed(3)} ${+Y.toFixed(3)}h0`;
    })
    .join('');
  return { finders, data: [path(d)] };
}

/**
 * Qr-code: three finder boxes (7.25 wide, reach 2) in the corners with their centre eyes from 20px, and data dots on
 * the free quadrant (four bold ones at 16, five from 20, set like a die so they stay a stroke apart). No solid. Hover: the
 * data pops.
 */
export default defineIcon({
  id: 'qr-code',
  tier: 'standard',
  tags: ['qr', 'scan', 'code', 'link', 'barcode', 'payment'],
  category: 'commerce',
  parts: (ctx) => {
    const { finders, data } = qrMark(ctx, qrLayout(ctx));
    return {
      finders: part(finders),
      data: part(data, { origin: ctx.p(17.625, 17.625) }),
    };
  },
  motion: { recipes: [pop(['data'], 'hover', 'scan')] },
});
