import { arc, defineIcon, dot, line, part, path, polygon, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The car seen from the front (UI units, centrelines): a roof `roof` wide at `top`, the windscreen pillars sloping
 * out to the beltline at `belt`, the body full width down to the floor, its lower edge stepped up to `bottom`
 * between the tyres so the tyres stand as part of the outline (`tyre` wide each side). The space above the roof
 * (2.75 to `top`) carries the roof sign or light.
 */
export const CAR = { roof: [7.75, 16.25], top: 8.75, pillar: [5.75, 18.25], belt: 13.25, l: 2.75, r: 21.25, bottom: 18.75, floor: 21.25, tyre: 4.5 } as const;

/**
 * The car body (one outline: roof, pillars, mirrors' step, body, tyres), the windscreen's lower edge, and from 24
 * the headlights. Shared by police-car and taxi. `lift` raises the whole car (UI units) to balance what sits on
 * the roof.
 */
export function carFront({ p: at, s }: Ctx, lift = 0): Element[] {
  const p = (x: number, y: number) => at(x, y - lift);
  const { roof, top, pillar, belt, l, r, bottom, floor, tyre } = CAR;
  const [rl, rr] = roof;
  const [pl, pr] = pillar;
  const lights = (bottom + belt) / 2;
  return [
    polygon([
      [...p(rl, top), s(1.5)],
      [...p(rr, top), s(1.5)],
      [...p(pr, belt), s(1.2)],
      [...p(r, belt), s(2)],
      [...p(r, floor), s(1.2)],
      [...p(r - tyre, floor), s(1.2)],
      [...p(r - tyre, bottom), s(1.2)],
      [...p(l + tyre, bottom), s(1.2)],
      [...p(l + tyre, floor), s(1.2)],
      [...p(l, floor), s(1.2)],
      [...p(l, belt), s(2)],
      [...p(pl, belt), s(1.2)],
    ]),
    line(p(pl, belt), p(pr, belt)),
    // Headlights from 24: at 20 and 16 the body is too shallow to keep a stroke of air round them.
    dot(p(6.75, lights), undefined, { min: 24 }),
    dot(p(17.25, lights), undefined, { min: 24 }),
  ];
}

/**
 * Police-car: the car from the front (shared `carFront`) with a round beacon on the roof and, from 20, a flash ray
 * either side of it. The beacon dome sets it apart from taxi's square roof sign at 16. No solid.
 */
export default defineIcon({
  id: 'police-car',
  tier: 'standard',
  tags: ['police', 'patrol', 'cop', 'law enforcement', 'emergency', 'vehicle'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const R = k > 2 ? 3 : 2.75;
    // At 16 the low wide body outweighs the small dome: lift the whole car a unit to centre it optically.
    const lift = k > 2 ? 1 : 0;
    const top = CAR.top - lift;
    const P = (x: number, y: number): string => p(x, y - lift).map((v) => +v.toFixed(4)).join(' ');
    const ray = (side: -1 | 1): string => `M${P(12 + side * 6, 5.25)}L${P(12 + side * 7.25, 4)}`;
    return {
      car: part(carFront(ctx, lift)),
      beacon: part([
        arc(p(12, top), s(R), 180, 360),
        path(`${ray(-1)}${ray(1)}`, { min: 20 }),
      ], { origin: p(12, top) }),
    };
  },
});
