import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { sideChair } from './chair.ts';

/** The rocker (UI units): a shallow circular arc from (3, 18.5) to (21, 18.5), its low point on the floor at 21.25. */
const ROCKER = { x0: 3, x1: 21, y: 18.5, sag: 2.75 } as const;
const R = ((ROCKER.x1 - ROCKER.x0) ** 2 / 4 + ROCKER.sag ** 2) / (2 * ROCKER.sag);
/** Where the rocker passes under `x`. */
const rockerY = (x: number): number => ROCKER.y + ROCKER.sag - R + Math.sqrt(R * R - (x - 12) ** 2);

/**
 * Rocking chair: chair's side chair with its legs standing on a curved rocker. The seat sits 1 higher than chair's so
 * the rocker keeps clear of it at 16 and the ink doesn't sink. Motion: it rocks on hover.
 */
export default defineIcon({
  id: 'rocking-chair',
  tier: 'standard',
  tags: ['rocker', 'chair', 'seat', 'furniture', 'nursery', 'relax'],
  category: 'home',
  parts: (ctx) => {
    const { p, s } = ctx;
    const back = 5.5;
    const front = 18.5;
    const legEnd = rockerY(back);
    const chair = sideChair(ctx, { back, front, seat: 10.5, legEnd });
    const { x0, x1, y } = ROCKER;
    return {
      ...chair,
      rocker: part([path(transformPath(`M${x0} ${y}A${R} ${R} 0 0 0 ${x1} ${y}`, { scale: s(1) }))], { origin: p(12, 21.25) }),
    };
  },
  motion: { recipes: [wiggle('rocker')] },
});
