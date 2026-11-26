import { circle, defineIcon, part, polyline } from '@castalia/dsl';
import { chevronPoints } from './chevron-right.ts';

/**
 * Chevron scale inside the ring: 0.8 keeps the arm ends (4.0 from the centre) at least a stroke
 * clear of the ring at 16px, like circle-plus's arm 4.
 */
export const circleChevronScale = 0.8;

/** Same ring as `circle-plus` with `chevron-right` scaled to fit. Solid: filled disc, chevron cut out. */
export default defineIcon({
  id: 'circle-chevron-right',
  tier: 'lean',
  tags: ['next', 'forward', 'navigation', 'direction', 'circle', 'button'],
  category: 'arrows',
  solid: true,
  parts: ({ p, s, hw }) => ({
    ring: part([circle(p(12, 12), s(10) - hw, { fill: true })]),
    chevron: part([polyline(chevronPoints('right', circleChevronScale).map(([x, y]) => p(x, y)), { knock: true })]),
  }),
});
