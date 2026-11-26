import { defineIcon, line, part, path } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { OVERRUN } from './arrow-up.ts';
import { MOVE } from './move-up.ts';

/**
 * Four-way arrows (drag, pan): a cross of move-up's stems, tips at 3.5 and 20.5 on both axes, each end
 * capped with move-up's 3 head. No solid.
 */
export default defineIcon({
  id: 'move',
  tier: 'lean',
  glyph: true,
  tags: ['drag', 'pan', 'reposition', 'four way', 'cross', 'arrows'],
  category: 'arrows',
  parts: ({ p }) => {
    const a = MOVE.tip;
    const b = 24 - MOVE.tip;
    const w = MOVE.wing;
    return {
      arrows: part([
        line(p(12, a + OVERRUN), p(12, b - OVERRUN)),
        line(p(a + OVERRUN, 12), p(b - OVERRUN, 12)),
        // The four heads as one path (lean budget: 4 elements).
        path(
          [
            [[12 - w, a + w], [12, a], [12 + w, a + w]],
            [[12 - w, b - w], [12, b], [12 + w, b - w]],
            [[a + w, 12 - w], [a, 12], [a + w, 12 + w]],
            [[b - w, 12 - w], [b, 12], [b - w, 12 + w]],
          ]
            .map((pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${p(x!, y!).join(' ')}`).join(' '))
            .join(' '),
        ),
      ]),
    };
  },
  motion: { recipes: [pop(['arrows'], 'hover')] },
});
