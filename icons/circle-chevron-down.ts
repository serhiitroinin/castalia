import { circle, defineIcon, part, polyline } from '@castalia/dsl';
import { circleChevronScale } from './circle-chevron-right.ts';
import { chevronPoints } from './chevron-right.ts';

/** Same ring as `circle-plus` with `chevron-down` scaled to fit. Solid: filled disc, chevron cut out. */
export default defineIcon({
  id: 'circle-chevron-down',
  tier: 'lean',
  tags: ['expand', 'down', 'navigation', 'direction', 'circle', 'button'],
  category: 'arrows',
  solid: true,
  parts: ({ p, s, hw }) => ({
    ring: part([circle(p(12, 12), s(10) - hw, { fill: true })]),
    chevron: part([polyline(chevronPoints('down', circleChevronScale).map(([x, y]) => p(x, y)), { knock: true })]),
  }),
});
