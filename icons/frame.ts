import { defineIcon, line, part } from '@castalia/dsl';

/**
 * The board (UI units, centrelines): a landscape artboard 6–18 × 7.5–16.5, its four edges running past every
 * corner as crossing ticks 3.5 long (to 2.5–21.5 across, 4–20 down). Wide board, short ticks (under a third
 * of an edge, against a hash's half) and a landscape shape keep it an artboard with corner marks rather than a
 * # sign; all four corners cross, unlike crop's two open Ls.
 */
const BOARD = { x0: 6, x1: 18, y0: 7.5, y1: 16.5 } as const;
const TICK = 3.5;

/** Frame: the design tool's frame (artboard) mark. No solid. */
export default defineIcon({
  id: 'frame',
  tier: 'standard',
  tags: ['frame', 'artboard', 'canvas', 'board', 'design', 'figma frame'],
  category: 'layout',
  parts: ({ p }) => {
    const { x0, x1, y0, y1 } = BOARD;
    return {
      edges: part(
        [
          ...[y0, y1].map((y) => line(p(x0 - TICK, y), p(x1 + TICK, y))),
          ...[x0, x1].map((x) => line(p(x, y0 - TICK), p(x, y1 + TICK))),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
