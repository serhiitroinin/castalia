import { defineIcon } from '@castalia/dsl';
import { tableGrid } from './table.ts';

/**
 * Table-cells-merge: table.ts's grid with the column rule missing from the upper body row, so its two cells read as
 * one merged cell between rows that keep the split. No solid.
 */
export default defineIcon({
  id: 'table-cells-merge',
  tier: 'standard',
  tags: ['merge', 'cells', 'table', 'combine', 'join', 'spreadsheet'],
  category: 'layout',
  parts: (ctx) => tableGrid(ctx, ['head', 'lower']),
});
