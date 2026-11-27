import { defineIcon, line, part } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { arrowBox } from './square-arrow-right.ts';

/** square-plus with only the level bar (circle-minus's, arm 4). Solid: filled box, bar cut out. */
export default defineIcon({
  id: 'square-minus',
  tier: 'lean',
  tags: ['minus', 'subtract', 'collapse', 'indeterminate', 'checkbox', 'square'],
  category: 'actions',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    return {
      box: arrowBox(ctx),
      mark: part([line(p(12 - markArm, 12), p(12 + markArm, 12), { knock: true })], { origin: p(12, 12) }),
    };
  },
});
