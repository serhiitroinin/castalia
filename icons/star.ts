import { defineIcon, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Five-point star with pointed tips: the vertices are plain round-joined corners (no fillet), so
 * at 16px the tips read as points and the star never reads as a five-petal flower. The tips still
 * end round (the stroke's own round join), never mitred, so the star carries no signature. Outer
 * 9.55 puts the side tips' ink on the 2/22 keylines; the 0.39 inner/outer ratio keeps the arms
 * slim and the valleys deep. The centre sits 0.75 low so the star balances optically.
 */
const V = { cy: 12.75, outer: 9.55, inner: 3.75 } as const;

export default defineIcon({
  id: 'star',
  tier: 'lean',
  tags: ['favourite', 'rating', 'bookmark', 'featured'],
  category: 'social',
  solid: true,
  parts: ({ p }) => {
    const c: [number, number] = [12, V.cy];
    const { outer, inner } = V;
    const pts: (readonly [number, number])[] = [];
    for (let i = 0; i < 10; i++) {
      const a = ((-90 + i * 36) * Math.PI) / 180;
      const rad = i % 2 === 0 ? outer : inner;
      pts.push(p(c[0] + rad * Math.cos(a), c[1] + rad * Math.sin(a)));
    }
    return {
      star: polygon(pts, {
        fill: true,
        // Round-joined points, never mitred: no signature (rulebook, fully rounded forms).
        signature: 'none',
        gap: { at: p(16.4, 9.75), mode: 'break' },
      }),
    };
  },
  motion: { recipes: [pop(['star'], 'state', 'favourite')] },
});
