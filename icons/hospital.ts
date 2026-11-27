import { defineIcon, dot, line, part, polyline, type Ctx } from '@castalia/dsl';
import { medicalCross } from './cross-medical.ts';

/** Ground line and the block's walls (UI units, centrelines). */
const GROUND = 21.25;
const BLOCK = { l: 4.25, r: 19.75, t: 2.75 } as const;

/**
 * Hospital: a building block standing on the ground line (building-complex's ground and soft roof corners), with
 * cross-medical's mark high on the facade (hollow at 24, strokes below), a round-topped entrance on the ground
 * and, from 24px, a window dot either side. No solid.
 */
export default defineIcon({
  id: 'hospital',
  tier: 'rich',
  tags: ['clinic', 'medical', 'building', 'emergency', 'health', 'healthcare'],
  category: 'health',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const { l, r, t } = BLOCK;
    const [cy, reach] = k > 2 ? [9.5, 2.25] : k > 1.6 ? [9.25, 2.75] : [9, 3.5];
    return {
      building: part([
        polyline([p(l, GROUND), [...p(l, t), s(2)], [...p(r, t), s(2)], p(r, GROUND)]),
        line(p(2.5, GROUND), p(21.5, GROUND)),
        polyline([p(9.5, GROUND), [...p(9.5, 16.5), s(2)], [...p(14.5, 16.5), s(2)], p(14.5, GROUND)]),
      ]),
      windows: part([dot(p(7.25, 17), undefined, { min: 24 }), dot(p(16.75, 17), undefined, { min: 24 })]),
      cross: part(medicalCross(ctx, [12, cy], reach, { half: 1.5 }), { origin: p(12, cy) }),
    };
  },
});
