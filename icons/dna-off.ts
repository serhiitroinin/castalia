import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { helix } from './dna.ts';

/**
 * DNA-off: the helix crossed by the `off` slash (full diagonal, bell-off's line); strands and rungs cut back round
 * it with the badge gap (camera's `clearOf`). No solid. Motion: the slash draws on, as bell-off.
 */
export default defineIcon({
  id: 'dna-off',
  tier: 'rich',
  tags: ['genetics', 'gene', 'non gmo', 'biology', 'disabled', 'slash'],
  category: 'health',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const { strands, rungs } = helix(ctx);
    return {
      helix: part(clearOf(ctx, [...strands, ...rungs], [slash])),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
