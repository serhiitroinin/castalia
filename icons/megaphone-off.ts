import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { HANDLE, coneFloor, megaphoneParts } from './megaphone.ts';

/**
 * Megaphone-off: the megaphone crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * bell-off: the slash runs over the horn, which is cut back around it with the badge gap (`clearOf`),
 * through the mouthpiece's top and the cone's floor. The handle stays whole where the slash misses it.
 * No solid.
 */
export default defineIcon({
  id: 'megaphone-off',
  tier: 'standard',
  tags: ['mute', 'announcements off', 'bullhorn', 'disabled', 'silent', 'slash'],
  category: 'communication',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const m = megaphoneParts(ctx);
    const cut = (els: readonly Element[]) => clearOf(ctx, els, [slash]);
    return {
      horn: part(cut(m.horn.elements as Element[]), { origin: p(HANDLE.l, coneFloor(HANDLE.l)) }),
      handle: part(cut(m.handle.elements as Element[])),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
