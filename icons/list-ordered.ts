import { defineIcon } from '@castalia/dsl';
import { listRows } from './list.ts';

/** List-ordered: list's three rows numbered 1, 2, 3 in small stroked digits. A glyph: no solid. */
export default defineIcon({
  id: 'list-ordered',
  tier: 'lean',
  glyph: true,
  tags: ['numbered', 'ordered', 'numbers', 'sequence', 'ol', 'steps'],
  category: 'text-editing',
  parts: (ctx) => listRows(ctx, 'number'),
});
