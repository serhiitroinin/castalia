import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { serverHousing, serverLights, serverSlots } from './server.ts';

/**
 * Server-off: server.ts's rack crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * camera-off. The housing and slots are cut back around the slash with the badge gap; the lights, being
 * dots, drop out only where the slash covers them (gap 0). No solid.
 */
export default defineIcon({
  id: 'server-off',
  tier: 'rich',
  tags: ['server', 'offline', 'down', 'outage', 'disabled', 'slash'],
  category: 'devices',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    return {
      housing: part(clearOf(ctx, serverHousing(ctx), [slash])),
      slots: part(clearOf(ctx, serverSlots(ctx), [slash])),
      lights: part(clearOf(ctx, serverLights(ctx), [slash], 0)),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
