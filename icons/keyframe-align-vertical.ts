import { defineIcon, line, part, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { ALIGN_EXP, keyframeDiamond } from './keyframe.ts';

/**
 * Keyframes strung on one alignment guide: soft diamonds (keyframe's, at the keyframe-align-* exponent)
 * with their centres on the guide, which runs from the live edge into the first tip, tip to tip between
 * diamonds, and out of the last tip to the far edge. `along` picks the guide: 'x' horizontal, 'y' vertical.
 * Each diamond is [centre along the guide, tip-to-tip height]; `at` is the guide's cross position.
 * `through` also draws the guide across each diamond's hollow, tip to tip.
 */
export function keyframeRow(
  ctx: Ctx,
  along: 'x' | 'y',
  at: number,
  diamonds: readonly (readonly [number, number])[],
  { through = false }: { through?: boolean } = {},
) {
  const { p, grid, s } = ctx;
  const pt = (u: number, v: number): Vec => (along === 'x' ? p(u, v) : p(v, u));
  const from = grid.padding / s(1);
  const marks: Element[] = diamonds.map(([c, h]) => keyframeDiamond(ctx, along === 'x' ? [c, at] : [at, c], h, {}, ALIGN_EXP));
  const stops = [from, ...diamonds.flatMap(([c, h]) => [c - h / 2, c + h / 2]), 24 - from];
  const guide: Element[] = [];
  if (through) guide.push(line(pt(from, at), pt(24 - from, at)));
  else
    for (let i = 0; i < stops.length; i += 2)
      if (stops[i + 1]! - stops[i]! > 0.01) guide.push(line(pt(stops[i]!, at), pt(stops[i + 1]!, at)));
  return { diamonds: part(marks, { origin: p(12, 12) }), guide: part(guide) };
}

/** Size of each diamond in the column: the two meet tip to tip on the centre, leaving a guide stub at each end. */
const H = 7.5;

/**
 * Keyframe align vertical: two keyframe diamonds stacked tip to tip in one column, strung on a vertical
 * guide that leaves the top edge, meets the upper tip, and leaves the lower tip for the bottom edge. Outline only.
 */
export default defineIcon({
  id: 'keyframe-align-vertical',
  tier: 'standard',
  tags: ['keyframe', 'animation', 'timeline', 'align', 'vertical', 'column'],
  category: 'media',
  parts: (ctx) => keyframeRow(ctx, 'y', 12, [[12 - H / 2, H], [12 + H / 2, H]]),
});
