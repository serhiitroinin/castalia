import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Web radius (UI units, centre to corner), centred on the canvas. */
const R = 9.5;
const C = [12, 12] as const;
/** Six axes, clockwise from the top. */
const AXES = 6;
/** Spokes stop this far short of a web corner so their caps sit inside the rounded corner. */
const INSET = 0.8;
/**
 * The data shape's reach along each axis, clockwise from the top, as a share of R. Lopsided to the right and
 * convex (no reading dips between two higher neighbours), so it reads as measured data, never as a star.
 */
const DATA = [0.6, 0.72, 0.55, 0.4, 0.35, 0.45] as const;
/** At 16px the data shape shrinks so a stroke of air stays between it and the web. */
const DATA16 = 0.74;

const at = (i: number, r: number) => {
  const a = ((-90 + (360 / AXES) * (i % AXES)) * Math.PI) / 180;
  return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)] as const;
};
const axes = Array.from({ length: AXES }, (_, i) => i);

/**
 * Radar chart: a straight-sided hexagonal web (so it reads as a chart grid, not a wheel), its axes, and an uneven
 * data shape.
 * 20/24: three axes cross the whole web, the data shape sits on top.
 * 16 (stroke 2.25): no room for axes through the data, so each axis runs only from a data corner out to the web;
 * the data shape is built from those spoke polylines plus three edges to stay inside the element budget. No solid.
 */
export default defineIcon({
  id: 'chart-radar',
  tier: 'standard',
  tags: ['radar chart', 'spider chart', 'web chart', 'comparison', 'analytics', 'data'],
  category: 'data-charts',
  parts: ({ p, s, stroke }) => {
    const small = stroke / s(1) > 2;
    const k = small ? DATA16 : 1;
    const web = (i: number) => p(...at(i, R - INSET));
    const datum = (i: number) => p(...at(i, (DATA[i % AXES] ?? 0) * k * R));
    const hex = polygon(axes.map((i) => [...p(...at(i, R)), s(1.5)] as const));
    if (!small)
      return {
        grid: part([hex, ...[0, 1, 2].map((i) => line(web(i), web(i + 3)))]),
        data: part([polygon(axes.map((i) => [...datum(i), s(1.2)] as const))], { origin: p(...C) }),
      };
    return {
      grid: part([hex]),
      data: part(
        [
          ...[0, 2, 4].map((i) => polyline([web(i), datum(i), datum(i + 1), web(i + 1)])),
          ...[1, 3, 5].map((i) => line(datum(i), datum(i + 1))),
        ],
        { origin: p(...C) },
      ),
    };
  },
  motion: { recipes: [pop(['data'], 'state', 'pop')] },
});
