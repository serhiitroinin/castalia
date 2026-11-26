import { circle, defineIcon, part, polyline } from '@castalia/dsl';

/** Viewfinder corner: arm length from the corner along each edge, elbow reach 3.5 (clamped to the arm). */
const ARM = 6;

/**
 * Focus: four viewfinder corners on the 18 square (the square-check box's corners, drawn open) around a
 * small ring, the focus point. Corners meet the square's edges at 3 and 21. No solid: it frames a scene.
 */
export default defineIcon({
  id: 'focus',
  tier: 'standard',
  tags: ['autofocus', 'camera', 'viewfinder', 'target', 'lens', 'frame'],
  category: 'media',
  parts: ({ p, s }) => {
    const corner = (cx: number, cy: number, dx: number, dy: number) =>
      polyline([p(cx, cy + dy * ARM), [...p(cx, cy), s(3.5)], p(cx + dx * ARM, cy)]);
    return {
      corners: part([corner(3, 3, 1, 1), corner(21, 3, -1, 1), corner(21, 21, -1, -1), corner(3, 21, 1, -1)]),
      point: part([circle(p(12, 12), s(2.75))], { origin: p(12, 12) }),
    };
  },
});
