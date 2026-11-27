import { defineIcon, line, part } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { board } from './layout.ts';

/** Three lanes of cards as strokes hanging from y 7.5 (UI units), 4.5 apart and 4.5 in from the board's sides. */
const LANES = [
  [7.5, 16.5],
  [12, 11],
  [16.5, 14],
] as const;

/** Kanban board: layout's board with three columns of uneven length. No solid. */
export default defineIcon({
  id: 'kanban',
  tier: 'standard',
  tags: ['kanban', 'board', 'columns', 'tasks', 'workflow', 'project'],
  category: 'data-charts',
  parts: (ctx) => ({
    board: board(ctx, []).frame,
    lanes: part(LANES.map(([x, y]) => line(ctx.p(x, 7.5), ctx.p(x, y))), { origin: ctx.p(12, 7.5) }),
  }),
  motion: { recipes: [pop(['lanes'], 'state', 'pop')] },
});
