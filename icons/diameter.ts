import { circle, defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';

/**
 * The measuring circle shared by diameter and radius (UI units): ink 17 across, centred. The centreline sits
 * half a stroke inside the ink at every size.
 */
export const MEASURE_INK_R = 8.5;

/** The measuring circle's ring for this size. */
export const measureRing = ({ p, s, hw }: Ctx) => circle(p(12, 12), s(MEASURE_INK_R) - hw);

/** At 16px the arrow stops a pixel short of the ring so its heads stay open instead of merging into it. */
const TIP_16 = 3.75;

/**
 * Diameter: the measuring circle with a level dimension arrow across its middle, an open arrow-right head at
 * each end pointing out at the ring, so it reads as "this far across" (not the Ø slash, which reads as ban).
 * From 20px each tip sits on the ring's inner edge, as a dimension arrow lands on what it measures (they touch
 * by construction), wings 2.5. At 16px a shorter arrow with 1.5 wings, clear of the ring. No solid.
 */
export default defineIcon({
  id: 'diameter',
  tier: 'standard',
  tags: ['measure', 'circle', 'width', 'size', 'geometry', 'across'],
  category: 'shapes',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = ctx.stroke / s(1);
    const small = k > 2;
    const tip = small ? TIP_16 : MEASURE_INK_R - k;
    const wing = small ? 1.5 : 2.5;
    const head = (dir: 1 | -1) =>
      polyline([p(12 + dir * (tip - wing), 12 - wing), p(12 + dir * tip, 12), p(12 + dir * (tip - wing), 12 + wing)]);
    return {
      ring: part([measureRing(ctx)]),
      span: part([line(p(12 - tip + 0.5, 12), p(12 + tip - 0.5, 12)), head(-1), head(1)]),
    };
  },
});
