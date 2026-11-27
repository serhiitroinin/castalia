import { defineIcon, part, path, polyline, type Ctx, type Element } from '@castalia/dsl';
import { BRACE } from './braces.ts';

/** Stroke in 24-unit space is 2.25 at 16px. */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The rule block and its paint (UI units, centrelines), about (12, 12):
 * - Braces built like braces.ts's (same height, nib, corner and shoulder reaches) but set wider apart, their
 *   ends `end` from the centre and nibs `w` further out, so a drop fits between them.
 * - The drop: a round bottom of radius `rd` about (12, `yc`) and a point `tall` above that centre, its sides
 *   tangent to the round. It sits between the spines, clear of them by more than a stroke; a size smaller at 16.
 */
const CSS = {
  16: { end: 5.5, w: 3.75, rd: 2, yc: 13.75, tall: 5.5 },
  24: { end: 5.25, w: 4, rd: 2.5, yc: 14, tall: 6.5 },
} as const;

/** One brace, `dir` -1 for "{", 1 for "}". */
function brace({ p, s }: Ctx, dir: -1 | 1, end: number, w: number): Element {
  const { h, nib, corner, shoulder } = BRACE;
  const x0 = 12 + dir * end;
  const spine = x0 + dir * w * 0.55;
  const tip = x0 + dir * w;
  return polyline([
    p(x0, 12 - h),
    [...p(spine, 12 - h), s(corner)],
    [...p(spine, 12 - nib), s(shoulder)],
    p(tip, 12),
    [...p(spine, 12 + nib), s(shoulder)],
    [...p(spine, 12 + h), s(corner)],
    p(x0, 12 + h),
  ]);
}

/** The paint drop: point up, sides tangent to the round bottom. */
function drop({ p, s }: Ctx, rd: number, yc: number, tall: number): Element {
  const a = Math.asin(rd / tall);
  const [dx, dy] = [rd * Math.cos(a), rd * Math.sin(a)];
  const [tx, ty] = p(12, yc - tall);
  const [lx, ly] = p(12 - dx, yc - dy);
  const [rx, ry] = p(12 + dx, yc - dy);
  const R = s(rd);
  return path(`M${tx} ${ty}L${rx} ${ry}A${R} ${R} 0 1 1 ${lx} ${ly}Z`);
}

/**
 * Css: a paint drop held in a "{ }" rule block, styles written as code. Chosen over the file sheet (file-css
 * owns it), the "#" (it read as markdown and hashtag) and the CSS shield, a brand mark; braces alone are
 * braces.ts. No solid.
 */
export default defineIcon({
  id: 'css',
  tier: 'standard',
  tags: ['stylesheet', 'styles', 'web', 'paint', 'theme', 'frontend'],
  category: 'dev',
  parts: (ctx) => {
    const { end, w, rd, yc, tall } = is16(ctx) ? CSS[16] : CSS[24];
    return {
      braces: part([brace(ctx, -1, end, w), brace(ctx, 1, end, w)]),
      drop: part([drop(ctx, rd, yc, tall)]),
    };
  },
});
