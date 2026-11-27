import { defineIcon } from '@castalia/dsl';
import { BOARD, board, THIRDS } from './layout.ts';

const { x0, x1 } = BOARD;
const [a, b] = THIRDS;

/** layout.ts's board cut into three equal rows at the thirds (columns turned). No solid. */
export default defineIcon({
  id: 'rows',
  tier: 'lean',
  tags: ['rows', 'three rows', 'list', 'layout', 'stacked', 'split'],
  category: 'layout',
  parts: (ctx) => board(ctx, [[x0, a, x1, a], [x0, b, x1, b]]),
});
