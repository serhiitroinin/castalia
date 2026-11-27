import { defineIcon, line, part, polygon, polyline, type Ctx } from '@castalia/dsl';
import { medicalCross } from './cross-medical.ts';

/** The case (UI units, centrelines): landscape, shallower than first-aid-kit's box, with tighter corners. */
export const CASE = { l: 2.75, r: 21.25, t: 7.5, b: 20.25, reach: 3.5 } as const;

/** Cross reach per stroke `k`, a stroke and a half of ink clear of the lid and floor. */
const crossReach = (k: number): number => (k > 2 ? 2 : k > 1.6 ? 2.75 : 3.25);

/**
 * Briefcase-medical: a landscape case (corner reach 3.5) with a squared handle, cross-medical's mark in the middle
 * (two strokes: the case is too shallow for a hollow cross) and, from 24px, the two straps that make it a
 * doctor's bag rather than a kit. No solid.
 */
export default defineIcon({
  id: 'briefcase-medical',
  tier: 'rich',
  tags: ['doctor', 'medical bag', 'medicine', 'first aid', 'case', 'health'],
  category: 'health',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const { l, r, t, b, reach } = CASE;
    const cy = (t + b) / 2;
    return {
      case: part([
        polygon([[...p(l, t), s(reach)], [...p(r, t), s(reach)], [...p(r, b), s(reach)], [...p(l, b), s(reach)]]),
        polyline([p(9, t), [...p(9, 3), s(1.2)], [...p(15, 3), s(1.2)], p(15, t)]),
        line(p(7, t), p(7, b), { min: 24 }),
        line(p(17, t), p(17, b), { min: 24 }),
      ]),
      cross: part(medicalCross(ctx, [12, cy], crossReach(stroke / s(1))), { origin: p(12, cy) }),
    };
  },
});
