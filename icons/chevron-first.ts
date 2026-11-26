import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { barGap } from './chevron-last.ts';
import { chevronArm, chevronPoints } from './chevron-right.ts';

/** `chevron-last` mirrored: bar at the left, chevron pointing at it ("back to start"). No solid. */
export default defineIcon({
  id: 'chevron-first',
  tier: 'lean',
  glyph: true,
  tags: ['first', 'start', 'beginning', 'previous', 'jump', 'rewind'],
  category: 'arrows',
  parts: ({ p }) => {
    const width = chevronArm + barGap;
    const tip = 12 - width / 2 + barGap;
    const bar = tip - barGap;
    return {
      chevron: part([polyline(chevronPoints('left', 1, [tip + chevronArm / 2, 12], 0).map(([x, y]) => p(x, y)))]),
      bar: line(p(bar, 12 - chevronArm), p(bar, 12 + chevronArm)),
    };
  },
});
