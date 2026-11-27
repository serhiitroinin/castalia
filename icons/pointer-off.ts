import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { POINTER } from './mouse-pointer.ts';

/** The cursor's tip (UI units, on the slash) and its scale. */
const TIP = 7;
const F = 0.8;

/**
 * Pointer-off: mouse-pointer's arrow with the house `off` slash (full diagonal, as mouse-off) laid along its long
 * diagonal edge, so the slash becomes that edge and runs on past tip and wing. The cursor keeps every other stroke
 * whole and closed against the slash: left edge, foot, notch, wing and tail (mouse-pointer's POINTER numbers, at 0.8,
 * the wing set on the 45° slash). The set's slash can't cross this cursor without cutting it to scraps (it runs
 * parallel to the diagonal edge), so it takes the edge's place instead. No solid.
 */
export default defineIcon({
  id: 'pointer-off',
  tier: 'standard',
  tags: ['cursor off', 'no pointer', 'disabled', 'mouse', 'arrow', 'slash'],
  category: 'design',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const { wing, notch, foot, tail, reachJoint } = POINTER;
    const w = (wing[0] + wing[1]) / 2;
    const q = (x: number, y: number) => p(TIP + x * F, TIP + y * F);
    const head = polyline([
      // The wing stops just short of the slash's centreline so its cap stays inside the slash's ink.
      [...q(w - 0.5, w), 0],
      [...q(notch[0], notch[1]), s(reachJoint)],
      [...q(0, foot), s(reachJoint)],
      [...q(0, 0), 0],
    ]);
    const t = line(q(notch[0], notch[1]), q(notch[0] + tail[0], notch[1] + tail[1]));
    return { cursor: part([head, t], { origin: p(TIP, TIP) }), off: part([slash]) };
  },
});
