import { container, defineIcon, line, polygon } from '@castalia/dsl';

/**
 * Speech bubble: a landscape bubble with upright walls and a tail dropped from the bottom edge near
 * the left to the live-area floor, so it reads as a tail, not a notch, and the bubble keeps its
 * rounded bottom-left corner. Edges and message lines sit on the 16px pixel grid, one clear pixel
 * row between each; the lines are short (6 and 3), so the interior stays open and the top line ends
 * well clear of the signature cut. Solid: filled bubble only.
 */
export default defineIcon({
  id: 'chat',
  tier: 'standard',
  tags: ['message', 'comment', 'conversation', 'bubble'],
  category: 'communication',
  solid: true,
  parts: ({ p, r, solid }) => ({
    bubble: container(
      polygon(
        [
          [...p(3.75, 3.75), r.outer],
          [...p(20.25, 3.75), r.outer],
          [...p(20.25, 17.25), r.outer],
          [...p(11.25, 17.25), r.detail],
          [...p(6.75, 21.125), r.detail],
          [...p(6.75, 17.25), r.detail],
          [...p(3.75, 17.25), r.outer],
        ],
        { fill: true, gap: { at: p(16.5, 3.75), mode: 'break', priority: 1 } },
      ),
      // The tail is a feature: it holds the bottom-left, so the `corner` variant leaves it alone.
      { keep: [3, 4, 5] },
    ),
    ...(solid
      ? {}
      : {
          text: [line(p(8.25, 8.25), p(14.25, 8.25)), line(p(8.25, 12.75), p(11.25, 12.75))],
        }),
  }),
});
