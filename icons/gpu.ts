import { circle, defineIcon, dot, line, part, polyline, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The graphics card (UI units, centrelines), front view: the mounting bracket is an upright (2.75–20) on
 * the live area's left edge, and the board runs from it across to the right edge (3.75–17.25, reach 3.5 on
 * its free corners). One big fan sits in the middle of the board, its radius set by the stroke so it
 * keeps a two-stroke margin top and bottom (3.75 at 24, 2.25 at 16); from 20 a hub dot marks its centre.
 * The edge connector is a squared tab stepping down out of the board's floor (one outline with it), right
 * of the bracket, to the live area's floor.
 */
export const GPU = { bracket: 2.75, r: 21.25, t: 3.75, b: 17.25, reach: 3.5, tab: { l: 7.5, r: 15.5, y: 20.5, reach: 1.2 } } as const;

/** GPU: a bracket, and a board with one fan and its edge connector tab. No solid. */
export default defineIcon({
  id: 'gpu',
  tier: 'standard',
  tags: ['graphics card', 'video card', 'hardware', 'gaming', 'rendering', 'computer'],
  category: 'devices',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { bracket, r, t, b, reach, tab } = GPU;
    const cy = (t + b) / 2;
    const cx = (bracket + r) / 2 + 0.75;
    const fr = Math.min(3.75, (b - t) / 2 - 2 * k);
    return {
      bracket: part([line(p(bracket, 2.75), p(bracket, 20))]),
      board: part([
        polyline([
          p(bracket, t),
          [...p(r, t), s(reach)],
          [...p(r, b), s(reach)],
          [...p(tab.r, b), s(tab.reach)],
          [...p(tab.r, tab.y), s(tab.reach)],
          [...p(tab.l, tab.y), s(tab.reach)],
          [...p(tab.l, b), s(tab.reach)],
          p(bracket, b),
        ]),
      ]),
      fan: part([circle(p(cx, cy), s(fr)), dot(p(cx, cy), undefined, { min: 20 })], { origin: p(cx, cy) }),
    };
  },
});
