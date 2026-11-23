import { container, defineIcon, line, part, polyline } from '@castalia/dsl';

/** Bar chart: L axis (a container, so `corner` sharpens its origin) and three bars drawn bottom-up. */
export default defineIcon({
  id: 'chart-bar',
  tier: 'standard',
  tags: ['analytics', 'statistics', 'graph', 'report', 'metrics'],
  category: 'data',
  parts: ({ p, r }) => ({
    axis: container(polyline([p(3.75, 3.75), [...p(3.75, 20.25), r.inner], p(20.25, 20.25)])),
    bars: part([
      line(p(8.25, 16.5), p(8.25, 12.75), { direction: 'as-authored' }),
      line(p(12.75, 16.5), p(12.75, 6.75), { direction: 'as-authored' }),
      line(p(17.25, 16.5), p(17.25, 9.75), { direction: 'as-authored' }),
    ]),
  }),
});
