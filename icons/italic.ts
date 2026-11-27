import { defineIcon, line, part } from '@castalia/dsl';

/**
 * A slanted capital I (UI units, centrelines): a stem leaning 1:3 from (14.5, 4.5) to (9.5, 19.5), and two
 * serif bars 7.5 long centred on the stem's ends.
 */
const I = { top: [14.5, 4.5], foot: [9.5, 19.5], bar: 7.5 } as const;

/** Italic: a slanted serif I. A glyph: no solid. */
export default defineIcon({
  id: 'italic',
  tier: 'lean',
  glyph: true,
  tags: ['slant', 'oblique', 'emphasis', 'text', 'format', 'font'],
  category: 'text-editing',
  parts: ({ p }) => {
    const [tx, ty] = I.top;
    const [fx, fy] = I.foot;
    const half = I.bar / 2;
    return {
      letter: part([
        line(p(tx - half, ty), p(tx + half, ty)),
        line(p(tx, ty), p(fx, fy)),
        line(p(fx - half, fy), p(fx + half, fy)),
      ]),
    };
  },
});
