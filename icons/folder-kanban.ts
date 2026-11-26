import { defineIcon, line } from '@castalia/dsl';
import { FOLDER_MARK_C, folderRoom, markedFolder, strokeK } from './folder-check.ts';

/** Cards per column, left to right: a board with uneven stacks, never a rising run of bars. */
const COUNTS = [3, 1, 2] as const;
/**
 * Where three rows or three columns don't fit (16 and 20: three columns shrink the cards to dots), the same
 * board cut down: a stack of two beside one.
 */
const COUNTS_SMALL = [2, 1] as const;

/**
 * Folder-kanban: a board of three columns of separate cards inside the folder. Each card is a short
 * horizontal dash (a stroke tall); columns hold different counts with their top cards on one line, a
 * stroke of ink apart down each column and wider apart across, so the stacks read as cards on a board,
 * not bars from a baseline. The board fills the folder's room a stroke clear of its edges. No solid.
 */
export default defineIcon({
  id: 'folder-kanban',
  tier: 'standard',
  tags: ['directory', 'project', 'board', 'tasks', 'planning', 'columns'],
  category: 'files',
  parts: (ctx) => {
    const { p } = ctx;
    const k = strokeK(ctx);
    const [cx, cy] = FOLDER_MARK_C;
    const { across, down } = folderRoom(ctx);
    // Rows: a stroke of ink then at least a stroke of gap (1.8 at the least), spread over the room's height.
    const minPitch = k + Math.max(1.8, k);
    const rowsFit = Math.floor((2 * down) / minPitch + 1e-6) + 1;
    const counts = rowsFit >= 3 ? COUNTS : COUNTS_SMALL;
    const rows = Math.max(...counts);
    const pitch = Math.min((2 * down) / (rows - 1), 2.5 * k);
    const top = cy - ((rows - 1) * pitch) / 2;
    // Columns: cards across the room's width with a column gap of 1.5 strokes of ink.
    const gap = 1.5 * k;
    const ink = 2 * across + k;
    const cols = counts.length;
    const card = (ink - (cols - 1) * gap) / cols; // ink width of one card
    const half = Math.max(0, (card - k) / 2);
    const left = cx - ink / 2 + card / 2;
    const cards = counts.flatMap((n, c) => {
      const x = left + c * (card + gap);
      return Array.from({ length: n }, (_, r) => line(p(x - half, top + r * pitch), p(x + half, top + r * pitch)));
    });
    return markedFolder(ctx, cards);
  },
});
