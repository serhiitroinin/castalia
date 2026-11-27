import { defineIcon, line, part } from '@castalia/dsl';

/**
 * A stroked capital H (UI units, centrelines): stems at 6.5 and 17.5 on letter-b's cap height (4–20), the bar
 * at the middle. Letter-b's stem sits on the same left line, so B and H read as one face.
 */
const H = { l: 6.5, r: 17.5, t: 4, b: 20 } as const;

/** Heading: a capital H, the heading style. A glyph: no solid. */
export default defineIcon({
  id: 'heading',
  tier: 'lean',
  glyph: true,
  tags: ['title', 'header', 'headline', 'text', 'format', 'h'],
  category: 'text-editing',
  parts: ({ p }) => ({
    letter: part([
      line(p(H.l, H.t), p(H.l, H.b)),
      line(p(H.r, H.t), p(H.r, H.b)),
      line(p(H.l, 12), p(H.r, 12)),
    ]),
  }),
});
