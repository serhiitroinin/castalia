import { defineIcon, line, part } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { dropShape } from './droplet.ts';

/**
 * Campfire: droplet's drop as the flame, tip up, set down behind two long crossed logs; the flame's base is cut
 * back a gap clear of the logs (camera's `clearOf`) so the logs sit in front. No solid.
 */
export default defineIcon({
  id: 'campfire',
  tier: 'standard',
  tags: ['fire', 'camping', 'outdoors', 'flame', 'logs', 'bonfire'],
  category: 'maps',
  parts: (ctx) => {
    const { p } = ctx;
    const flame = dropShape(ctx, [12, 11.5], 5, 2.75);
    const logs = [line(p(3.25, 15), p(20.75, 21.25)), line(p(3.25, 21.25), p(20.75, 15))];
    return {
      flame: part(clearOf(ctx, [flame], logs), { origin: p(12, 16.5) }),
      logs: part(logs, { origin: p(12, 18) }),
    };
  },
});
