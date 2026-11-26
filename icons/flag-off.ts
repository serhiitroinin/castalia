import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { flagParts } from './flag.ts';

/**
 * Gap between the slash and the cut flag: 0.75 from 20px, tighter than the badge gap, so the cloth's lower
 * hem keeps a real run from the pole; the badge gap at 16px, where anything tighter merges.
 */
const GAP = 0.75;

/**
 * Flag-off: the flag crossed by the `off` slash (full diagonal, the line of `badge('off')`), cut back
 * around it (`clearOf`, as bell-off). The pole starts at the cloth's corner, so the slash takes its top
 * clean off rather than leaving a nub above the cut. Solid: the flag fills, the slash is drawn over it
 * with a heavy knock.
 */
export default defineIcon({
  id: 'flag-off',
  tier: 'standard',
  tags: ['unflag', 'unmark', 'report', 'disabled', 'slash', 'off'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, s } = ctx;
    const gap = stroke / s(1) > 2 ? grid.badge.gap : GAP;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const flag = flagParts(ctx, true);
    if (solid) return { ...flag, off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]) };
    const cut = (els: readonly Element[]) => clearOf(ctx, els, [slash], gap);
    return {
      pole: part(cut(flag.pole.elements as Element[])),
      cloth: part(cut(flag.cloth.elements as Element[]), flag.cloth.origin ? { origin: flag.cloth.origin } : {}),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
