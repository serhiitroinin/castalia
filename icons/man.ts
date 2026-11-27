import { circle, defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';

/**
 * Man: a standing figure drawn as a pictogram skeleton: a round head; the shoulders a bar with rounded ends
 * dropping into the arms; a short trunk; the hips a second bar dropping into the legs, which stand on the floor.
 * 16px: a smaller head and a lower shoulder bar so the neck keeps a stroke of air. No solid.
 */
export default defineIcon({
  id: 'man',
  tier: 'standard',
  tags: ['person', 'figure', 'male', 'human', 'body', 'restroom'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const [hy, hr, sh, hip, arm, leg, hand] =
      k > 2 ? [4.125, 1.875, 9, 14.25, 6, 9.75, 14.25] : k > 1.6 ? [4.5, 2.1, 9, 14, 6.5, 9.75, 14] : [4.5, 2.25, 9, 14, 6.5, 9.75, 14];
    const R = s(2);
    return {
      head: part([circle(p(12, hy), s(hr))]),
      body: part([
        polyline([p(arm, hand), [...p(arm, sh), R], [...p(24 - arm, sh), R], p(24 - arm, hand)]),
        line(p(12, sh), p(12, hip)),
        polyline([p(leg, 21.25), [...p(leg, hip), R], [...p(24 - leg, hip), R], p(24 - leg, 21.25)]),
      ]),
    };
  },
});
