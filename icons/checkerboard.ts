import { defineIcon, dot, part, path, type Ctx } from '@castalia/dsl';
import { FRAME, frameRect } from './image.ts';
import { is16 } from './heart-plus.ts';

/**
 * Diagonal hatching in the top-left and bottom-right quarters, standing for the dark squares: two strokes per
 * quarter, a stroke and more of air between them. Drawn from 20 up; at 16 hatching would push the board past the
 * set's ink weight, so each dark square carries a dot instead.
 */
function hatchD(ctx: Ctx): string {
  const { s } = ctx;
  const { x, y, size } = FRAME;
  const q = size / 2;
  const at = (v: number): string => `${s(v)}`;
  const quarter = (x0: number, y0: number): string => {
    const t = q / 3;
    return (
      `M${at(x0)} ${at(y0 + 2 * t)}L${at(x0 + 2 * t)} ${at(y0)}` +
      `M${at(x0 + t)} ${at(y0 + q)}L${at(x0 + q)} ${at(y0 + t)}`
    );
  };
  return quarter(x, y) + quarter(x + q, y + q);
}

/** The dark squares' dot at 16 (UI units). */
const DOT16 = 1.25;

/**
 * Checkerboard: image's 18 square frame split into four squares by a cross, the top-left and bottom-right
 * squares hatched dark (a dot in each at 16). No solid.
 */
export default defineIcon({
  id: 'checkerboard',
  tier: 'standard',
  tags: ['checkers', 'draughts', 'board', 'chess', 'pattern', 'grid'],
  category: 'gaming',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { x, y, size } = FRAME;
    const m = size / 2;
    const cross = `M${s(x + m)} ${s(y)}V${s(y + size)}M${s(x)} ${s(y + m)}H${s(x + size)}`;
    const q = m / 2;
    const marks = is16(ctx)
      ? [dot(p(x + q, y + q), s(DOT16)), dot(p(x + m + q, y + m + q), s(DOT16))]
      : [path(hatchD(ctx))];
    return { board: part([frameRect(ctx, false), path(cross), ...marks]) };
  },
});
