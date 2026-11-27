import { defineIcon } from '@castalia/dsl';
import { tableGrid } from './table.ts';

/**
 * Table-cells-split: table.ts's grid with the column rule only in the upper body row, so that one row is split
 * while the header and the row below stay whole. The inverse of table-cells-merge. No solid.
 */
export default defineIcon({
  id: 'table-cells-split',
  tier: 'standard',
  tags: ['split', 'cells', 'table', 'divide', 'separate', 'spreadsheet'],
  category: 'layout',
  parts: (ctx) => tableGrid(ctx, ['upper']),
});
