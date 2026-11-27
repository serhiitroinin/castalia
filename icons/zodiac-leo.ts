import { zodiacIcon } from './_zodiac.ts';

/**
 * Leo ♌: a small ring low on the left (r 2.5) whose east side rises as a stem into the mane, a round arch
 * (r 4.5) over the top, and a falling tail that swings in and flicks out to the right on the baseline.
 */
export default zodiacIcon('zodiac-leo', ['leo', 'lion'], () => {
  const ring = { cx: 6.75, cy: 15.75, r: 2.5 };
  const sx = ring.cx + ring.r;
  return [
    `M${ring.cx} ${ring.cy - ring.r}A${ring.r} ${ring.r} 0 1 1 ${ring.cx} ${ring.cy + ring.r}A${ring.r} ${ring.r} 0 1 1 ${ring.cx} ${ring.cy - ring.r}`,
    `M${sx} ${ring.cy}V9A4.5 4.5 0 0 1 18.25 9C18.25 12.25 15.25 13.75 15.25 16.75C15.25 18.75 16.75 19.75 19.5 19.25`,
  ];
});
