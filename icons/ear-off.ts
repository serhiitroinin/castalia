import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { earElements } from './ear.ts';

/**
 * Ear-off: the ear crossed by the `off` slash (full diagonal, bell-off's line), cut back round it with the badge
 * gap (camera's `clearOf`). No solid. Motion: the slash draws on, as bell-off.
 */
export default defineIcon({
  id: 'ear-off',
  tier: 'standard',
  tags: ['deaf', 'hearing loss', 'hard of hearing', 'mute', 'disabled', 'slash'],
  category: 'health',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    return {
      ear: part(clearOf(ctx, earElements(ctx), [slash])),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
