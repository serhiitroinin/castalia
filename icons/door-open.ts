import { defineIcon, part, polygon } from '@castalia/dsl';
import { doorFrame, handle, FLOOR } from './door.ts';

/**
 * Door-open: the frame of door-closed set to the right, its door swung out on the left jamb: a slab in
 * perspective, its hinge edge on the jamb and its free edge nearer the viewer, lower and further left, the
 * handle on it from 20 (at 16 the slab is too narrow to hold it clear of both edges). The empty doorway is what reads as open.
 */
export default defineIcon({
  id: 'door-open',
  tier: 'standard',
  tags: ['opened', 'entrance', 'exit', 'enter', 'welcome', 'doorway'],
  category: 'home',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      frame: part(doorFrame(ctx, 9, 20.5, 2.75)),
      door: part(
        [
          polygon([
            [...p(9, 2.75), s(1.2)],
            [...p(3.25, 5.5), s(1.2)],
            [...p(3.25, FLOOR.y), 0],
            [...p(9, FLOOR.y), 0],
          ]),
          { ...handle(ctx, 6, 13.5), options: { min: 20 } },
        ],
        { origin: p(9, 12) },
      ),
    };
  },
});
