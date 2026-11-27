import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { FLOOR, doorSlab, handle } from './door.ts';

/**
 * Door-closed: door's slab shut inside its frame, the jambs and lintel 4.5 clear of it (the ink gap at 16),
 * both standing on a threshold the frame's width; the handle on the right.
 */
export default defineIcon({
  id: 'door-closed',
  tier: 'standard',
  tags: ['shut', 'closed', 'entrance', 'locked out', 'doorway', 'room'],
  category: 'home',
  parts: (ctx) => ({
    // The frame stands on a short threshold (frame width only, which keeps the ink down).
    frame: part([
      polyline([ctx.p(4, FLOOR.y), [...ctx.p(4, 2.75), ctx.s(2)], [...ctx.p(20, 2.75), ctx.s(2)], ctx.p(20, FLOOR.y)]),
      line(ctx.p(4, FLOOR.y), ctx.p(20, FLOOR.y)),
    ]),
    door: part([doorSlab(ctx, 8.5, 15.5, 7.25), handle(ctx, 13, 14.5)]),
  }),
});
