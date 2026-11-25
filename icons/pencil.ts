import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Short, stubby pencil at 45°: a body with a round end, a soft point, and two ferrule bands from
 * 20px. Drawn upright (pointing left) and rotated. Solid: filled with the bands cut out.
 */
export default defineIcon({
  id: 'pencil',
  tier: 'standard',
  tags: ['edit', 'write', 'compose', 'draw', 'rename'],
  category: 'actions',
  solid: true,
  parts: ({ p, s }) => {
    const T = (d: string): string => transformPath(d, { rotate: -45, scale: s(1) });
    return {
      pencil: part(
        [
          path(T('M7.4 8.84H18.04a3.16 3.16 0 0 1 0 6.32H7.4L2.69 12.69a.8.8 0 0 1 0-1.38Z'), { fill: true }),
          path(T('M7.4 8.84v6.32'), { knock: true, min: 20 }),
          path(T('M15.16 8.84v6.32'), { knock: true, min: 20 }),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: { recipes: [wiggle('pencil')] },
});
