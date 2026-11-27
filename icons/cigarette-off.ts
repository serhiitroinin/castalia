import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { STICK, smokeWisps } from './cigarette.ts';

/**
 * Cigarette-off: the cigarette crossed by the `off` slash (full diagonal, bell-off's line). The bar stops short of
 * the slash by the badge gap and stays open there (the burnt end is gone), filter band kept; the smoke is cut back
 * round the slash with camera's `clearOf`. No solid. Motion: the slash draws on, as bell-off.
 */
export default defineIcon({
  id: 'cigarette-off',
  tier: 'standard',
  tags: ['no smoking', 'smoke free', 'smoking', 'tobacco', 'disabled', 'slash'],
  category: 'health',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const { l, t, b: bot, filter } = STICK;
    // the slash is y = x; a horizontal stroke at y ends (stroke + gap) clear of it, measured square to the slash
    const end = (y: number): number => y - ((stroke + grid.badge.gap) / s(1)) * Math.SQRT2;
    return {
      stick: part([
        polyline([[...p(end(t), t), 0], [...p(l, t), s(1.5)], [...p(l, bot), s(1.5)], [...p(end(bot), bot), 0]]),
        line(p(filter, t), p(filter, bot)),
      ]),
      smoke: part(clearOf(ctx, smokeWisps(ctx), [slash]), { origin: p(16.5, 7.5) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
