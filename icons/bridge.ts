import { defineIcon, line, part, path } from '@castalia/dsl';

/**
 * Bridge: a suspension bridge. A deck across the full width, two towers standing through it, the main cable sagging
 * between the tower tops and a back stay from each top down to the deck's end. No solid.
 */
export default defineIcon({
  id: 'bridge',
  tier: 'standard',
  tags: ['crossing', 'river', 'suspension', 'landmark', 'road', 'connect'],
  category: 'maps',
  parts: ({ p, s }) => {
    const P = (x: number, y: number) => p(x, y).join(' ');
    return {
      deck: part([line(p(2.75, 15.5), p(21.25, 15.5))]),
      towers: part([line(p(7, 3.5), p(7, 20.5)), line(p(17, 3.5), p(17, 20.5))], { origin: p(12, 15.5) }),
      cables: part(
        [
          path(`M${P(2.75, 15.5)}L${P(7, 3.5)}Q${P(12, 18)} ${P(17, 3.5)}L${P(21.25, 15.5)}`),
        ],
        { origin: p(12, 3.5) },
      ),
    };
  },
});
