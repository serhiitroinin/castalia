import { defineIcon, line, part, polyline } from '@castalia/dsl';

const bars = ['bar-low', 'bar-high', 'bar-mid'] as const;

/**
 * Bar chart: open L axis and three bars drawn bottom-up, tallest in the middle so the silhouette reads
 * as data rather than a signal meter. The signature is the squared top of that tallest bar, the
 * highest end in the drawing. The bars stand on a shared baseline 4.5 above the axis (2 clear
 * pixels at 16px), so the shortest bar never merges into it. The axis baseline sits on 18.75, not
 * the live-area floor, so the open L and the bars balance on the optical centre instead of sinking.
 * Bar ends and the axis corner (r.detail, as tight as the bar caps) land on pixel lines, so nothing
 * smears into a grey row; heights 4.5 / 10.5 / 7.5 step clearly, so they read as data, not a fence.
 * Each bar is its own part so `reveal` can stagger them left to right.
 */
export default defineIcon({
  id: 'chart-bar',
  tier: 'standard',
  tags: ['analytics', 'statistics', 'graph', 'report', 'metrics'],
  category: 'data',
  parts: ({ p, r }) => ({
    axis: part(polyline([p(3.75, 3.75), [...p(3.75, 18.75), r.detail], p(20.25, 18.75)])),
    'bar-low': part(line(p(9.75, 14.25), p(9.75, 9.75), { direction: 'as-authored' })),
    'bar-high': part(line(p(14.25, 14.25), p(14.25, 3.75), { direction: 'as-authored', signature: p(14.25, 3.75) })),
    'bar-mid': part(line(p(18.75, 14.25), p(18.75, 6.75), { direction: 'as-authored' })),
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
