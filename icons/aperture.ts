import { circle, defineIcon, part, path, type Ctx, type Vec } from '@castalia/dsl';

/** Iris opening: a hexagon of circumradius 4.75 (a pentagon of 5.25 at 16, so its counter stays open under the thicker stroke). */
const irisR = (k: number): number => (k > 2 ? 5.25 : 4.75);
/** Six blades at 20/24; five at 16, where six close the gaps between blade and ring. */
const blades = (k: number): number => (k > 2 ? 5 : 6);
/** Blades bow by this much (UI units) off the straight line, outward, so they meet the ring nearer square-on. */
const BOW = -1;

/**
 * Camera aperture: circle-plus's ring with a six-blade iris. Each blade is one stroke: a side of the
 * hexagonal opening that carries on past its corner out to the ring, and bows gently so
 * the blades read as curved leaves turning together. No solid.
 */
export default defineIcon({
  id: 'aperture',
  tier: 'standard',
  tags: ['camera', 'lens', 'iris', 'shutter', 'photo', 'exposure'],
  category: 'media',
  parts: ({ p, s, hw, stroke }: Ctx) => {
    const ringR = 10 - hw / s(1);
    const R = irisR(stroke / s(1));
    const n = blades(stroke / s(1));
    const V: Vec[] = Array.from({ length: n }, (_, i) => {
      const a = ((i * (360 / n) - 90) * Math.PI) / 180;
      return [12 + R * Math.cos(a), 12 + R * Math.sin(a)];
    });
    const leaves = V.map((v, i) => {
      const prev = V[(i + n - 1) % n]!;
      const dx = v[0] - prev[0];
      const dy = v[1] - prev[1];
      const len = Math.hypot(dx, dy);
      const ux = dx / len;
      const uy = dy / len;
      // Distance t along u from v to the ring: |v + t·u − c| = ringR.
      const ox = v[0] - 12;
      const oy = v[1] - 12;
      const b = ox * ux + oy * uy;
      const t = -b + Math.sqrt(b * b - (ox * ox + oy * oy - ringR * ringR));
      const end: Vec = [v[0] + t * ux, v[1] + t * uy];
      // Bow toward the centre-side (right-hand normal of the travel direction).
      const ctrl: Vec = [v[0] + (t / 2) * ux - BOW * uy, v[1] + (t / 2) * uy + BOW * ux];
      const [xp, yp] = p(...prev);
      const [x0, y0] = p(...v);
      const [cx, cy] = p(...ctrl);
      const [x1, y1] = p(...end);
      return path(`M${xp} ${yp}L${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`);
    });
    return {
      ring: part([circle(p(12, 12), s(10) - hw)]),
      iris: part(leaves, { origin: p(12, 12) }),
    };
  },
});
