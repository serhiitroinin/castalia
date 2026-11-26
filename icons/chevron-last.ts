import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { chevronArm, chevronPoints } from './chevron-right.ts';

/** Centreline distance from the chevron's tip to the bar: two strokes at 16px, so the ink gap holds. */
export const barGap = 4.5;

/**
 * `chevron-right` plus a bar as tall as the chevron at its tip side ("skip to end"). The pair is
 * centred as a group. A direction glyph: no solid.
 */
export default defineIcon({
  id: 'chevron-last',
  tier: 'lean',
  glyph: true,
  tags: ['last', 'end', 'skip', 'next', 'jump', 'final'],
  category: 'arrows',
  parts: ({ p }) => {
    const width = chevronArm + barGap;
    const tip = 12 + width / 2 - barGap;
    const bar = tip + barGap;
    return {
      chevron: part([polyline(chevronPoints('right', 1, [tip - chevronArm / 2, 12], 0).map(([x, y]) => p(x, y)))]),
      bar: line(p(bar, 12 - chevronArm), p(bar, 12 + chevronArm)),
    };
  },
});
