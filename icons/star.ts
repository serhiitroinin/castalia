import { defineIcon, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Five-point star, points softened with the detail radius, sized to the live-area width (side
 * tips at the 2/22 keylines, Display included). A 0.39 inner/outer ratio gives slim arms whose
 * side tips stand clear of the shoulders at 16px; the outer radius grows to match, so the star
 * keeps its full footprint. The centre sits 0.75 low so the bottom tips end near the 21.5 edge and
 * the star balances optically.
 */
const V = { cy: 12.75, outer: 11.5, inner: 4.5 } as const;

export default defineIcon({
  id: 'star',
  tier: 'lean',
  tags: ['favourite', 'rating', 'bookmark', 'featured'],
  category: 'social',
  solid: true,
  parts: ({ p, r }) => {
    const c: [number, number] = [12, V.cy];
    // Rounding the 36° tips with r.detail pulls each apex in by ~2.2, so the outer radius overshoots the keyline.
    const { outer, inner } = V;
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const a = ((-90 + i * 36) * Math.PI) / 180;
      const rad = i % 2 === 0 ? outer : inner;
      pts.push([...p(c[0] + rad * Math.cos(a), c[1] + rad * Math.sin(a)), r.detail]);
    }
    return {
      star: polygon(pts, {
        fill: true,
        // Every point is rounded on purpose: no signature (rulebook, fully rounded forms).
        signature: 'none',
        gap: { at: p(16.4, 9.2), mode: 'break' },
      }),
    };
  },
  motion: { recipes: [pop(['star'], 'state', 'favourite')] },
});
