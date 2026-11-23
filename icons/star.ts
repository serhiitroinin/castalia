import { defineIcon, polygon } from '@castalia/dsl';

/** Five-point star, points softened with the detail radius; slightly low centre so it sits optically. */
export default defineIcon({
  id: 'star',
  tier: 'lean',
  tags: ['favourite', 'rating', 'bookmark', 'featured'],
  category: 'social',
  solid: true,
  parts: ({ p, r }) => {
    const c: [number, number] = [12, 12.75];
    const outer = 9.75;
    const inner = 4.75;
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const a = ((-90 + i * 36) * Math.PI) / 180;
      const rad = i % 2 === 0 ? outer : inner;
      pts.push([...p(c[0] + rad * Math.cos(a), c[1] + rad * Math.sin(a)), r.detail]);
    }
    return {
      star: polygon(pts, {
        fill: true,
        gap: { at: p(16.4, 9.2), mode: 'break' },
      }),
    };
  },
});
