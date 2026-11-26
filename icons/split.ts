import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { arrowBetween, OVERRUN } from './arrow-up.ts';

type Pt = readonly [number, number];

/** Stem foot, fork point and the two tips (UI units). Branches run at 45°, 7.5 long each way. */
const FOOT: Pt = [12, 20.5];
const FORK: Pt = [12, 13];
const TIPS: readonly Pt[] = [
  [4.5, 5.5],
  [19.5, 5.5],
];
/** The stem bends into each branch with a reach-3.5 squircle, so the fork reads as one soft path. */
const REACH = 3.5;
/** Heads 0.8 of arrow-right's (as arrows-ground-up): at 45° full heads would meet between the tips at 16px. */
const WING = 3.6;

/** One branch: the stem bending into a diagonal shaft, plus a 3.6 open head. */
function branch({ p, s }: Ctx, tip: Pt) {
  const [dx, dy] = [tip[0] - FORK[0], tip[1] - FORK[1]];
  const len = Math.hypot(dx, dy);
  const end: Pt = [tip[0] - (dx / len) * OVERRUN, tip[1] - (dy / len) * OVERRUN];
  const [, head] = arrowBetween({ p }, FORK, tip, WING);
  return [polyline([p(...FOOT), [...p(...FORK), s(REACH)], p(...end)]), head!];
}

/**
 * A path forking in two: one stem from the bottom splits into two diagonal arrows, up-left and
 * up-right. The two branches share the stem stroke. A direction glyph: no solid.
 */
export default defineIcon({
  id: 'split',
  tier: 'standard',
  glyph: true,
  tags: ['fork', 'branch', 'divide', 'separate', 'diverge', 'arrow'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(TIPS.flatMap((tip) => branch(ctx, tip))) }),
});
