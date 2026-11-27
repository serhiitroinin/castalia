import { ZODIAC, arrowhead, zodiacIcon } from './_zodiac.ts';

/**
 * Sagittarius ♐: the archer's arrow, a shaft rising from low left to high right with a narrow open head
 * (shared `arrowhead`, wings 5.5 at 38°), crossed square-on by a bar 7 long, two fifths of the way up.
 */
export default zodiacIcon('zodiac-sagittarius', ['sagittarius', 'archer'], () => {
  const { left: l, right: r, top: t, bottom: b } = ZODIAC;
  const [tx, ty] = [r + 0.25, t - 0.25];
  const [cx, cy] = [l + (tx - l) * 0.37, b + (ty - b) * 0.37];
  const k = 3.5 / Math.SQRT2;
  const n = (v: number) => +v.toFixed(4);
  return [
    `M${l} ${b}L${tx} ${ty}`,
    arrowhead(tx, ty, -45, 5.5, 38),
    `M${n(cx - k)} ${n(cy - k)}L${n(cx + k)} ${n(cy + k)}`,
  ];
});
