import { defineIcon, part } from '@castalia/dsl';
import { cutBase, offSlash } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { hourglassBars, hourglassGlass, hourglassSand } from './hourglass.ts';

/**
 * Hourglass-off: hourglass.ts, centred, crossed by the `off` slash (full TLBR diagonal, the line of
 * `badge('off')`). Glass, bars and sand are cut back around the slash with the badge gap (bell-off),
 * scraps dropped. No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'hourglass-off',
  tier: 'rich',
  tags: ['sand', 'timer', 'disabled', 'expired', 'paused', 'slash'],
  category: 'time',
  parts: (ctx) => {
    const { p } = ctx;
    return {
      glass: part(cutBase(ctx, [hourglassGlass(ctx)]), { origin: p(12, 12) }),
      bars: part(cutBase(ctx, hourglassBars(ctx))),
      sand: part(cutBase(ctx, [hourglassSand(ctx)])),
      off: part([offSlash(ctx)]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
