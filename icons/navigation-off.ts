import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { arrowhead, type ArrowPlace } from './navigation.ts';

/**
 * navigation's arrowhead at 0.85, moved down and left along its axis and with a shallower notch, so the slash
 * crosses only its two long edges and the notch keeps its wings in one piece, a stroke clear of the slash.
 */
const PLACE: ArrowPlace = { at: [12.4, 11.6], f: 0.85, notch: 5.5 };

/**
 * Navigation-off: navigation's arrowhead (0.85, moved back along its axis, shallower notch) crossed by the `off` slash (full diagonal, as bell-off), the arrowhead
 * cut back around it with the badge gap (camera's `clearOf`). The slash runs across the arrow's axis, splitting
 * it into the tip and the swept wings with the notch. No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'navigation-off',
  tier: 'standard',
  tags: ['location off', 'gps off', 'direction', 'disabled', 'heading', 'slash'],
  category: 'maps',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    return {
      arrow: part(clearOf(ctx, [arrowhead(ctx, {}, PLACE)], [slash]), { origin: p(12, 12) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
