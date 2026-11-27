import { circle, defineIcon, line, part } from '@castalia/dsl';

/**
 * The generic currency sign ¤ (UI units, centrelines): a ring of radius 5.5 on the centre and four ticks on the
 * diagonals, from the ring out to 9 from the centre, so the sign spans the currency family's cap height.
 */
const R = 5.5;
const OUT = 9;

/** Currency: the generic currency sign. A glyph: no solid. */
export default defineIcon({
  id: 'currency',
  tier: 'standard',
  glyph: true,
  tags: ['money', 'symbol', 'forex', 'exchange', 'price', 'generic'],
  category: 'finance',
  parts: ({ p, s }) => {
    const d = (r: number) => r / Math.SQRT2;
    return {
      ring: part([circle(p(12, 12), s(R))]),
      ticks: part(
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([x, y]) => line(p(12 + x! * d(R), 12 + y! * d(R)), p(12 + x! * d(OUT), 12 + y! * d(OUT)))),
      ),
    };
  },
});
