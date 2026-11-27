import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { cylinder } from './database.ts';

/**
 * Database-off: database's cylinder crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * server-off. Lid, body and bands are cut back around the slash with the badge gap. No solid.
 */
export default defineIcon({
  id: 'database-off',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'offline', 'disabled', 'slash'],
  category: 'dev',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    return {
      database: part(clearOf(ctx, cylinder(ctx), [slash], Math.max(grid.badge.gap, stroke)), { origin: ctx.p(12, 12) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
