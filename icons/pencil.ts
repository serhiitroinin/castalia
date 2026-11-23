import { defineIcon, line, part, polygon } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/** Pencil on the 45° diagonal: point, body, ferrule line. Hover: a scribble about the tip. */
export default defineIcon({
  id: 'pencil',
  tier: 'standard',
  tags: ['edit', 'write', 'compose', 'draw', 'rename'],
  category: 'actions',
  solid: true,
  parts: ({ p, r, solid }) => {
    const k = Math.SQRT1_2;
    const tip: [number, number] = [3.5, 20.5];
    const hw = 2.75;
    const at = (t: number, side: number): readonly [number, number] =>
      p(tip[0] + k * t + k * hw * side, tip[1] - k * t + k * hw * side);
    const pointLen = 4;
    const len = 20;
    return {
      pencil: part(
        [
          polygon(
            [
              [...p(...tip), r.detail],
              [...at(pointLen, 1), r.detail],
              [...at(len, 1), r.inner],
              [...at(len, -1), r.inner],
              [...at(pointLen, -1), r.detail],
            ],
            { fill: true },
          ),
          ...(solid ? [] : [line(at(len - 4, -1), at(len - 4, 1))]),
        ],
        { origin: p(...tip) },
      ),
    };
  },
  motion: { recipes: [wiggle('pencil')] },
});
