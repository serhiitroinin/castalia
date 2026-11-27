import { defineIcon, part, polygon, type Ctx, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * An airliner seen from above, nose up, about (0, 0) in its own units (y down): half of one closed outline, nose to
 * tail down the right side. A round nose, swept wings reaching out and back, and a small swept tailplane. `w` is the
 * fuselage half-width, widened at 16 so the body keeps air inside.
 */
function planeHalf(w: number): [number, number, number][] {
  return [
    [w, -9.25, 1.5],
    [w, -3, 1.2],
    [10.5, 3.25, 1.2],
    [10.5, 5.25, 1.2],
    [w, 2.75, 1.2],
    [w, 7.75, 1.2],
    [5, 10.25, 1.2],
    [5, 11.5, 1.2],
    [w * 0.6, 11, 1.2],
  ];
}

/** Placement: centre, scale, heading (degrees clockwise from up; 45 = nose to the top right). */
export const PLANE = { c: [12, 12] as Vec, f: 0.84, heading: 45, nose: -12 } as const;

/**
 * Plane: the flight glyph, an airliner from above heading to the top right (45°), one outline: round nose, swept
 * wings, swept tailplane. Distinct from airplane-landing's side view. Solid: the outline fills. Motion: on hover the
 * plane nudges along its heading.
 */
export default defineIcon({
  id: 'plane',
  tier: 'rich',
  tags: ['airplane', 'flight', 'aircraft', 'travel', 'airport', 'fly'],
  category: 'maps',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const w = Math.max(1.75, k + 0.25) / PLANE.f;
    const half = planeHalf(w);
    const outline: [number, number, number][] = [
      [0, PLANE.nose, 2],
      ...half,
      ...half.map(([x, y, r]): [number, number, number] => [-x, y, r]).reverse(),
    ];
    const a = (PLANE.heading * Math.PI) / 180;
    const place = ([x, y, r]: [number, number, number]): [number, number, number] => {
      const X = x * Math.cos(a) - y * Math.sin(a);
      const Y = x * Math.sin(a) + y * Math.cos(a);
      return [...p(PLANE.c[0] + PLANE.f * X, PLANE.c[1] + PLANE.f * Y), s(r)];
    };
    return { plane: part([polygon(outline.map(place), { fill: true })], { origin: p(...PLANE.c) }) };
  },
  motion: { recipes: [nudge('plane', [Math.SQRT1_2, -Math.SQRT1_2])] },
});
