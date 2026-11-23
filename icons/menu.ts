import { defineIcon, line, part } from '@castalia/dsl';
import { fadeOut } from './_motion.ts';

/** Menu: three equal bars on pixel rows 6 apart. State: outer bars close on the middle one, which fades (towards `x`). */
export default defineIcon({
  id: 'menu',
  tier: 'lean',
  glyph: true,
  tags: ['hamburger', 'navigation', 'list', 'sidebar', 'more'],
  category: 'navigation',
  parts: ({ p }) => ({
    top: part(line(p(3.875, 5.25), p(20.125, 5.25))),
    middle: part(line(p(3.875, 11.25), p(20.125, 11.25))),
    bottom: part(line(p(3.875, 17.25), p(20.125, 17.25))),
  }),
  motion: {
    recipes: [
      {
        name: 'close',
        trigger: 'state',
        tracks: [
          { part: 'top', property: 'translate', duration: 'sm', easing: 'ease.out', keyframes: [{ at: 0, value: [0, 0] }, { at: 1, value: [0, 3] }] },
          fadeOut('middle'),
          { part: 'bottom', property: 'translate', duration: 'sm', easing: 'ease.out', keyframes: [{ at: 0, value: [0, 0] }, { at: 1, value: [0, -3] }] },
        ],
      },
    ],
  },
});
