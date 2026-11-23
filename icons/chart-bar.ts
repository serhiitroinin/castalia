import { defineIcon, line, part, polyline } from '@castalia/dsl';

const bars = ['bar-low', 'bar-mid', 'bar-high'] as const;

/**
 * Bar chart: open L axis and three ascending bars drawn bottom-up, so the signature lands on the
 * squared top of the tallest bar. Each bar is its own part so `reveal` can stagger them left to right.
 */
export default defineIcon({
  id: 'chart-bar',
  tier: 'standard',
  tags: ['analytics', 'statistics', 'graph', 'report', 'metrics'],
  category: 'data',
  parts: ({ p, r }) => ({
    axis: part(polyline([p(3.75, 3.75), [...p(3.75, 20.25), r.inner], p(20.25, 20.25)])),
    'bar-low': part(line(p(9.75, 17.25), p(9.75, 12.75), { direction: 'as-authored' })),
    'bar-mid': part(line(p(14.25, 17.25), p(14.25, 8.25), { direction: 'as-authored' })),
    'bar-high': part(line(p(18.75, 17.25), p(18.75, 3.75), { direction: 'as-authored' })),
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
