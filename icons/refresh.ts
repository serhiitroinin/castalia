import { arc, defineIcon, line, part, polyline } from '@castalia/dsl';

/**
 * Refresh: a clockwise arc that leaves the circle at 45° and runs on along its tangent into the
 * corner of a large L head. The head sits just outside the circle, so the inward arm projects
 * clear of the arc and the head/tail gap stays open at 16px. At 45° the arms are axis-aligned.
 * The loop sits 0.25 low to balance the top-heavy head. Loops while loading.
 */
export default defineIcon({
  id: 'refresh',
  tier: 'lean',
  tags: ['reload', 'sync', 'update', 'retry', 'rotate'],
  category: 'actions',
  parts: ({ p, s }) => {
    const k = Math.SQRT1_2;
    const corner: [number, number] = [19.5, 7.75];
    // corner = arc end at 315° + t·(k, k): solve for the radius R and tangent run t.
    const sum = (corner[0] - 12) / k; // R + t
    const diff = (12.25 - corner[1]) / k; // R − t
    const R = (sum + diff) / 2;
    const t = (sum - diff) / 2;
    const ex = 12 + R * k;
    const ey = 12.25 - R * k;
    const arm = 4;
    return {
      loop: part(
        [
          arc(p(12, 12.25), s(R), 15, 315),
          line(p(ex, ey), p(ex + t * k, ey + t * k)),
          polyline([p(corner[0], corner[1] - arm), p(corner[0], corner[1]), p(corner[0] - arm, corner[1])]),
        ],
        { origin: p(12, 12.25) },
      ),
    };
  },
  motion: {
    recipes: [
      {
        name: 'spin',
        trigger: 'loop',
        tracks: [
          {
            part: 'loop',
            property: 'rotate',
            duration: 'xl',
            easing: 'linear',
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 360 },
            ],
          },
        ],
      },
    ],
  },
});
