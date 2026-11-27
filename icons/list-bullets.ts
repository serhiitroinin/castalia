import { defineIcon } from '@castalia/dsl';
import { listRows } from './list.ts';

/** List-bullets: list's three rows, each led by a bullet dot. A glyph: no solid. */
export default defineIcon({
  id: 'list-bullets',
  tier: 'lean',
  glyph: true,
  tags: ['bulleted', 'unordered', 'bullets', 'items', 'ul', 'points'],
  category: 'text-editing',
  parts: (ctx) => listRows(ctx, 'dot'),
});
