import { container, defineIcon, line, polygon } from '@castalia/dsl';

/** Speech bubble with a bottom-left tail and two text lines. Solid: filled bubble only. */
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
          [...p(3.5, 4.5), r.outer],
          [...p(20.5, 4.5), r.outer],
          [...p(20.5, 17), r.outer],
          [...p(8.5, 17), r.detail],
          [...p(3.5, 19.75), r.detail],
        ],
        { fill: true, gap: { at: p(16.5, 4.5), mode: 'break', priority: 1 } },
      ),
      // The tail is a feature: it holds the bottom-left corner, so `corner` leaves it alone.
      { keep: [3, 4] },
    ),
    ...(solid
      ? {}
      : {
          text: [line(p(8, 9), p(16, 9)), line(p(8, 12.75), p(13, 12.75))],
        }),
  }),
});
