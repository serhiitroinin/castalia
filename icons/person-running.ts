import { circle, defineIcon, part, polyline, type Ctx } from '@castalia/dsl';

type Pt = readonly [number, number];

/**
 * Person-running: a runner leaning forward, drawn as a pictogram skeleton: the head up front, the trunk sloping
 * back to the hip, the arms bent and swinging opposite each other, the front leg lifted at the knee and the back
 * leg pushing off behind. Joints carry a small reach. No solid.
 */
export default defineIcon({
  id: 'person-running',
  tier: 'standard',
  tags: ['run', 'running', 'runner', 'exercise', 'fitness', 'sport', 'jogging'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const R = s(1.5);
    const head: Pt = small ? [16.125, 4.125] : [15.5, 4.5];
    const hr = small ? 1.875 : 2.25;
    const neck: Pt = [13, 8.75];
    const hip: Pt = [10.5, 14];
    const j = (q: Pt): [number, number, number] => [...p(...q), R];
    return {
      head: part([circle(p(...head), s(hr))]),
      body: part([
        polyline([p(19, 10.75), j([16, 12.25]), p(...neck), j([9.5, 9.5]), p(6.5, 12.25)]),
        polyline([p(...neck), p(...hip)]),
        polyline([p(16.5, 21.25), j([15, 16.5]), p(...hip), j([8.5, 18]), p(4, 18.5)]),
      ]),
    };
  },
});
