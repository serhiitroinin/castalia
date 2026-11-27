import { defineIcon, line, part, polygon, polyline, roundedRect } from '@castalia/dsl';

/**
 * The chart (UI units, centrelines): a decision diamond top left (half-diagonal 4.5, tips reach 1.2), its two
 * outcomes as process boxes 6 square (reach 1.5), one to its right and one below it, and the right one's path
 * elbowing down and back into the lower box, where the branches rejoin.
 */
const D = { c: [7.25, 7.25], h: 4.5 } as const;
const BOX = 6;
const RIGHT = [15.25, 4.25] as const;
const BELOW = [4.25, 15.25] as const;

/** Flowchart: a decision diamond branching to two process steps that join again. No solid. */
export default defineIcon({
  id: 'flowchart',
  tier: 'standard',
  tags: ['flow diagram', 'decision', 'process', 'diagram', 'branch', 'logic'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s } = ctx;
    const [cx, cy] = D.c;
    const t = s(1.2);
    const box = ([x, y]: readonly [number, number]) => roundedRect(...p(x, y), s(BOX), s(BOX), s(1.5));
    const rx = RIGHT[0] + BOX / 2;
    const by = BELOW[1] + BOX / 2;
    return {
      decision: part(
        [polygon([[...p(cx, cy - D.h), t], [...p(cx + D.h, cy), t], [...p(cx, cy + D.h), t], [...p(cx - D.h, cy), t]])],
        { origin: p(cx, cy) },
      ),
      steps: part([box(RIGHT), box(BELOW)], { origin: p(12, 12) }),
      links: part(
        [
          line(p(cx + D.h, cy), p(RIGHT[0], cy)),
          line(p(cx, cy + D.h), p(cx, BELOW[1])),
          polyline([p(rx, RIGHT[1] + BOX), [...p(rx, by), s(2)], p(BELOW[0] + BOX, by)]),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
