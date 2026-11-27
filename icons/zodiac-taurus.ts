import { f, onCircle, zodiacIcon } from './_zodiac.ts';

/**
 * Taurus ♉: a round head (r 4.75, standing on the baseline) under a pair of horns, an upturned arc whose
 * lowest point rests on the head's crown and whose tips lift just past level, out wider than the head.
 */
export default zodiacIcon('zodiac-taurus', ['taurus', 'bull'], () => {
  const head = { cx: 12, cy: 14.75, r: 4.75 };
  const crown = head.cy - head.r;
  const hr = 6;
  const hy = crown - hr;
  const [ax, ay] = onCircle(12, hy, hr, 172);
  const [bx, by] = onCircle(12, hy, hr, 8);
  return [
    `M12 ${f(crown)}A${head.r} ${head.r} 0 1 1 12 ${f(head.cy + head.r)}A${head.r} ${head.r} 0 1 1 12 ${f(crown)}`,
    `M${f(ax)} ${f(ay)}A${hr} ${hr} 0 0 0 ${f(bx)} ${f(by)}`,
  ];
});
