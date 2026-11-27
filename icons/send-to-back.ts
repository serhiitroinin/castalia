import { defineIcon, geometry, part, path, roundedRect, type Ctx } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { outlineOf } from './diamond.ts';

interface Layer {
  readonly size: number;
  readonly reach: number;
  readonly front: readonly [number, number];
  readonly back: readonly [number, number];
}

/**
 * Two equal squares (UI units), the front one bottom-left, the one sent back top-right, nested reach 3.5. From
 * 20px they shrink to 10.5 and sit up-left to leave the bottom-right corner to the arrow; at 16 (no arrow) they
 * are 11 and fill the live area.
 */
export const LAYER = {
  arrow: { size: 10.5, reach: 3.5, front: [3, 9], back: [9, 3] },
  bare: { size: 11, reach: 3.5, front: [3, 10], back: [10, 3] },
} as const satisfies Record<string, Layer>;

const layerFor = ({ s, stroke }: Ctx): Layer => (stroke / s(1) > 2 ? LAYER.bare : LAYER.arrow);

/** The arrow under the back square, from 20px: tail one ink gap below it, tip on the live edge. */
const ARROW = { x: 17.75, tail: 16.25, tip: 21, wing: 2.5 } as const;

/**
 * The back square's outline with the stretch under the front square taken out: everything inside the front
 * square, or within two strokes of its outline (an ink gap of one stroke), is hidden.
 */
function occluded(ctx: Ctx, { size, reach, front, back }: Layer): string {
  const { p, s, stroke } = ctx;
  const box = (at: readonly [number, number]) => roundedRect(...p(at[0], at[1]), s(size), s(size), s(reach));
  const f = outlineOf(ctx, box(front));
  const b = outlineOf(ctx, box(back));
  const [fx, fy] = p(front[0], front[1]);
  const fs = s(size);
  const gap = 2 * stroke;
  const hidden = (q: geometry.Vec): boolean =>
    (q[0] >= fx && q[0] <= fx + fs && q[1] >= fy && q[1] <= fy + fs) || geometry.nearestOnSubpath(f, q).distance < gap;
  return geometry.subpathsToD(geometry.removeIntervals(b, geometry.insideIntervals(b, hidden)));
}

/**
 * Send-to-back: two equal squares overlapping on the diagonal, the top-right one passing behind the bottom-left
 * one (its outline stops one ink gap short of the front square), and from 20px a short down arrow under it.
 * No solid.
 */
export default defineIcon({
  id: 'send-to-back',
  tier: 'standard',
  tags: ['layer', 'arrange', 'order', 'behind', 'backward', 'z-index'],
  category: 'communication',
  parts: (ctx) => {
    const { p, s } = ctx;
    const layer = layerFor(ctx);
    const { size, reach, front } = layer;
    return {
      back: part([path(occluded(ctx, layer))]),
      front: part([roundedRect(...p(front[0], front[1]), s(size), s(size), s(reach))]),
      arrow: part(
        arrowBetween(ctx, [ARROW.x, ARROW.tail], [ARROW.x, ARROW.tip], ARROW.wing).map((el) => ({
          ...el,
          options: { ...el.options, min: 20 },
        })),
      ),
    };
  },
});
