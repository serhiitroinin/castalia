import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { bulbCap, bulbGlass } from './lightbulb.ts';

/**
 * Narrow knock-out around the slash (UI units, a third of the badge gap). With the full badge gap (as bell-off)
 * the cut ate a quarter of the round glass plus the right neck and cap wall, and the leftover curve and cap read
 * as an ear; with this one the glass stays a near-full circle and the cap stays whole at 16/20/24, while a sliver
 * of white still separates bulb from slash (camera-off trims its lens the same way, with gap 0).
 */
const GAP = 0.5;
const GAP16 = 0.75;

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
    const { grid, stroke, solid, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const bulb: Element[] = [...bulbGlass(ctx), bulbCap(ctx)];
    if (solid) return { bulb: part(bulb), off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]) };
    const gap = stroke / s(1) > 2 ? s(GAP16) : s(GAP); // 16px: snapping merges bulb and slash at the narrower gap
    return { bulb: part(clearOf(ctx, bulb, [slash], gap)), off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
