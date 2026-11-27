import { circle, defineIcon, dot, line, part, polygon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { strokeK } from './home.ts';
import { TRUCK } from './truck.ts';

/**
 * The side-view vehicle family (UI units, centrelines), facing right: truck's floor line `b` and wheel radius `R`
 * (2 at 16), the body between x `l` and `r`. Car, bus, van, caravan, train, tractor, forklift and crane all stand
 * on this floor with these wheels, so the set reads as one fleet.
 */
export const SIDE = { b: TRUCK.b, R: TRUCK.R, l: 2.75, r: 21.25, wheels: [6.75, 17.25] } as const;

/** The shared wheel radius at this size (truck's: 2.25, 2 at 16). */
export const wheelR = (ctx: Ctx): number => (strokeK(ctx) > 1.6 ? 2 : SIDE.R);

/** A body vertex: [x, y, reach] in UI units. */
export type Vertex = readonly [number, number, number];

/**
 * A side-view body standing on the floor line, with its wheels. `pts` run clockwise from the rear foot (on the
 * floor) over the top to the front foot (on the floor). Outline: the body opens at the floor, which runs into each
 * wheel at its widest point, as on truck. Solid: the body fills and each wheel is a disc with a stroke-wide ring
 * knocked out round it.
 */
export function sideBody(
  ctx: Ctx,
  pts: readonly Vertex[],
  wheels: readonly number[] = SIDE.wheels,
): { body: Element[]; wheels: Element[] } {
  const { p, s, solid } = ctx;
  const k = strokeK(ctx);
  const R = wheelR(ctx);
  const { b } = SIDE;
  const at = ([x, y, r]: Vertex): [number, number, number] => [...p(x, y), s(r)];
  if (solid) {
    const W = R + k / 2;
    return {
      body: [polygon(pts.map(at), { fill: true }), ...wheels.map((x) => circle(p(x, b), s(W + k / 2), { knock: true }))],
      wheels: wheels.map((x) => dot(p(x, b), s(W))),
    };
  }
  const first = wheels[0]! - R;
  const last = wheels[wheels.length - 1]! + R;
  const head: Vec[] = Math.abs(pts[0]![0] - first) > 0.01 ? [p(first, b)] : [];
  const tail: Vec[] = Math.abs(pts[pts.length - 1]![0] - last) > 0.01 ? [p(last, b)] : [];
  const floor: Element[] = [];
  for (let i = 0; i + 1 < wheels.length; i++)
    if (wheels[i + 1]! - wheels[i]! > 2 * R + 0.01) floor.push(line(p(wheels[i]! + R, b), p(wheels[i + 1]! - R, b)));
  return {
    body: [polyline([...head, ...pts.map(at), ...tail]), ...floor],
    wheels: wheels.map((x) => circle(p(x, b), s(R))),
  };
}

/** The car's lower body (y `belt` to the floor) and its cabin (roof at `roof`, pillars meeting the belt). */
export const CAR_SIDE = { belt: 11.75, roof: 6.5, cabin: [5.5, 8.5, 14.75, 18], pillar: 11.5 } as const;

/**
 * Car: a saloon side on, facing right: a low body box with a rounded nose, a cabin with raked pillars standing on it,
 * from 20 the B-pillar splitting the windows, two wheels on truck's floor line (`sideBody`). Solid: the body fills,
 * the cabin stays an outline (glass). Hover: drives forward a step.
 */
export default defineIcon({
  id: 'car',
  tier: 'rich',
  solid: true,
  tags: ['automobile', 'vehicle', 'drive', 'sedan', 'auto', 'transport'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { belt, roof, cabin, pillar } = CAR_SIDE;
    const { l, r, b } = SIDE;
    const [c0, c1, c2, c3] = cabin;
    const { body, wheels } = sideBody(ctx, [
      [l, b, 1.2],
      [l, belt, 2],
      [r, belt, 3.5],
      [r, b, 1.2],
    ]);
    return {
      car: part(
        [
          ...body,
          polyline([p(c0, belt), [...p(c1, roof), s(2)], [...p(c2, roof), s(2)], p(c3, belt)]),
          line(p(pillar, roof), p(pillar, belt), { min: 20 }),
          ...wheels,
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: { recipes: [nudge('car', [1, 0], 'hover', 'drive')] },
});
