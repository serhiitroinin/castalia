import { defineIcon, part, type Element } from '@castalia/dsl';
import { cutBase, offSlash, solidOff } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { flagParts } from './flag.ts';

/**
 * Flag-off: the flag crossed by the `off` slash (full diagonal, the line of `badge('off')`), cut back
 * around it with the badge gap (`cutBase`, as bell-off). The pole starts at the cloth's corner, so the slash takes its top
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
    const flag = flagParts(ctx, true);
    if (ctx.solid) return { ...flag, off: part(solidOff(ctx)) };
    const cut = (els: readonly Element[]) => cutBase(ctx, els);
    return {
      pole: part(cut(flag.pole.elements as Element[])),
      cloth: part(cut(flag.cloth.elements as Element[]), flag.cloth.origin ? { origin: flag.cloth.origin } : {}),
      off: part([offSlash(ctx)]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
