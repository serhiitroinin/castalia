import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/** The board (UI units): hung from a rail at y 3, its bottom at 15.5, soft reach-2 lower corners. */
const BOARD = { x0: 4, x1: 20, top: 3, bottom: 15.5 } as const;

/**
 * Presentation: a board hanging from a rail, a rising trend on it, two splayed easel legs below. Solid: the board
 * fills and the trend is cut out of it.
 */
export default defineIcon({
  id: 'presentation',
  tier: 'standard',
  tags: ['presentation', 'slides', 'whiteboard', 'easel', 'pitch', 'meeting'],
  category: 'data-charts',
  solid: true,
  parts: ({ p, s }) => {
    const { x0, x1, top, bottom } = BOARD;
    return {
      board: part([
        line(p(2, top), p(22, top)),
        polygon([p(x0, top), [...p(x0, bottom), s(2)], [...p(x1, bottom), s(2)], p(x1, top)], { fill: true }),
        line(p(10, bottom), p(8, 21)),
        line(p(14, bottom), p(16, 21)),
      ]),
      trend: part([
        polyline([p(8, 12), [...p(10.5, 9), s(1.2)], [...p(13, 11), s(1.2)], p(16, 7.5)], { knock: true }),
      ]),
    };
  },
  motion: { recipes: [drawOn(['trend'])] },
});
