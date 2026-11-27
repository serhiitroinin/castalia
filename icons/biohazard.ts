import { circle, defineIcon, dot, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';

/** Stroke in UI units (2.25 at 16, 1.8 at 20, 1.5 at 24). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

const f = (v: number): string => String(Math.round(v * 1000) / 1000);
const rad = (d: number): number => (d * Math.PI) / 180;
const dist = (a: Vec, b: Vec): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Bearings of the three crescents (degrees, 0 = east, clockwise): straight up, lower right, lower left. */
const BEARINGS = [-90, 30, 150] as const;

/**
 * The symbol (UI units, centrelines), round (12, 12), after the standard construction: each crescent is a disc of
 * radius `R` at `D` from the centre, so the three discs overlap across the middle, bitten on its outer side by a
 * mouth circle `m` at `M`, so it opens outward. The outline is the edge of the three crescents together, with the
 * hub, a ring of radius `hub`, as the hole in the middle. From 20 the band, a ring of radius `band`, shows across each
 * mouth and stops a stroke short of the crescent edges. At 16 the hub is a dot and the band goes: there is no room
 * for a stroke of air either side of it.
 */
const SIZES = {
  ui: { D: 4.25, R: 5.25, M: 8.75, m: 2.75, hub: 1.5, band: 6.5 },
  ui16: { D: 4.5, R: 5, M: 9.25, m: 3.5, hub: 0, band: 0 },
} as const;

/** The solid's mouths open this much wider (UI units), so a filled crescent keeps air between its horns. */
const SOLID_BITE = 1.25;

interface Circ {
  readonly c: Vec;
  readonly r: number;
}

/** Where two circles cross: the two points, the first one clockwise of the line from `a` to `b` as seen from `a`. */
function crossings(a: Circ, b: Circ): [Vec, Vec] {
  const d = dist(a.c, b.c);
  const x = (d * d + a.r * a.r - b.r * b.r) / (2 * d);
  const h = Math.sqrt(a.r * a.r - x * x);
  const u: Vec = [(b.c[0] - a.c[0]) / d, (b.c[1] - a.c[1]) / d];
  const m: Vec = [a.c[0] + u[0] * x, a.c[1] + u[1] * x];
  return [
    [m[0] - u[1] * h, m[1] + u[0] * h],
    [m[0] + u[1] * h, m[1] - u[0] * h],
  ];
}

/** Runs of a circle that stay clear of `hidden` (sampled every half degree), as arc path data (UI units). */
function visibleArcs({ c, r }: Circ, hidden: (q: Vec) => boolean): string {
  const N = 720;
  const at = (i: number): Vec => [c[0] + r * Math.cos(rad(i / 2)), c[1] + r * Math.sin(rad(i / 2))];
  const show = Array.from({ length: N }, (_, i) => !hidden(at(i)));
  if (show.every(Boolean)) return '';
  // Start on a hidden sample so no run wraps past the start.
  const start = show.findIndex((v) => !v);
  const out: string[] = [];
  let run: number[] = [];
  const flush = () => {
    if (run.length > 2) {
      const [a, b] = [run[0]!, run[run.length - 1]!];
      const [p0, p1] = [at(a), at(b)];
      out.push(`M${f(p0[0])} ${f(p0[1])}A${f(r)} ${f(r)} 0 ${(b - a) / 2 > 180 ? 1 : 0} 1 ${f(p1[0])} ${f(p1[1])}`);
    }
    run = [];
  };
  for (let j = 1; j <= N; j++) {
    const i = start + j;
    if (show[i % N]) run.push(i);
    else flush();
  }
  flush();
  return out.join('');
}

/**
 * Biohazard: three crescents opening outward, overlapping round a hub, with the band across their mouths (from 20).
 * Solid: the crescents fill, the hub and band are cut out.
 */
export default defineIcon({
  id: 'biohazard',
  tier: 'standard',
  tags: ['toxic', 'contamination', 'hazard', 'virus', 'quarantine', 'danger'],
  category: 'science',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const k = strokeK(ctx);
    const { D, R, M, m, hub, band } = k > 2 ? SIZES.ui16 : SIZES.ui;
    const C: Vec = [12, 12];
    const off = (d: number, b: number): Vec => [C[0] + d * Math.cos(rad(b)), C[1] + d * Math.sin(rad(b))];
    const T = (d: string, o: Element['options'] = {}) => path(transformPath(d, { scale: s(1) }), o);
    const lobes: Circ[] = BEARINGS.map((b) => ({ c: off(D, b), r: R }));
    const mouths: Circ[] = BEARINGS.map((b) => ({ c: off(M, b), r: m }));
    const inside = (q: Vec, c: Circ, pad = 0): boolean => dist(q, c.c) < c.r + pad;
    /** Inside crescent `j` (lobe less mouth), by `pad` past its edges. */
    const inCrescent = (q: Vec, j: number, pad = 0): boolean => inside(q, lobes[j]!, pad) && !inside(q, mouths[j]!, -pad);
    const others = (i: number) => [0, 1, 2].filter((j) => j !== i);
    const P = (v: Vec): string => `${f(v[0])} ${f(v[1])}`;
    const hubEl = hub ? circle(p(...C), s(hub)) : dot(p(...C), s(1.5));
    if (solid) {
      // Each crescent closed and filled: the disc the long way round between its horns, back along the mouth.
      const bite = m + SOLID_BITE;
      const fills = lobes.map((lobe, i) => {
        const [x1, x2] = crossings(lobe, { c: mouths[i]!.c, r: bite });
        return T(`M${P(x1)}A${f(R)} ${f(R)} 0 1 1 ${P(x2)}A${f(bite)} ${f(bite)} 0 0 0 ${P(x1)}Z`, { fill: true });
      });
      const knocks: Element[] = [hub ? circle(p(...C), s(hub), { knock: true }) : dot(p(...C), s(1.5), { knock: true })];
      if (band) knocks.push(circle(p(...C), s(band), { knock: true }));
      // Each disc's edge cut where it runs across the next crescent, so the three still read as three.
      const seams = lobes.map((lobe, i) => visibleArcs(lobe, (q) => !inCrescent(q, (i + 1) % 3) || inside(q, mouths[i]!)));
      knocks.push(T(seams.join(''), { knock: true }));
      return { crescents: part([...fills, ...knocks], { origin: p(...C) }) };
    }
    // Outline: each crescent as one stroke, its disc's edge outside its mouth, broken where it passes under the next
    // crescent round (clockwise) so the three weave, with a stroke of air either side of the crossing.
    const gap = (k > 2 ? 1.35 : 1.5) * k;
    const edges = lobes.map((lobe, i) =>
      T(visibleArcs(lobe, (q) => inside(q, mouths[i]!) || inside(q, lobes[(i + 1) % 3]!, gap) && !inside(q, mouths[(i + 1) % 3]!))),
    );
    const parts: Record<string, ReturnType<typeof part>> = {
      crescents: part(edges, { origin: p(...C) }),
      hub: part([hubEl]),
    };
    if (band) {
      // The band shows where it is clear of every crescent by a stroke of air.
      parts.band = part([T(visibleArcs({ c: C, r: band }, (q) => [0, 1, 2].some((j) => inCrescent(q, j, gap))))], {
        origin: p(...C),
      });
    }
    return parts;
  },
});
