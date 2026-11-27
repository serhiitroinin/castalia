import { defineIcon, part, type Element } from '@castalia/dsl';
import { cutBase, cutSlash, solidOff } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { eyeParts } from './eye.ts';

/**
 * Eye-off: the eye exactly as drawn, crossed by the `off` slash (full diagonal, top left to bottom right, same
 * line as `badge('off')`).
 *
 * Outline: the lids are cut back around the slash with the badge gap (bell-off). The iris sits on the slash, and
 * any cut with the badge gap erases it (r 2.5–3.25 is inside the reach), so it stays whole and the slash is cut
 * around it instead with the same gap (candy-off).
 * Solid: knockouts can't cut filled shapes yet, so the slash is drawn over the fill with a heavy (2×) knock.
 */
export default defineIcon({
  id: 'eye-off',
  tier: 'standard',
  tags: ['hide', 'hidden', 'invisible', 'visibility', 'slash', 'conceal'],
  category: 'actions',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const eye = eyeParts(ctx);
    if (ctx.solid) return { ...eye, off: part(solidOff(ctx)) };
    const lid = { ...(eye.lid.elements[0] as Element), options: {} } as Element;
    const iris = { ...(eye.iris.elements[0] as Element), options: {} } as Element;
    return {
      lid: part(cutBase(ctx, [lid]), { origin: p(12, 12) }),
      iris: part([iris], { origin: p(12, 12) }),
      off: part(cutSlash(ctx, [iris])),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'hide')] },
});
