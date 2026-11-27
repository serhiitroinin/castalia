import { defineIcon, part, polygon, polyline, type Ctx } from '@castalia/dsl';
import { medicalCross } from './cross-medical.ts';

/** The kit box (UI units, centrelines): a near-square squircle, deeper than briefcase-medical's case. */
export const KIT = { l: 3.25, r: 20.75, t: 7, b: 21, reach: 5 } as const;

/** Cross reach per stroke `k`: a stroke and a half of ink clear of the lid at every size. */
const crossReach = (k: number): number => (k > 2 ? 2.75 : k > 1.6 ? 3.5 : 4);

/**
 * First-aid-kit: a deep squircle box (corner reach 5) with a round-shouldered handle on the lid, and
 * cross-medical's mark in the middle: hollow at 24 (reach 4, arm half-width 1.5), two crossed strokes at 20 and
 * 16 where a hollow arm would close up. No solid.
 */
export default defineIcon({
  id: 'first-aid-kit',
  tier: 'standard',
  tags: ['medkit', 'first aid', 'emergency', 'medical', 'kit', 'health'],
  category: 'health',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const { l, r, t, b, reach } = KIT;
    const cy = (t + b) / 2;
    const k = stroke / s(1);
    return {
      box: part([
        polygon([[...p(l, t), s(reach)], [...p(r, t), s(reach)], [...p(r, b), s(reach)], [...p(l, b), s(reach)]]),
        polyline([p(8.5, t), [...p(8.5, 2.5), s(2)], [...p(15.5, 2.5), s(2)], p(15.5, t)]),
      ]),
      cross: part(medicalCross(ctx, [12, cy], crossReach(k), { half: 1.5 }), { origin: p(12, cy) }),
    };
  },
});
