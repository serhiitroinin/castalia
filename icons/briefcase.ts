import { defineIcon, dot, line, part, polygon, polyline, type Ctx } from '@castalia/dsl';
import { CASE } from './briefcase-medical.ts';

/** The lid seam's height and the clasp on it (UI units, centrelines). */
const SEAM = 12.75;
const CLASP = { r: 2 } as const;

/**
 * Briefcase: briefcase-medical's case and squared handle, no cross. A lid seam across the upper third with,
 * from 20px, a round clasp on it in the middle (at 16 the seam alone). Solid: the case filled, seam and clasp cut out.
 */
export default defineIcon({
  id: 'briefcase',
  tier: 'rich',
  solid: true,
  tags: ['work', 'business', 'job', 'office', 'portfolio', 'career'],
  category: 'commerce',
  parts: (ctx: Ctx) => {
    const { p, s, solid } = ctx;
    const { l, r, t, b, reach } = CASE;
    const cut = solid ? { knock: true } : {};
    return {
      case: part([
        polygon(
          [[...p(l, t), s(reach)], [...p(r, t), s(reach)], [...p(r, b), s(reach)], [...p(l, b), s(reach)]],
          solid ? { fill: true } : {},
        ),
        polyline([p(9, t), [...p(9, 3), s(1.2)], [...p(15, 3), s(1.2)], p(15, t)]),
      ]),
      seam: part(
        [
          line(p(l, SEAM), p(r, SEAM), cut),
          dot(p(12, SEAM), s(CLASP.r), { ...cut, min: 20 }),
        ],
        { origin: p(12, SEAM) },
      ),
    };
  },
});
