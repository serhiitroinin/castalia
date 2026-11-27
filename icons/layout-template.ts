import { defineIcon } from '@castalia/dsl';
import { BOARD, board, HEADER, THIRDS } from './layout.ts';

/**
 * Layout-template: layout.ts's board as a page template: panels-top-left's header bar (`HEADER`), the main area
 * below it, and a side column a third wide on the right cut into two stacked blocks. No solid.
 */
export default defineIcon({
  id: 'layout-template',
  tier: 'lean',
  tags: ['template', 'page', 'header', 'sections', 'layout', 'wireframe'],
  category: 'layout',
  parts: (ctx) => {
    const { x0, x1, y1 } = BOARD;
    const [, side] = THIRDS;
    const mid = (HEADER + y1) / 2;
    return board(ctx, [
      [x0, HEADER, x1, HEADER],
      [side, HEADER, side, y1],
      [side, mid, x1, mid],
    ]);
  },
});
