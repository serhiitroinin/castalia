import { ZODIAC, f, zodiacIcon } from './_zodiac.ts';

/**
 * Pisces ♓: two fish back to back, a pair of arcs bowing in toward each other (sagitta 3.5 over the full cap
 * height), tied across the middle by a bar that runs out past both.
 */
export default zodiacIcon('zodiac-pisces', ['pisces', 'fish'], () => {
  const { left: l, right: r, top: t, bottom: b } = ZODIAC;
  const h = (b - t) / 2;
  const sag = 3.5;
  const R = f((h * h + sag * sag) / (2 * sag));
  const y = (t + b) / 2;
  return [`M${l} ${t}A${R} ${R} 0 0 1 ${l} ${b}`, `M${r} ${t}A${R} ${R} 0 0 0 ${r} ${b}`, `M${l + 1.5} ${y}H${r - 1.5}`];
});
