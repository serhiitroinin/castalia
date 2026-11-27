import { M, ZODIAC, mHumps, mLastLeg, zodiacIcon } from './_zodiac.ts';

/**
 * Virgo ♍: the shared m (three legs, two round humps), its last leg running on into a closed loop that
 * swings out to the right and back down across the leg, ending in a tail below the m.
 */
export default zodiacIcon('zodiac-virgo', ['virgo', 'maiden'], () => {
  const x = mLastLeg();
  const sh = ZODIAC.top + M.gap / 2;
  return [
    mHumps(ZODIAC.bottom),
    `M${x} ${sh}V14C${x} 9.5 ${ZODIAC.right + 0.25} 9.75 ${ZODIAC.right} 13.5C${ZODIAC.right - 0.25} 16.75 ${x + 1.5} 18.5 ${x - 1.75} 20`,
  ];
});
