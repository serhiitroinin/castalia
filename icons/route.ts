import { circle, defineIcon, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { pinD, type PinPlace } from './map-pin-check.ts';

/**
 * The route (UI units, centrelines): a start ring bottom left, a small map pin (map-pin's outline at `pin.f`) top
 * right, and a winding way between them: up from the ring, over a bend, down, under a bend and up into the pin's
 * tip. `x` are the three uprights, `over` / `under` the bend tops and bottoms.
 */
export const ROUTE = {
  start: [5.25, 18.5] as Vec,
  startR: 2.25,
  pin: { c: [18.25, 7] as Vec, f: 0.5 } as PinPlace,
  x: [5.25, 11.75, 18.25],
  over: 6.25,
  under: 17.75,
} as const;

/** The pin's tip y for `ROUTE.pin`. */
const tipY = (): number => ROUTE.pin.c[1] + (21.25 - 9.75) * ROUTE.pin.f;

/** The way (one stroke), from the start ring's top up, over, down, under and up to the pin's tip. */
export function routeWay({ p }: Ctx): Element {
  const { start, startR, x, over, under } = ROUTE;
  const [a, b, c] = x;
  const r1 = (b - a) / 2;
  const r2 = (c - b) / 2;
  const P = (px: number, py: number): string => p(px, py).map((v) => +v.toFixed(4)).join(' ');
  const R = (r: number): string => `${+p(r, 0)[0].toFixed(4) - +p(0, 0)[0].toFixed(4)}`;
  return path(
    `M${P(a, start[1] - startR)}V${p(0, over + r1)[1]}A${R(r1)} ${R(r1)} 0 0 1 ${P(b, over + r1)}` +
      `V${p(0, under - r2)[1]}A${R(r2)} ${R(r2)} 0 0 0 ${P(c, under - r2)}V${p(0, tipY())[1]}`,
  );
}

/** Start ring and pin; the ring fills and the pin fills in solid. */
export function routeEnds(ctx: Ctx, { fill = false } = {}): Element[] {
  const { p, s } = ctx;
  return [
    circle(p(...ROUTE.start), s(ROUTE.startR), fill ? { fill: true } : {}),
    path(transformPath(pinD(ROUTE.pin), { scale: s(1) }), fill ? { fill: true } : {}),
  ];
}

/**
 * Route: a way winding from a start ring (bottom left) to a small map pin (top right): up, over a bend, down, under
 * a bend and up into the pin's tip. Solid: ring and pin fill, the way stays a line. Motion: the way draws on.
 */
export default defineIcon({
  id: 'route',
  tier: 'standard',
  tags: ['directions', 'path', 'journey', 'navigation', 'itinerary', 'trip'],
  category: 'maps',
  solid: true,
  parts: (ctx) => {
    const { solid } = ctx;
    return {
      ends: part(routeEnds(ctx, { fill: solid })),
      way: part([routeWay(ctx)]),
    };
  },
  motion: { recipes: [drawOn(['way'])] },
});
