import { defineIcon, part, polygon, type Ctx, type Element } from '@castalia/dsl';

/** Half-width of a regular octagon's side over its apothem: tan 22.5°. */
const SIDE = Math.tan(Math.PI / 8);

/**
 * The stop-sign octagon, flat top, inscribed in the circle keyline: its corners sit on the 20 circle, so the
 * flats measure 18.5 ink across (just over the 18 square). At reach 3.5 the corners ran together and the
 * outline read as a circle, so the corners are tight: reach 1.2 (the small-joint step) at 20/24. At 16 the
 * corners are sharp and the flats run longer (0.46 of the apothem against 0.41 for a regular octagon), so
 * each cut corner lands on a clean three-pixel 45° step instead of a rounded staircase.
 */
export function octagonShape({ p, s, hw, stroke }: Ctx): Element {
  const small = stroke / s(1) > 2;
  const h = 10 * Math.cos(Math.PI / 8) - hw / s(1);
  const a = h * (small ? 0.46 : SIDE);
  const r = small ? 0 : s(1.2);
  const v = (x: number, y: number) => [...p(12 + x, 12 + y), r] as [number, number, number];
  return polygon([v(-a, -h), v(a, -h), v(h, -a), v(h, a), v(a, h), v(-a, h), v(-h, a), v(-h, -a)], { fill: true });
}

/**
 * The octagon holding a centred mark, like circle-play's `ringMedia`: shared by octagon-alert,
 * octagon-minus and octagon-x. Solid: filled octagon, the mark cut out at stroke width.
 */
export function octagonMark(ctx: Ctx, mark: readonly Element[]) {
  return {
    octagon: part([octagonShape(ctx)]),
    mark: part(mark.map((el) => ({ ...el, options: { ...el.options, knock: true } }))),
  };
}

/** The bare stop-sign octagon. Solid: filled. */
export default defineIcon({
  id: 'octagon',
  tier: 'lean',
  tags: ['stop', 'shape', 'polygon', 'eight sided', 'stop sign', 'geometry'],
  category: 'status',
  solid: true,
  parts: (ctx) => ({ octagon: part([octagonShape(ctx)]) }),
});
