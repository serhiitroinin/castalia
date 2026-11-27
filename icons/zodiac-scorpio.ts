import { M, ZODIAC, arrowhead, f, mHumps, mLastLeg, zodiacIcon } from './_zodiac.ts';

/**
 * Scorpio ♏: the shared m (three legs, two round humps), its last leg turning on the baseline into the
 * stinger, a short rise up and to the right that ends in an open arrowhead.
 */
export default zodiacIcon('zodiac-scorpio', ['scorpio', 'scorpion'], () => {
  const x = mLastLeg();
  const sh = ZODIAC.top + M.gap / 2;
  const b = ZODIAC.bottom;
  const r = 2;
  const tip: [number, number] = [ZODIAC.right + 0.25, 15];
  return [
    mHumps(b - 2),
    `M${x} ${sh}V${b - r}A${r} ${r} 0 0 0 ${x + r} ${b}L${f(tip[0])} ${f(tip[1])}`,
    arrowhead(tip[0], tip[1], -55, 3),
  ];
});
