import { defineIcon } from '@castalia/dsl';
import { BOARD, board, THIRDS } from './layout.ts';

const { y0, y1 } = BOARD;
const [a, b] = THIRDS;

/** layout.ts's board cut into three equal columns at the thirds. Three, not two, so it stays apart from square-split-horizontal. No solid. */
export default defineIcon({
  id: 'columns',
  tier: 'lean',
  tags: ['columns', 'three columns', 'column view', 'layout', 'grid', 'split'],
  category: 'layout',
  parts: (ctx) => board(ctx, [[a, y0, a, y1], [b, y0, b, y1]]),
});
