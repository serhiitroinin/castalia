import { defineIcon, line, part, polyline, roundedRect } from '@castalia/dsl';
import { chevronPoints } from './chevron-right.ts';

/** chevron-down at this scale: arms 2.5 across, 2.5 deep. */
const K = 2.5 / 4.5;

/**
 * A select field: a landscape squircle box (18 × 13, reach 4.5) with chevron-down at its right end,
 * a stroke clear of the wall at every size, and a short value line on the left from 24px.
 * Solid: filled box, chevron and line cut out.
 */
export default defineIcon({
  id: 'select',
  tier: 'standard',
  tags: ['dropdown', 'combobox', 'picker', 'choose', 'menu', 'input'],
  category: 'arrows',
  solid: true,
  parts: ({ p, s, stroke }) => {
    const st = stroke / s(1);
    const cx = 21 - 2 * st - 2.5;
    return {
      box: part([roundedRect(...p(3, 5.5), s(18), s(13), s(4.5), { fill: true })]),
      chevron: part([polyline(chevronPoints('down', K, [cx, 12]).map(([x, y]) => p(x, y)), { knock: true })]),
      value: part([line(p(6.5, 12), p(9.5, 12), { knock: true, min: 24 })]),
    };
  },
});
