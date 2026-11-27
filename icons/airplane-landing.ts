import { defineIcon, line, part, polygon, type Ctx, type Vec } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * An airliner in side view, nose to the right, about (0, 0) in its own units (y down). One closed outline, clockwise:
 * a round nose, the belly, the near wing swept down and back, the tail cone rising to a swept fin, and the roof back
 * to the nose. `h` is the fuselage half-height, raised at 16 so the body keeps a stroke of air inside.
 */
function planeSide(h: number): [number, number, number][] {
  return [
    [12, 0.75, 2],
    [8.5, h, 2],
    [3.75, h, 1.2],
    [0, h + 6.5, 1.2],
    [-2.25, h + 6.5, 1.2],
    [-2.25, h, 1.2],
    [-8.75, h, 1.2],
    [-12.5, -h + 0.25, 1.2],
    [-12.75, -h - 3.5, 1.2],
    [-11.5, -h - 3.5, 1.2],
    [-8.25, -h, 1.2],
    [6, -h, 3.5],
  ];
}

/** Placement of the plane: centre, scale, pitch (degrees, positive = nose down). */
const PLANE = { c: [12, 10.25] as Vec, f: 0.78, pitch: 22 } as const;

/**
 * Airplane-landing: an airliner in side view, nose pitched 25° down to the right, descending toward a runway line
 * along the floor. One outline, no star-like spokes: a long body, one swept wing below, one fin above the tail. The
 * body deepens at 16 so its top and belly never merge. No solid.
 */
export default defineIcon({
  id: 'airplane-landing',
  tier: 'standard',
  tags: ['arrival', 'flight', 'airport', 'travel', 'plane', 'landing'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const h = Math.max(1.75, k + 0.125) / PLANE.f;
    const a = (PLANE.pitch * Math.PI) / 180;
    const place = ([x, y, r]: [number, number, number]): [number, number, number] => {
      const X = x * Math.cos(a) - y * Math.sin(a);
      const Y = x * Math.sin(a) + y * Math.cos(a);
      return [...p(PLANE.c[0] + PLANE.f * X, PLANE.c[1] + PLANE.f * Y), s(r)];
    };
    return {
      plane: part([polygon(planeSide(h).map(place))], { origin: p(...PLANE.c) }),
      runway: part([line(p(2.75, 21.25), p(21.25, 21.25))]),
    };
  },
});
