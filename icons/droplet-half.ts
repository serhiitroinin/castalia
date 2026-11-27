import { defineIcon, elementGeometry, geometry as G, part, path, type Ctx, type Vec } from '@castalia/dsl';
import { dropShape } from './droplet.ts';

/** droplet's drop (UI units): bulb centre, bulb radius, tip. */
const BULB = [12, 14.75] as const;
const R = 6;
const TIP = 3;

/** Angle between neighbouring rays (star-half's fan): wider than the 5° the gap check treats as parallel. */
const FAN = 6;

/**
 * The drop's right half as filled ink, drawn in strokes (star-half's fan): rays from the bulb's centre, one every
 * 6° from straight up (the tip) round to straight down (the floor), each ending on the drop's centreline so its
 * round cap stays inside the outline's ink. Neighbours stay under a stroke apart even at the tip
 * (11.75 × 6° ≈ 1.2), so they merge into one fill. One subpath (out and back along each ray), so the pixel snap
 * sees one shape.
 */
function rightHalf(ctx: Ctx): string {
  const { grid, p } = ctx;
  const [sp] = elementGeometry(dropShape(ctx, BULB, R, TIP), grid);
  const L = G.subpathLength(sp!);
  const n = Math.ceil(L / 0.02);
  const ring: Vec[] = Array.from({ length: n }, (_, i) => G.subpathPointAt(sp!, (i / n) * L));
  const c = p(BULB[0], BULB[1]);
  // Bearing clockwise from up, in degrees 0…360.
  const bearing = (q: Vec): number => ((Math.atan2(q[0] - c[0], -(q[1] - c[1])) * 180) / Math.PI + 360) % 360;
  const angles = ring.map(bearing);
  const out: string[] = [`M${G.fmt(c[0])} ${G.fmt(c[1])}`];
  for (let t = 0; t <= 180; t += FAN) {
    let hit: Vec | null = null;
    for (let i = 0; i < n && !hit; i++) {
      let a0 = angles[i]!;
      let a1 = angles[(i + 1) % n]!;
      if (Math.abs(a1 - a0) > 180) {
        if (a0 > 180) a0 -= 360;
        if (a1 > 180) a1 -= 360;
      }
      if ((t - a0) * (t - a1) <= 0 && a0 !== a1) hit = G.lerp(ring[i]!, ring[(i + 1) % n]!, (t - a0) / (a1 - a0));
    }
    if (hit) out.push(`L${G.fmt(hit[0])} ${G.fmt(hit[1])}L${G.fmt(c[0])} ${G.fmt(c[1])}`);
  }
  return out.join('');
}

/**
 * Droplet-half: droplet's drop with its right half filled (contrast, ink level, half opacity). Outline only: the
 * fill is drawn as a fan of rays. No solid; the highlight is dropped, the fill already says it.
 */
export default defineIcon({
  id: 'droplet-half',
  tier: 'standard',
  tags: ['contrast', 'ink', 'opacity', 'half', 'color', 'liquid'],
  category: 'nature',
  parts: (ctx) => ({
    drop: part([dropShape(ctx, BULB, R, TIP)], { origin: ctx.p(12, 12) }),
    half: part([path(rightHalf(ctx))], { origin: ctx.p(12, 12) }),
  }),
});
