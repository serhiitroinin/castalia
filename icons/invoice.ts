import { defineIcon, line, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { filePage, fileSheet, is16, knockIf, placeOnSheet, strokeK } from './file-check.ts';

/**
 * The dollar sign (UI units, centrelines), authored about (12, 12) at full size: an S of two stacked
 * half-ellipse bowls (each `W`/2 × `H`/4, cubic quarters), its ends cut `END` along their last quarter, and a bar through
 * it that stands `BAR` past the S top and bottom.
 */
const W = 8;
const H = 11;
const END = 0.4;
const BAR = 1.75;
/** 16: the sign's scale, centred on the page; the fold line goes (only its cut corner stays) to give it the room. */
const SIXTEEN = 0.85;
const BAR16 = 1;

export function dollar({ p, s }: Ctx, c: Vec, f: number, options: { knock?: true } = {}, bar = BAR): Element[] {
  const rx = (W / 2) * f;
  const ry = (H / 4) * f;
  const [cx, cy] = c;
  const y0 = cy - 2 * ry;
  const y1 = cy + 2 * ry;
  const K = 0.5523;
  const r = (n: number) => Math.round(n * 1000) / 1000;
  const pt = ([x, y]: Vec) => `${r(x)} ${r(y)}`;
  type Q = [Vec, Vec, Vec, Vec];
  // A quarter of an ellipse from `a` (on a horizontal tangent's end) to `b`, as one cubic.
  const quarter = (a: Vec, b: Vec, vFirst: boolean): Q =>
    vFirst
      ? [a, [a[0], a[1] + (b[1] - a[1]) * K], [b[0] + (a[0] - b[0]) * K, b[1]], b]
      : [a, [a[0] + (b[0] - a[0]) * K, a[1]], [b[0], b[1] + (a[1] - b[1]) * K], b];
  const lerp = (u: Vec, v: Vec, t: number): Vec => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
  // The [t, 1] piece of a cubic.
  const tail = ([a, b, c, d]: Q, t: number): Q => {
    const ab = lerp(a, b, t), bc = lerp(b, c, t), cd = lerp(c, d, t);
    const abc = lerp(ab, bc, t), bcd = lerp(bc, cd, t);
    return [lerp(abc, bcd, t), bcd, cd, d];
  };
  const rev = ([a, b, c, d]: Q): Q => [d, c, b, a];
  const top: Vec = [cx, y0], mid: Vec = [cx, cy], bot: Vec = [cx, y1];
  const segs: Q[] = [
    tail(quarter([cx + rx, y0 + ry], top, true), END),
    quarter(top, [cx - rx, y0 + ry], false),
    quarter([cx - rx, y0 + ry], mid, true),
    quarter(mid, [cx + rx, cy + ry], false),
    quarter([cx + rx, cy + ry], bot, true),
    rev(tail(quarter([cx - rx, y1 - ry], bot, true), END)),
  ];
  const d = `M${pt(segs[0]![0])}` + segs.map(([, b, c, e]) => `C${pt(b)} ${pt(c)} ${pt(e)}`).join('');
  return [
    path(transformPath(d, { scale: s(1) }), options),
    line(p(cx, y0 - bar * f), p(cx, y1 + bar * f), options),
  ];
}

/**
 * Invoice: file.ts's sheet (its fold, a whole page, unlike receipt's torn slip) with a dollar sign
 * filling the open area under the fold, as large as fits a stroke of ink clear of the edges. From 20px a
 * short header line sits left of the fold. The money mark is what makes it a bill rather than a document.
 */
export default defineIcon({
  id: 'invoice',
  tier: 'standard',
  tags: ['bill', 'billing', 'payment', 'statement', 'expense', 'accounting'],
  category: 'files',
  parts: (ctx) => {
    const { p } = ctx;
    const big = is16(ctx);
    const { c, f } = big ? { c: [12, 12] as Vec, f: SIXTEEN } : placeOnSheet(ctx, (cc, g) => dollar(ctx, cc, g), { hi: 1, enough: 1, top: 11, left: 11 });
    const page = big ? [filePage(ctx, { fill: false })] : fileSheet(ctx, { fill: false });
    const header = is16(ctx) ? [] : [line(p(8, strokeK(ctx) > 1.6 ? 6.25 : 6), p(10.5, strokeK(ctx) > 1.6 ? 6.25 : 6), knockIf(ctx))];
    return {
      page: part([...page, ...header]),
      mark: part(dollar(ctx, c, f, knockIf(ctx), big ? BAR16 : BAR), { origin: p(...c) }),
    };
  },
});
