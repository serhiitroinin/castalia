import { defineIcon, line, part, roundedRect } from '@castalia/dsl';

/**
 * A squircle box cut into two columns by one upright divider that runs the full height and meets the
 * frame. The box is 17 × 17 (reach 4.5), a touch inside square-check's 18, so the divider's T-joints
 * keep clear corners. No solid (the concept is outline only).
 */
export default defineIcon({
  id: 'square-split-horizontal',
  tier: 'lean',
  tags: ['split', 'columns', 'divide', 'halves', 'layout', 'panel'],
  category: 'layout',
  parts: ({ p, s }) => ({
    box: part([roundedRect(...p(3.5, 3.5), s(17), s(17), s(4.5))]),
    divider: part([line(p(12, 3.5), p(12, 20.5))]),
  }),
});
