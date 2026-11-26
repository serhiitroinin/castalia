import { defineIcon, elementGeometry, geometry as G, part, path, type Ctx, type Vec } from '@castalia/dsl';
import { STAR_C, starShape, starVertices } from './star.ts';

/** Angle between neighbouring rays of the fill: 6° puts a ray on every tip and inner corner of the star. */
const FAN = 6;

/**
 * The star's left half as filled ink, drawn in strokes for the outline variants (contrast's `filledHalf`
 * idea): a fan of rays from the star's centre, one every 6°, each ending on the star's centreline (a ray that would run
 * alongside one of the star's own edges is left out; its neighbours cover for it). Neighbours
 * are under a stroke apart even at the tips (10.5 × 6° ≈ 1.1), so they merge into one fill, and their round
 * caps stay inside the outline's ink. One subpath (out and back along each ray), so the pixel snap sees
 * one shape, not thirty.
 */
function fannedLeft(ctx: Ctx): string {
  const { grid, p, stroke } = ctx;
  const [sp] = elementGeometry(starShape(ctx), grid);
  const L = G.subpathLength(sp!);
  const n = Math.ceil(L / 0.02);
  const ring: Vec[] = Array.from({ length: n }, (_, i) => G.subpathPointAt(sp!, (i / n) * L));
  const c = p(STAR_C[0], STAR_C[1]);
  // Bearing clockwise from up, in degrees 0…360.
  const bearing = (q: Vec): number => ((Math.atan2(q[0] - c[0], -(q[1] - c[1])) * 180) / Math.PI + 360) % 360;
  const angles = ring.map(bearing);
  // The star's straight edges (tip to inner corner), to keep rays off any edge they would run parallel to.
  const v = starVertices(ctx);
  const edges = v.map((a, i) => [a, v[(i + 1) % v.length]!] as const);
  const crowds = (a: Vec, b: Vec): boolean =>
    edges.some(([e0, e1]) => {
      const de = G.norm(G.sub(e1, e0));
      if (Math.abs(G.cross(de, G.norm(G.sub(b, a)))) > Math.sin((5 * Math.PI) / 180)) return false;
      const t0 = G.dot(G.sub(a, e0), de);
      const t1 = G.dot(G.sub(b, e0), de);
      const overlap = Math.min(G.dist(e0, e1), Math.max(t0, t1)) - Math.max(0, Math.min(t0, t1));
      const d = Math.abs(G.cross(de, G.sub(G.lerp(a, b, 0.5), e0)));
      return overlap > 0.5 && d > 0.05 && d < 2 * stroke + 0.1;
    });
  const out: string[] = [`M${G.fmt(c[0])} ${G.fmt(c[1])}`];
  for (let deg = 180; deg <= 360; deg += FAN) {
    const t = deg % 360;
    let hit: Vec | null = null;
    for (let i = 0; i < n && !hit; i++) {
      const a0 = angles[i]!;
      let a1 = angles[(i + 1) % n]!;
      let tt = t;
      if (Math.abs(a1 - a0) > 180) {
        if (a1 < a0) a1 += 360;
        else a1 -= 360;
        if (tt < Math.min(a0, a1)) tt += 360;
      }
      if ((tt - a0) * (tt - a1) <= 0 && a0 !== a1) {
        const k = (tt - a0) / (a1 - a0);
        hit = G.lerp(ring[i]!, ring[(i + 1) % n]!, k);
      }
    }
    if (hit && !crowds(c, hit)) out.push(`L${G.fmt(hit[0])} ${G.fmt(hit[1])}L${G.fmt(c[0])} ${G.fmt(c[1])}`);
  }
  return out.join('');
}

/** The star's left half as a closed shape on the centreline (the solid's fill). */
function leftHalf(ctx: Ctx): string {
  const { grid, p } = ctx;
  const [sp] = elementGeometry(starShape(ctx), grid);
  const [cx] = p(STAR_C[0], STAR_C[1]);
  const right = G.insideIntervals(sp!, (q) => q[0] > cx + 1e-3, 0.01);
  const pieces = G.removeIntervals(sp!, right);
  return pieces.map((x) => `${G.subpathToD(x)}Z`).join('');
}

/**
 * Star-half: the `star` outline with its left half filled (rating: half a star). Outline: the fill is drawn
 * as a fan of overlapping rays from the star's centre. Solid: the same picture with a true fill on the left half.
 */
export default defineIcon({
  id: 'star-half',
  tier: 'standard',
  tags: ['rating', 'half star', 'review', 'score', 'partial', 'favourite'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p, solid } = ctx;
    const o = p(STAR_C[0], STAR_C[1]);
    return {
      star: part([starShape(ctx)], { origin: o }),
      half: part([solid ? path(leftHalf(ctx), { fill: true }) : path(fannedLeft(ctx))], { origin: o }),
    };
  },
});
