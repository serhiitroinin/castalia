import { ZODIAC, zodiacIcon } from './_zodiac.ts';

/**
 * Gemini ♊: two pillars capped and footed by bowed bars. The top bar sags toward the pillars and the foot
 * bar lifts toward them, so the four ends flare out like a pair of brackets facing each other.
 */
export default zodiacIcon('zodiac-gemini', ['gemini', 'twins'], () => {
  const { top: t, bottom: b, left: l, right: r } = ZODIAC;
  const bow = 2;
  return [
    `M${l} ${t}Q12 ${t + 2 * bow} ${r} ${t}`,
    `M${l} ${b}Q12 ${b - 2 * bow} ${r} ${b}`,
    `M9 ${t + 1.55}V${b - 1.55}`,
    `M15 ${t + 1.55}V${b - 1.55}`,
  ];
});
