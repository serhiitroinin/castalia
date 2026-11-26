import { defineIcon, line, part, roundedRect } from '@castalia/dsl';

/** Landscape box on the 20×16 keyline (ink), so the centreline sits half a stroke inside. */
const BOX = { x: 2.75, y: 4.75, w: 18.5, h: 14.5 } as const;

/**
 * Exposure (EV compensation): a landscape squircle box split corner to corner by a diagonal, a plus in
 * the upper-left half and a minus in the lower-right. The diagonal ends 1 unit in from each corner, where
 * the reach-5 curve turns, so it meets the box on the curve.
 * 16 (stroke 2.25): the box can't hold a plus clear of its sides, so it drops; the diagonal and the signs
 * carry the icon at 45°, the signs a little larger. No solid: it is an adjustment, not a state.
 */
export default defineIcon({
  id: 'exposure',
  tier: 'standard',
  tags: ['ev', 'brightness', 'photo', 'camera', 'compensation', 'adjust'],
  category: 'media',
  parts: ({ p, s, r, stroke }) => {
    const small = stroke / s(1) > 2;
    const arm = small ? 2.75 : 2;
    const [px, py, mx, my] = small ? [7.5, 8.5, 16.5, 15.5] : [8, 9, 16, 15];
    return {
      ...(small ? {} : { box: part([roundedRect(...p(BOX.x, BOX.y), s(BOX.w), s(BOX.h), r.outer)]) }),
      diagonal: part([
        small ? line(p(4, 20), p(20, 4)) : line(p(BOX.x + 1, BOX.y + BOX.h - 1), p(BOX.x + BOX.w - 1, BOX.y + 1)),
      ]),
      plus: part([line(p(px - arm, py), p(px + arm, py)), line(p(px, py - arm), p(px, py + arm))], { origin: p(px, py) }),
      minus: part([line(p(mx - arm, my), p(mx + arm, my))], { origin: p(mx, my) }),
    };
  },
});
