import { arc, defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { dropShape } from './droplet.ts';

/** droplet's drop (UI units): bulb centre, bulb radius, tip. */
const BULB = [12, 14.75] as const;
const R = 6;

/**
 * Droplet-off: droplet's drop and highlight crossed by the `off` slash (full diagonal, the line of
 * `badge('off')`), the drop cut back around it with the badge gap (`clearOf`, as bell-off): one cut through the
 * upper left side, one through the lower right of the bulb. No solid. Motion: the slash draws on (state).
 */
export default defineIcon({
  id: 'droplet-off',
  tier: 'standard',
  tags: ['water off', 'dry', 'no water', 'disabled', 'liquid', 'slash'],
  category: 'nature',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const drop: Element[] = [dropShape(ctx, BULB, R, 3), arc(p(...BULB), s(R - 3), 105, 165, { min: 24 })];
    return {
      drop: part(clearOf(ctx, drop, [slash]), { origin: p(12, 12) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
