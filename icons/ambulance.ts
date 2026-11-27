import { circle, defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';
import { medicalCross } from './cross-medical.ts';

/** Body (UI units, centrelines): the box rear (x 2.75–14.5) and the lower cab with a raked windscreen. */
const BODY = { l: 2.75, box: 14.5, r: 21.25, cab: 9.25, nose: 13, b: 18.25 } as const;
/** Wheel centres, on the floor line. */
const WHEELS = [7, 16.75] as const;

/**
 * Ambulance: a side-on van facing right, a tall box rear carrying cross-medical's mark (two strokes: the box is
 * too small for a hollow cross) and a lower cab with a raked windscreen. The two wheels sit on the floor line,
 * which runs into each wheel at its widest point, so floor and wheels never overlap. No solid.
 */
export default defineIcon({
  id: 'ambulance',
  tier: 'rich',
  tags: ['emergency', 'medical', 'vehicle', 'rescue', 'paramedic', 'hospital'],
  category: 'health',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const { l, box, r, cab, nose, b } = BODY;
    const t = k > 2 ? 3.5 : 4;
    const R = k > 2 ? 2 : 2.25;
    const [w1, w2] = WHEELS;
    const [cy, reach] = k > 2 ? [10.25, 2] : k > 1.6 ? [10.25, 2.5] : [10.25, 3];
    return {
      body: part([
        polyline([
          p(w1 - R, b),
          [...p(l, b), s(2)],
          [...p(l, t), s(2)],
          [...p(box, t), s(1.5)],
          [...p(box, cab), s(1.2)],
          [...p(17.5, cab), s(1.5)],
          [...p(r, nose), s(1.5)],
          [...p(r, b), s(1.2)],
          p(w2 + R, b),
        ]),
        line(p(w1 + R, b), p(w2 - R, b)),
      ]),
      wheels: part([circle(p(w1, b), s(R)), circle(p(w2, b), s(R))]),
      cross: part(medicalCross(ctx, [8.5, cy], reach), { origin: p(8.5, cy) }),
    };
  },
});
