import { arc, defineIcon, line, part, polyline } from '@castalia/dsl';

/**
 * Refresh: a clockwise arc that leaves the circle at 45° and runs on along its tangent into the
 * corner of an L head (arms 6 = 4px at 16px: big enough to read as an arrowhead, not a notch, but
 * no longer heavier than the loop; the vertical arm on the 20.25 pixel column, the horizontal one
 * on the 9.75 row). The loop is compact and sits low-left
 * (its left and bottom extremes at 4.875 / 20.625), so the tangent run reads as a flick out of the
 * circle rather than a ring with a hook on it, and the head has room to be big. The tail runs on to
 * 6° so it carries its own weight at 16px and the gap stays short; it still stops 4 below the head's
 * corner. At 45° the
 * arms are axis-aligned. Loops while loading.
 */
const V = { cx: 20.25, cy: 9.75, arm: 6, start: 6, left: 4.875, bottom: 20.625 } as const;

export default defineIcon({
  id: 'refresh',
  tier: 'lean',
  tags: ['reload', 'sync', 'update', 'retry', 'rotate'],
  category: 'actions',
  parts: ({ p, s }) => {
    const k = Math.SQRT1_2;
    const corner: [number, number] = [V.cx, V.cy];
    // Ring centre (ox, oy) and radius R from its left and bottom extremes:
    // ox = left + R, oy = bottom − R, and corner = arc end at 315° + t·(k, k).
    const R = (corner[0] - V.left + V.bottom - corner[1]) / (2 * (1 + k));
    const t = (corner[0] - V.left - R * (1 + k)) / k;
    const ox = V.left + R;
    const oy = V.bottom - R;
    const ex = ox + R * k;
    const ey = oy - R * k;
    const arm = V.arm;
    return {
      loop: part(
        [
          arc(p(ox, oy), s(R), V.start, 315),
          line(p(ex, ey), p(ex + t * k, ey + t * k)),
          // The head's corner carries the house corner: sharp and mitred, the one vertex of the icon
          // that points top-right.
          polyline([p(corner[0], corner[1] - arm), p(corner[0], corner[1]), p(corner[0] - arm, corner[1])], {
            signature: p(corner[0], corner[1]),
          }),
        ],
        { origin: p(ox, oy) },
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
