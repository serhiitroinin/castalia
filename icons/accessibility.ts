import { circle, defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';

/**
 * Accessibility: the universal-access figure: a round head over arms held out level, a short trunk and the legs
 * spread from the hip in an inverted V with a soft crotch. No ring, so it stays a figure. No solid.
 */
export default defineIcon({
  id: 'accessibility',
  tier: 'standard',
  tags: ['a11y', 'accessible', 'disability', 'access', 'inclusive', 'universal'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const [hy, hr, arms, hip] = small ? [4.125, 1.875, 9.375, 14.25] : [4.25, 2.25, 9.25, 14];
    return {
      head: part([circle(p(12, hy), s(hr))]),
      body: part([
        polyline([p(3.5, arms - 1), [...p(9, arms), s(1.5)], [...p(15, arms), s(1.5)], p(20.5, arms - 1)]),
        line(p(12, arms), p(12, hip)),
        polyline([p(7.5, 21.25), [...p(12, hip), s(2)], p(16.5, 21.25)]),
      ]),
    };
  },
});
