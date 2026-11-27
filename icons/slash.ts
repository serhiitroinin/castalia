import { defineIcon, line, part } from '@castalia/dsl';

/**
 * The solidus "/" (UI units, centrelines): one stroke the full live height, 2.75–21.25, leaning 7 across (x 15.5 at
 * the top, 8.5 at the foot): steeper than percent's and equal-not's slash, as a typeset solidus stands, so it reads
 * as the character and not as a diagonal of the square.
 */
const SLASH = { top: [15.5, 2.75], foot: [8.5, 21.25] } as const;

/** Slash: a single forward slash, the solidus (divide, or, path separator). A glyph: no solid. */
export default defineIcon({
  id: 'slash',
  tier: 'lean',
  glyph: true,
  tags: ['forward slash', 'solidus', 'divide', 'separator', 'or', 'path'],
  category: 'text-editing',
  parts: ({ p }) => ({ slash: part([line(p(...SLASH.top), p(...SLASH.foot))]) }),
});
