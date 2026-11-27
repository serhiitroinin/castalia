import { defineIcon, part, type Element } from '@castalia/dsl';
import { cutBase, offSlash, solidOff } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { bulbCap, bulbGlass } from './lightbulb.ts';

/**
 * Lightbulb-off: lightbulb crossed by the `off` slash (full diagonal, the line of `badge('off')`). The bulb is cut
 * back only a narrow gap where the slash crosses it (`clearOf` with `GAP`): once through the glass's upper left,
 * once at the right neck. Solid: the glass fills and the slash is drawn over it with a heavy (2×) knock, as
 * bell-off.
 */
export default defineIcon({
  id: 'lightbulb-off',
  tier: 'standard',
  tags: ['light off', 'no idea', 'dark', 'disabled', 'bulb', 'slash'],
  category: 'home',
  solid: true,
  parts: (ctx) => {
    const bulb: Element[] = [...bulbGlass(ctx), bulbCap(ctx)];
    if (ctx.solid) return { bulb: part(bulb), off: part(solidOff(ctx)) };
    return { bulb: part(cutBase(ctx, bulb)), off: part([offSlash(ctx)]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
