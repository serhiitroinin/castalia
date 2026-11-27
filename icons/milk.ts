import { defineIcon, line, part, polygon, polyline, type Ctx, type Element } from '@castalia/dsl';

/**
 * The carton (UI units, centrelines), three-quarter view: the front face from `left` to the `edge`, the narrower
 * side face from the `edge` to `right`, both up to the eaves; the front roof panel slanting back to the ridge, and
 * the side gable a triangle under the ridge's end (`apex`).
 */
export const CARTON = { left: 3.75, edge: 14.25, right: 20.25, base: 21.25, eaves: 9.75, ridge: 3.25 } as const;

/**
 * Milk's elements: the carton outline (one closed shape), the eaves line across both faces, and the front/side edge
 * running up the box and on up the gable to the apex. Shared by milk-off.
 */
export function milkElements({ p, s }: Ctx): Element[] {
  const { left, edge, right, base, eaves, ridge } = CARTON;
  const apex = (edge + right) / 2;
  const back = left + (apex - edge);
  return [
    polygon([
      [...p(left, base), s(2)],
      [...p(left, eaves), s(1.2)],
      [...p(back, ridge), s(1.2)],
      [...p(apex, ridge), s(1.2)],
      [...p(right, eaves), s(1.2)],
      [...p(right, base), s(2)],
    ]),
    line(p(left, eaves), p(right, eaves)),
    polyline([
      p(edge, base),
      [...p(edge, eaves), s(1.2)],
      p(apex, ridge),
    ]),
  ];
}

/** Milk: a gable-top milk carton in three-quarter view: front and side faces, the slanted roof and the side gable. No solid. */
export default defineIcon({
  id: 'milk',
  tier: 'standard',
  tags: ['carton', 'dairy', 'drink', 'breakfast', 'lactose', 'beverage'],
  category: 'food',
  parts: (ctx) => ({ carton: part(milkElements(ctx), { origin: ctx.p(12, 21.25) }) }),
});
