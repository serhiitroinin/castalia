import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { dropScraps } from './calendar-check.ts';
import { timerParts } from './timer.ts';

/**
 * Timer-off: the stopwatch crossed by the `off` slash (full diagonal, the line of `badge('off')`, as
 * bell-off). The slash runs through the hands' pivot, so the hands are left off; ring, crown and button are
 * cut back around it with the badge gap (a stroke at 16), scraps under 2 units dropped. No solid.
 */
export default defineIcon({
  id: 'timer-off',
  tier: 'standard',
  tags: ['stopwatch', 'timer disabled', 'no timer', 'stop', 'time', 'slash'],
  category: 'time',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const t = timerParts(ctx);
    const cut = (els: readonly Element[]) => dropScraps(ctx, clearOf(ctx, els, [slash], Math.max(grid.badge.gap, stroke)), 2);
    return {
      face: part(cut(t.face.elements as Element[]), t.face.origin ? { origin: t.face.origin } : {}),
      crown: part(cut(t.crown.elements as Element[])),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
