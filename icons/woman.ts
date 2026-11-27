import { circle, defineIcon, line, part, polygon, polyline, type Ctx } from '@castalia/dsl';

/**
 * Woman: man's pictogram skeleton (the same head, the shoulder bar dropping into the arms, the same trunk and
 * legs, the same sizes per pixel size) with a skirt in place of the hip bar: a soft triangle hung from the foot of
 * the trunk (11.5), flaring to a hem 8 wide at 16.75; man's legs (9.75 and 14.25) drop from the
 * hem to the floor. No solid.
 */
export default defineIcon({
  id: 'woman',
  tier: 'standard',
  tags: ['person', 'figure', 'female', 'human', 'body', 'restroom'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    // man.ts's per-size head, shoulder bar, arms and leg line (it exports none; copied).
    const [hy, hr, sh, arm, leg, hand] =
      k > 2 ? [4.125, 1.875, 9, 6, 9.75, 14.25] : k > 1.6 ? [4.5, 2.1, 9, 6.5, 9.75, 14] : [4.5, 2.25, 9, 6.5, 9.75, 14];
    const R = s(2);
    const waist = 11.5;
    const hem = 16.75;
    return {
      head: part([circle(p(12, hy), s(hr))]),
      body: part([
        polyline([p(arm, hand), [...p(arm, sh), R], [...p(24 - arm, sh), R], p(24 - arm, hand)]),
        line(p(12, sh), p(12, waist)),
        polygon([[...p(12, waist), s(1.5)], [...p(16, hem), s(1.5)], [...p(8, hem), s(1.5)]]),
        line(p(leg, hem), p(leg, 21.25)),
        line(p(24 - leg, hem), p(24 - leg, 21.25)),
      ]),
    };
  },
});
