import { defineIcon, dot, part, path, transformPath, type Vec } from '@castalia/dsl';

/**
 * The slice (UI units, centrelines): the crust's outer edge an arc (r 12.19 about C) from (2.75, 7) bulging up to
 * y 2.75 and over to (21.25, 7), two straight sides meeting at a soft point at (12, 21.25), and the crust's inner
 * edge a concentric arc 4.5 in, so the crust reads as a band of even depth (a straight crust line made it a gem).
 */
const L: Vec = [2.75, 7];
const RT: Vec = [21.25, 7];
const TIP: Vec = [12, 21.25];
const R = 12.19;
const C: Vec = [12, 2.75 + R];
const BAND = 4.5;
/** Toppings: three pepperoni at 24px; one in the middle where two strokes of clearance leave room for only one. */
const TOPPINGS: readonly Vec[] = [[9.75, 12.25], [14.25, 12.25], [12, 15.5]];
const TOPPING_16: Vec = [12, 12.5];

const side = Math.hypot(TIP[0] - L[0], TIP[1] - L[1]);

/** The crust's inner arc: where the circle r (R − BAND) about C crosses the left side, mirrored for the right. */
function innerArc(): string {
  const r = R - BAND;
  const u: Vec = [(TIP[0] - L[0]) / side, (TIP[1] - L[1]) / side];
  // Solve |L + t·u − C| = r for the nearer t, where the side enters the circle.
  const w: Vec = [L[0] - C[0], L[1] - C[1]];
  const bq = w[0] * u[0] + w[1] * u[1];
  const t = -bq - Math.sqrt(bq * bq - (w[0] ** 2 + w[1] ** 2 - r * r));
  const a: Vec = [L[0] + u[0] * t, L[1] + u[1] * t];
  return `M${a[0]} ${a[1]}A${r} ${r} 0 0 1 ${24 - a[0]} ${a[1]}`;
}

/** The outline, the tip softened: the sides stop 1.75 short of the vertex and a cubic (handles 0.8) turns them. */
function sliceD(): string {
  const reach = 1.75;
  const u = [(TIP[0] - RT[0]) / side, (TIP[1] - RT[1]) / side] as const;
  const a: Vec = [TIP[0] - u[0] * reach, TIP[1] - u[1] * reach];
  const b: Vec = [24 - a[0], a[1]];
  const h = (q: Vec): Vec => [q[0] + (TIP[0] - q[0]) * 0.8, q[1] + (TIP[1] - q[1]) * 0.8];
  const [ha, hb] = [h(a), h(b)];
  return `M${L[0]} ${L[1]}A${R} ${R} 0 0 1 ${RT[0]} ${RT[1]}L${a[0]} ${a[1]}C${ha[0]} ${ha[1]} ${hb[0]} ${hb[1]} ${b[0]} ${b[1]}Z`;
}

/**
 * Pizza: a slice, point down, with a curved band of crust across the top and pepperoni dots on the cheese (three
 * at 24px, one below). Solid: the slice fills, the crust's inner edge and the dots are cut out.
 */
export default defineIcon({
  id: 'pizza',
  tier: 'rich',
  tags: ['slice', 'pepperoni', 'italian', 'fast food', 'delivery', 'cheese'],
  category: 'food',
  solid: true,
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    const toppings = stroke / s(1) < 1.6 ? TOPPINGS : [TOPPING_16];
    return {
      slice: part([path(T(sliceD()), { fill: true }), path(T(innerArc()), { knock: true })]),
      toppings: part(toppings.map((c) => dot(p(...c), undefined, { knock: true }))),
    };
  },
});
