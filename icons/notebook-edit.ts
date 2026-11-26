import { defineIcon, part } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { clearOf } from './camera.ts';
import { badgePencil, PENCIL_C } from './clipboard-edit.ts';
import { notebookCover, notebookRings } from './notebook.ts';

/**
 * Notebook-edit: the notebook with clipboard-edit's pencil stub laid across its lower-right corner (its
 * PENCIL_C), the cover cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'notebook-edit',
  tier: 'standard',
  tags: ['write', 'journal', 'notes', 'pencil', 'compose', 'diary'],
  category: 'files',
  parts: (ctx) => {
    const pencil = badgePencil(ctx, PENCIL_C);
    return {
      cover: part(clearOf(ctx, [notebookCover(ctx)], pencil)),
      rings: part(notebookRings(ctx)),
      badge: part(pencil, { origin: ctx.p(...PENCIL_C) }),
    };
  },
  motion: { recipes: [wiggle('badge')] },
});
