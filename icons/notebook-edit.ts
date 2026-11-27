import { defineIcon, part } from '@castalia/dsl';
import { badgeGap, badgePart, cornerGlyph } from './_badge.ts';
import { wiggle } from './_motion.ts';
import { clearOf } from './camera.ts';
import { notebookCover, notebookRings } from './notebook.ts';

/**
 * Notebook-edit: the notebook with `_badge`'s corner pencil (the rulebook badge) across its lower-right corner,
 * the cover cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'notebook-edit',
  tier: 'standard',
  tags: ['write', 'journal', 'notes', 'pencil', 'compose', 'diary'],
  category: 'files',
  parts: (ctx) => {
    const pencil = cornerGlyph(ctx, 'edit');
    return {
      cover: part(clearOf(ctx, [notebookCover(ctx)], pencil, badgeGap(ctx))),
      rings: part(notebookRings(ctx)),
      badge: badgePart(ctx, 'edit', pencil),
    };
  },
  motion: { recipes: [wiggle('badge')] },
});
