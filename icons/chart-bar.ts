import { container, defineIcon, line, part, polyline } from '@castalia/dsl';

const bars = ['bar-low', 'bar-high', 'bar-mid'] as const;

/**
 * Bar chart: L axis (a container, so `corner` sharpens its origin) and three bars drawn bottom-up.
 * Each bar is its own part so the `reveal` recipe can stagger them left to right.
 */
export default defineIcon({
  id: 'chart-bar',
  tier: 'standard',
  tags: ['analytics', 'statistics', 'graph', 'report', 'metrics'],
  category: 'data',
  parts: ({ p, r }) => ({
    axis: container(polyline([p(3.75, 3.75), [...p(3.75, 20.25), r.inner], p(20.25, 20.25)])),
    'bar-low': part(line(p(9.75, 17.25), p(9.75, 9.75), { direction: 'as-authored' })),
    'bar-high': part(line(p(14.25, 17.25), p(14.25, 3.75), { direction: 'as-authored' })),
    'bar-mid': part(line(p(18.75, 17.25), p(18.75, 6.75), { direction: 'as-authored' })),
  }),
  motion: {
    recipes: [
      {
        name: 'reveal',
        trigger: 'reveal',
        stagger: 90,
        tracks: bars.map((part) => ({
          part,
          property: 'draw' as const,
          duration: 'lg' as const,
          easing: 'ease.out' as const,
          keyframes: [
            { at: 0, value: 0 },
            { at: 1, value: 1 },
          ],
        })),
      },
    ],
  },
});
