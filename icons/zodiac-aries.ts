import { f, onCircle, zodiacIcon } from './_zodiac.ts';

/**
 * Aries ♈: a stem rising from the baseline that splits into two horns. Each horn is a circle of r 3.75
 * leaving the stem's top tangentially, sweeping over its crown and curling 225° round so the tip turns back
 * in below its own centre.
 */
const R = 3.75;
const Y = 8.75;
export default zodiacIcon('zodiac-aries', ['aries', 'ram'], () => {
  const [lx, ly] = onCircle(12 - R, Y, R, 135);
  const [rx, ry] = onCircle(12 + R, Y, R, 45);
  return `M12 19.5V${Y}A${R} ${R} 0 1 0 ${f(lx)} ${f(ly)}M12 ${Y}A${R} ${R} 0 1 1 ${f(rx)} ${f(ry)}`;
});
