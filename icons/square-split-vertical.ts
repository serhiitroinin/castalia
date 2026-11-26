import { defineIcon, line, part, roundedRect } from '@castalia/dsl';

/** square-split-horizontal turned: the same box cut into two rows by one level divider. */
export default defineIcon({
  id: 'square-split-vertical',
  tier: 'lean',
  tags: ['split', 'rows', 'divide', 'halves', 'layout', 'panel'],
  category: 'layout',
  parts: ({ p, s }) => ({
    box: part([roundedRect(...p(3.5, 3.5), s(17), s(17), s(4.5))]),
    divider: part([line(p(3.5, 12), p(20.5, 12))]),
  }),
});
