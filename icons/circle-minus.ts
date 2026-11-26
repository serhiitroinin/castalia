import { circle, defineIcon, line, part } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';

/** Same ring as `circle-plus` with only the horizontal bar. Solid: filled disc, bar cut out. */
export default defineIcon({
  id: 'circle-minus',
  tier: 'lean',
  tags: ['remove', 'minus', 'subtract', 'decrease', 'collapse', 'less'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, hw }) => ({
    ring: part([circle(p(12, 12), s(10) - hw, { fill: true })]),
    mark: part([line(p(12 - markArm, 12), p(12 + markArm, 12), { knock: true })]),
  }),
});
