import { defineIcon, line, part, polygon } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Pencil on the 45° diagonal, cut square at the back, with the sharpened cone marked off by a line
 * across the wood. The point is the icon's one sharp feature (rulebook: the pencil's tip). The long
 * edges sit on 16px pixel diagonals; the seam sits 6 up the axis so the cone keeps an open pocket at
 * 16px. Hover: a scribble about the tip.
 */
export default defineIcon({
  id: 'pencil',
  tier: 'standard',
  tags: ['edit', 'write', 'compose', 'draw', 'rename'],
  category: 'actions',
  solid: true,
  parts: ({ p, r, solid }) => {
    const k = Math.SQRT1_2;
    const tip: [number, number] = [4.25, 19.75];
    const hw = 2.25 * Math.SQRT2;
    const at = (t: number, side: number): readonly [number, number] =>
      p(tip[0] + k * t + k * hw * side, tip[1] - k * t + k * hw * side);
    const pointLen = 6;
    const len = 19.5;
    return {
      pencil: part(
        [
          polygon(
            [
              // The point is the signature: sharp, not rounded (rulebook, Open forms).
              p(...tip),
              [...at(pointLen, 1), r.detail],
              at(len, 1),
              at(len, -1),
              [...at(pointLen, -1), r.detail],
            ],
            { fill: true, signature: p(...tip) },
          ),
          ...(solid ? [] : [line(at(pointLen, -1), at(pointLen, 1))]),
        ],
        { origin: p(...tip) },
      ),
    };
  },
  motion: { recipes: [wiggle('pencil')] },
});
