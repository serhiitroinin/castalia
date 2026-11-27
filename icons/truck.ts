import { circle, defineIcon, dot, line, part, polygon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The lorry, side on and facing right (UI units, centrelines): a cargo box (x `l`–`box`, top `t`) and, two strokes
 * behind it, a separate lower cab (roof `roof` running to `brow`, the windscreen raked down to the nose at `nose`),
 * both standing on one floor line `b`. The two wheels (radius `R`) sit on the floor line, which runs into each wheel
 * at its widest point. The gap between box and cab is what sets it apart from ambulance's one-piece van.
 */
export const TRUCK = { l: 2.75, box: 12.75, r: 21.25, t: 5.5, roof: 9.5, brow: 18.5, nose: 12.75, b: 16.75, wheels: [7, 18.5], R: 2.25 } as const;

/** Where the lorry goes: drawn about (12, 12), scaled by `f` and moved so that point lands on `c`. */
export interface TruckPlace {
  readonly c: Vec;
  readonly f: number;
}
const C0: Vec = [12, 12];
export const TRUCK_HOME: TruckPlace = { c: C0, f: 1 };

/** The rulebook's squircle reach ladder (the DSL does not re-export it). */
const LADDER = [1.2, 1.5, 2, 3.5, 4.5, 5] as const;
const onLadder = (n: number): number => LADDER.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));

/**
 * Box right edge, cab left wall, wheel centres and radius at this size, in the lorry's own units: the cab keeps two
 * strokes of the drawn size behind the box however small the lorry is drawn. 16: the box narrows to make room.
 */
function layout(k: number, f: number) {
  const box = k > 2 ? 11.5 : TRUCK.box;
  // A lorry drawn small at 16 has no room for the gap: there the cab backs onto the box.
  const cab = k > 2 && f < 0.95 ? box : box + (2 * k) / f;
  const w2 = k > 2 ? 18.75 : TRUCK.wheels[1];
  const w1 = k > 2 ? 6.5 : TRUCK.wheels[0];
  const R = k > 1.6 ? 2 : TRUCK.R;
  return { box, cab, w1, w2, R };
}

/** The left edge (UI units, centreline) of the lorry's box at `place`. */
export const truckLeft = (place: TruckPlace): number => place.c[0] + (TRUCK.l - C0[0]) * place.f;

/**
 * The lorry at `place`: { body: [box, cab, floor between the wheels], wheels }. Outline: the box and cab open at the
 * floor, which runs into the wheels; a scaled lorry's wheels are dots at 16 (a ring closes up). Solid: box and cab
 * filled, each wheel a disc with a stroke-wide ring knocked out round it (the disc smaller at 16, where the cab is
 * too short for a full one).
 */
export function truckElements(ctx: Ctx, place: TruckPlace = TRUCK_HOME): { body: Element[]; wheels: Element[] } {
  const { s, solid } = ctx;
  const k = strokeK(ctx);
  const { c, f } = place;
  const p = (x: number, y: number): Vec => ctx.p(c[0] + (x - C0[0]) * f, c[1] + (y - C0[1]) * f);
  const at = (x: number, y: number, reach: number): [number, number, number] => [
    ...p(x, y),
    s(f === 1 ? reach : onLadder(reach * f)),
  ];
  const { l, r, t, roof, brow, nose, b } = TRUCK;
  const { box, cab, w1, w2, R } = layout(k, f);
  const cabShape = [at(cab, roof, 1.5), at(brow, roof, 1.5), at(r, nose, 1.5)];
  if (solid) {
    // Disc radius W (UI units, ink), the knocked ring just outside it; the ring stays in the live area.
    const W = k > 2 ? 2 : R * f + k / 2;
    const xs = [w1, Math.min(w2, C0[0] + (22 - W - k / 2 - c[0]) / f)];
    return {
      body: [
        polygon([at(l, t, 2), at(box, t, 1.5), at(box, b, 1.2), at(l, b, 2)], { fill: true }),
        polygon([...cabShape, at(r, b, 1.2), at(cab, b, 1.2)], { fill: true }),
        ...xs.map((x) => circle(p(x, b), s(W + k / 2), { knock: true })),
      ],
      wheels: xs.map((x) => dot(p(x, b), s(W))),
    };
  }
  const wheel = (x: number): Element => (k > 2 && f < 0.95 ? dot(p(x, b + k / 2 / f), s(R * f + k / 2)) : circle(p(x, b), s(R * f)));
  return {
    body: [
      // Backed onto the box, the cab is one closed outline with it (box top, step down, cab, floor); the wheels are
      // dots then, sitting on the floor.
      ...(cab === box
        ? [polygon([at(l, t, 2), at(box, t, 1.5), at(box, roof, 1.2), ...cabShape.slice(1), at(r, b, 1.2), at(l, b, 2)])]
        : [
            polyline([p(w1 - R, b), at(l, b, 2), at(l, t, 2), at(box, t, 1.5), p(box, b)]),
            polyline([p(cab, b), ...cabShape, at(r, b, 1.2), p(w2 + R, b)]),
          ]),
      ...(cab === box ? [] : [line(p(w1 + R, b), p(w2 - R, b))]),
    ],
    wheels: [wheel(w1), wheel(w2)],
  };
}

/**
 * Truck: a delivery lorry side on, facing right: a cargo box, a separate lower cab with a raked windscreen, two
 * wheels on the floor line. The shapes (`truckElements`, `TRUCK`) are shared with truck-moving. Solid: box and cab
 * filled, the wheels discs a stroke clear of them. Hover: drives forward a step.
 */
export default defineIcon({
  id: 'truck',
  tier: 'rich',
  solid: true,
  tags: ['delivery', 'shipping', 'lorry', 'freight', 'transport', 'logistics'],
  category: 'commerce',
  parts: (ctx) => {
    const { body, wheels } = truckElements(ctx);
    return { truck: part([...body, ...wheels], { origin: ctx.p(12, 12) }) };
  },
  motion: { recipes: [nudge('truck', [1, 0], 'hover', 'drive')] },
});
