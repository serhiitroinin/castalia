import { ZODIAC, wave, zodiacIcon } from './_zodiac.ts';

/**
 * Aquarius ♒: two parallel waves of water, each three soft crests across the full width, 6 apart. The turns
 * are rounded (shared `wave` builder) rather than sharp chevrons.
 */
export default zodiacIcon('zodiac-aquarius', ['aquarius', 'water bearer', 'waves'], () => {
  const { left: l, right: r } = ZODIAC;
  return [wave(9, l, r, 2, 3), wave(15, l, r, 2, 3)];
});
