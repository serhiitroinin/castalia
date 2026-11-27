import { circle, defineIcon, line, part, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Stamp: a rubber stamp, front view: a round knob on a short stem, the wide block, and the printed line under it.
 * No solid.
 */
export default defineIcon({
  id: 'stamp',
  tier: 'standard',
  tags: ['rubber stamp', 'approve', 'seal', 'mark', 'official', 'clone'],
  category: 'tools',
  parts: ({ p, s }) => ({
    stamp: part(
      [
        circle(p(12, 4.75), s(2.75)),
        line(p(12, 7.5), p(12, 12)),
        roundedRect(...p(4, 12), s(16), s(4.5), s(1.5)),
      ],
      { origin: p(12, 16) },
    ),
    print: part([line(p(5, 21), p(19, 21))]),
  }),
  motion: { recipes: [nudge('stamp', [0, 1])] },
});
