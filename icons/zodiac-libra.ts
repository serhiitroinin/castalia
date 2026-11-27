import { ZODIAC, zodiacIcon } from './_zodiac.ts';

/**
 * Libra ♎: a ground line under a beam that rises into a round arch (r 5.25, more than a half circle, so it
 * pinches in where it meets the beam) — the setting sun over the scales.
 */
export default zodiacIcon('zodiac-libra', ['libra', 'scales', 'balance'], () => {
  const { left: l, right: r } = ZODIAC;
  const b = 18.25;
  const beam = b - 4.5;
  const R = 5.25;
  const half = 3.5;
  return [`M${l} ${beam}H${12 - half}A${R} ${R} 0 1 1 ${12 + half} ${beam}H${r}`, `M${l} ${b}H${r}`];
});
