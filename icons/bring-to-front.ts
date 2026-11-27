import { defineIcon, geometry, part, path, roundedRect, type Ctx } from '@castalia/dsl';
import { outlineOf } from './diamond.ts';
import { LAYER } from './send-to-back.ts';

/**
 * Three equal squares (UI units) on the diagonal at send-to-back's nested reach (3.5): one top left, one bottom
 * right, and the raised one in the middle over both. 9.25 wide, a 4.5 step between them so each back square's
 * outer edges keep a stroke of air from the raised one at 16.
 */
const SIZE = 9.25;
const AT = { back: [2.75, 2.75], front: [7.375, 7.375], under: [12, 12] } as const;
const { reach: REACH } = LAYER.arrow;

/**
 * A back square's outline with the stretch under the raised one taken out, as send-to-back's: everything inside
 * the raised square, or within two strokes of its outline (an ink gap of one stroke), is hidden.
 */
function occluded(ctx: Ctx, under: readonly [number, number]): string {
  const { p, s, stroke } = ctx;
  const box = (at: readonly [number, number]) => roundedRect(...p(at[0], at[1]), s(SIZE), s(SIZE), s(REACH));
  const f = outlineOf(ctx, box(AT.front));
  const b = outlineOf(ctx, box(under));
  const [fx, fy] = p(AT.front[0], AT.front[1]);
  const fs = s(SIZE);
  const hidden = (q: geometry.Vec): boolean =>
    (q[0] >= fx && q[0] <= fx + fs && q[1] >= fy && q[1] <= fy + fs) || geometry.nearestOnSubpath(f, q).distance < 2 * stroke;
  return geometry.subpathsToD(geometry.removeIntervals(b, geometry.insideIntervals(b, hidden)));
}

/**
 * Bring-to-front: a square raised over the two it overlaps, the back ones showing only their outer corners, so
 * the stacking order is the whole picture (send-to-back's two squares with one layer added in front, and no
 * arrow, which read as share or open-in-new). No solid.
 */
export default defineIcon({
  id: 'bring-to-front',
  tier: 'standard',
  tags: ['layer', 'arrange', 'order', 'front', 'forward', 'z-index'],
  category: 'layout',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      back: part([path(occluded(ctx, AT.back)), path(occluded(ctx, AT.under))]),
      front: part([roundedRect(...p(AT.front[0], AT.front[1]), s(SIZE), s(SIZE), s(REACH))]),
    };
  },
});
