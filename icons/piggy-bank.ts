import { defineIcon, dot, line, part, path, polyline, transformPath } from '@castalia/dsl';
import { strokeK } from './coin.ts';

type Pt = readonly [number, number];

/**
 * The pig (UI units, centrelines), facing right: a round body (circle r 7.5 about (11, 12.25)) whose outline, 18°
 * either side of east, runs out into a snout to the live area's right edge (corners rounded 1.25); a pointed ear on
 * the crown; two short legs from the belly to 21; the coin slot across the back, a stroke of air under the crown
 * (8.25, 9.25 at 16); the eye from 24.
 */
const C: Pt = [11, 12.25];
const R = 7.5;
const SNOUT = 21.25;
const at = (deg: number): Pt => [C[0] + R * Math.cos((deg * Math.PI) / 180), C[1] + R * Math.sin((deg * Math.PI) / 180)];
const f = (n: number): string => String(Math.round(n * 1000) / 1000);

function bodyD(): string {
  const [x1, y1] = at(-18);
  const [x2, y2] = at(18);
  return [
    `M${f(x1)} ${f(y1)}`,
    `A${R} ${R} 0 1 0 ${f(x2)} ${f(y2)}`,
    `L${SNOUT - 1.25} ${f(y2)}`,
    `Q${SNOUT} ${f(y2)} ${SNOUT} ${f(y2 - 1.25)}`,
    `L${SNOUT} ${f(y1 + 1.25)}`,
    `Q${SNOUT} ${f(y1)} ${SNOUT - 1.25} ${f(y1)}Z`,
  ].join('');
}

/** The belly's height at `x` (the body circle's lower half). */
const belly = (x: number): number => C[1] + Math.sqrt(R * R - (x - C[0]) ** 2);

/** Piggy-bank: a round pig with a snout, ear, legs and a coin slot. No solid. */
export default defineIcon({
  id: 'piggy-bank',
  tier: 'rich',
  tags: ['savings', 'save money', 'deposit', 'budget', 'coins', 'bank'],
  category: 'finance',
  parts: (ctx) => {
    const { p, s } = ctx;
    const slot = strokeK(ctx) > 2 ? 9.25 : 8.25;
    return {
      body: part([
        path(transformPath(bodyD(), { scale: s(1) })),
        polyline([p(...at(-130)), [...p(8.5, 2.75), s(1.2)], p(...at(-100))]),
        dot(p(14.75, 11), undefined, { min: 24 }),
      ]),
      legs: part([7.5, 14.5].map((x) => line(p(x, belly(x)), p(x, 21)))),
      slot: part([line(p(10.5, slot), p(13.5, slot))]),
    };
  },
});
