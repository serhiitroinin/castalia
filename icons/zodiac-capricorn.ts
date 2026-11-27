import { ZODIAC, zodiacIcon } from './_zodiac.ts';

/**
 * Capricorn ♑: the sea-goat in one stroke. A small hook on the top left drops into a V, climbs the second arm
 * over a round crown and falls down the right side into a loop (the fish tail) that crosses back over the
 * stem and trails off low to the left.
 */
export default zodiacIcon('zodiac-capricorn', ['capricorn', 'goat'], () => {
  const { left: l, top: t } = ZODIAC;
  return `M${l} ${t + 1.25}Q${l + 1.25} ${t} ${l + 1.75} ${t + 1.75}L8.25 16.75L11.25 ${t + 3}A2.25 2.25 0 0 1 15.25 ${t + 3}V15.25C15.25 11.75 19.75 11.75 19.75 15.25C19.75 18.5 15.5 20.25 11.75 18.75`;
});
