import { circle, defineIcon, line, part } from '@castalia/dsl';

/**
 * Ban: circle-plus's ring (ink on the circle keyline) with one bar across it on the `off` slash's
 * diagonal (top left to bottom right, x = y), running into the ring at both ends. Solid: filled disc with
 * the bar cut clean through it, leaving two half discs.
 */
export default defineIcon({
  id: 'ban',
  tier: 'lean',
  tags: ['block', 'forbidden', 'prohibited', 'not allowed', 'cancel', 'stop'],
  category: 'status',
  solid: true,
  parts: ({ p, s, hw, solid }) => {
    const r = s(10) - hw;
    // Outline: the bar's round ends stop on the ring's centreline (no knot of ink at the joins); solid: it runs out past the disc so the cut is clean.
    const d = (solid ? s(10) + hw : r - hw) / Math.SQRT2;
    const [cx, cy] = p(12, 12);
    return {
      ring: part([circle(p(12, 12), r, { fill: true })]),
      bar: part([line([cx - d, cy - d], [cx + d, cy + d], solid ? { knock: true } : {})]),
    };
  },
});
