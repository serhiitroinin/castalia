import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './_cut.ts';
import { wheatElements } from './wheat.ts';

/**
 * Wheat-off: wheat.ts crossed by the `off` slash (full diagonal, the line of `badge('off')`), the ear cut back the
 * badge gap clear of it (`clearOf`). No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'wheat-off',
  tier: 'standard',
  tags: ['gluten free', 'no gluten', 'celiac', 'allergy', 'grain free', 'disabled'],
  category: 'food',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    return {
      ear: part(clearOf(ctx, wheatElements(ctx), [slash]), { origin: p(12, 21.25) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
