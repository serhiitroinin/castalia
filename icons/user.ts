import { circle, defineIcon, path } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Person: head and shoulders. The shoulders are two tight arcs (r 4.5) that rise vertically from
 * the base and roll into one flat crown arc, so the bust reads broad and solid at 16px instead
 * of as a thin semicircle. Head r 4 leaves a 1.5 neck gap. Ends sit on row 20.25 and columns
 * 3.75 / 20.25; the crown is on row 14.25 (pixel grid). Solid: both filled.
 */
export default defineIcon({
  id: 'user',
  tier: 'lean',
  tags: ['person', 'account', 'profile', 'avatar', 'member'],
  category: 'people',
  solid: true,
  parts: ({ p, s, solid }) => {
    const n = (v: number): number => s(v);
    const x0 = 3.75;
    const base = 20.25;
    const crown = 14.25;
    const rs = 4.5;
    // Crown circle (centre on x 12) internally tangent to both shoulder circles.
    const dx = 12 - (x0 + rs);
    const dy0 = crown - base; // crown centre y = crown + Rt; shoulder centre y = base
    // dx² + (crown + Rt − base)² = (Rt − rs)²  →  solve for Rt
    const Rt = (dx * dx + dy0 * dy0 - rs * rs) / (-2 * dy0 - 2 * rs);
    const cy = crown + Rt;
    const k = Rt / (Rt - rs);
    const tx = 12 - dx * k;
    const ty = cy + (base - cy) * k;
    const pt = (x: number, y: number): string => `${n(x)} ${n(y)}`;
    const body =
      `M${pt(x0, base)}A${n(rs)} ${n(rs)} 0 0 1 ${pt(tx, ty)}` +
      `A${n(Rt)} ${n(Rt)} 0 0 1 ${pt(24 - tx, ty)}` +
      `A${n(rs)} ${n(rs)} 0 0 1 ${pt(24 - x0, base)}` +
      (solid ? 'Z' : '');
    return {
      head: circle(p(12, 7), s(4), { fill: true }),
      body: path(body, { fill: true, gap: { at: p(17.5, 15), mode: 'break' } }),
    };
  },
  motion: { recipes: [pop(['head', 'body'], 'state', 'select', 40)] },
});
