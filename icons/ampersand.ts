import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * The ampersand as one stroke (UI units): from the tail at the bottom right, a straight diagonal up into the
 * small top loop, round the loop clockwise, down across the diagonal into the wide lower bowl, round the bowl and
 * up to the right, ending in a short rising stroke level with the loop's foot.
 */
const AMPERSAND =
  'M19.25 20.75L10.25 10.75C8.75 9.1 8 8 8 6.75C8 4.9 9.4 3.25 11.25 3.25C13.1 3.25 14.25 4.6 14.25 6.4' +
  'C14.25 8.4 12.6 9.6 10.6 10.9L8.6 12.2C6.4 13.65 5 15 5 17.25C5 19.6 6.9 21 9.4 21C12.5 21 15.25 19 17.25 15.75L18.25 13.75';

/** Ampersand: "&", drawn as a single continuous stroke. A glyph: no solid. */
export default defineIcon({
  id: 'ampersand',
  tier: 'standard',
  glyph: true,
  tags: ['and', 'symbol', 'plus', 'conjunction', 'join', 'with'],
  category: 'dev',
  parts: ({ p, s }) => ({ ampersand: part([path(transformPath(AMPERSAND, { scale: s(1) }))], { origin: p(12, 12) }) }),
});
