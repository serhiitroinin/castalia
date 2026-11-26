import { circle, defineIcon, line, part } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

// Loops r 3.25 low and wide apart (ink gap 2.75 at the 16px stroke); counters 4.25 across at 16px.
const R = 3.25;
const loopL = [6.25, 16.75] as const;
const loopR = [17.75, 16.75] as const;
// Blade tips, mirrored about x = 12. Each blade runs from its loop's rim across the centre line.
const tipL = [7.5, 2.75] as const;
const tipR = [16.5, 2.75] as const;

/** Where the blade from loop `c` toward tip `t` leaves the loop's rim. */
const rim = (c: readonly [number, number], t: readonly [number, number]): [number, number] => {
  const dx = t[0] - c[0], dy = t[1] - c[1];
  const l = Math.hypot(dx, dy);
  return [c[0] + (dx / l) * R, c[1] + (dy / l) * R];
};

/** Pivot: where the two blades cross (on x = 12). */
const pivotY = loopL[1] + ((tipR[1] - loopL[1]) * (12 - loopL[0])) / (tipR[0] - loopL[0]);

/**
 * Scissors, upright and symmetric: two round loop handles at the bottom and two straight blades that
 * leave the loops' rims and cross above them, tips open at the top. No solid (a tool, not a state).
 */
export default defineIcon({
  id: 'scissors',
  tier: 'standard',
  tags: ['cut', 'snip', 'trim', 'clip', 'crop', 'tool'],
  category: 'actions',
  solid: false,
  parts: ({ p, s }) => ({
    scissors: part(
      [
        circle(p(...loopL), s(R)),
        circle(p(...loopR), s(R)),
        line(p(...rim(loopL, tipR)), p(...tipR)),
        line(p(...rim(loopR, tipL)), p(...tipL)),
      ],
      { origin: p(12, pivotY) },
    ),
  }),
  motion: { recipes: [wiggle('scissors')] },
});
