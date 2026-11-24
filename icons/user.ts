import { circle, defineIcon, path } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Person: head and shoulders. The sides rise straight for 0.75 from the base, then turn through two
 * tight shoulder arcs (r 3) into one flat crown arc. The ends stand on a short straight foot instead
 * of tapering out of an arc, and the squared right terminal sits on a crisp vertical. A longer foot
 * turns into lucide's user (a v-2 plus a quarter arc). The sides sit on
 * pixel columns 5.25 / 18.75 and the base on row 20.25, so the bust is no wider than the head can
 * carry. Head r 3.75 on row 7.5 has both edges on pixel rows and leaves an exact 1.5 neck gap to
 * the crown (14.5). Solid: both filled.
 */
const V = { x0: 5.25, base: 20.25, stub: 0.75, crown: 14.5, rs: 3, hy: 7.5, hr: 3.75 } as const;

export default defineIcon({
  id: 'user',
  tier: 'lean',
  tags: ['person', 'account', 'profile', 'avatar', 'member'],
  category: 'people',
  solid: true,
  parts: ({ p, s, solid }) => {
    const n = (v: number): number => s(v);
    const { x0, base, stub, crown, rs } = V;
    const sb = base - stub; // the sides rise straight from the base to here, then the shoulders turn
    // Crown circle (centre on x 12) internally tangent to both shoulder circles.
    const dx = 12 - (x0 + rs);
    const dy0 = crown - sb; // crown centre y = crown + Rt; shoulder centre y = sb
    // dx² + (crown + Rt − sb)² = (Rt − rs)²  →  solve for Rt
    const Rt = (dx * dx + dy0 * dy0 - rs * rs) / (-2 * dy0 - 2 * rs);
    const cy = crown + Rt;
    const k = Rt / (Rt - rs);
    const tx = 12 - dx * k;
    const ty = cy + (sb - cy) * k;
    const pt = (x: number, y: number): string => `${n(x)} ${n(y)}`;
    const body =
      `M${pt(x0, base)}L${pt(x0, sb)}A${n(rs)} ${n(rs)} 0 0 1 ${pt(tx, ty)}` +
      `A${n(Rt)} ${n(Rt)} 0 0 1 ${pt(24 - tx, ty)}` +
      `A${n(rs)} ${n(rs)} 0 0 1 ${pt(24 - x0, sb)}L${pt(24 - x0, base)}` +
      (solid ? 'Z' : '');
    return {
      head: circle(p(12, V.hy), s(V.hr), { fill: true }),
      body: path(body, { fill: true, gap: { at: p(17.875, 17.375), mode: 'break' } }),
    };
  },
  motion: { recipes: [pop(['head', 'body'], 'state', 'select', 40)] },
});
