import { defineIcon } from '@castalia/dsl';
import { padlock } from './book-lock.ts';
import { badgedFolder } from './folder-check.ts';

/**
 * Folder-lock: folder-check's folder with book-lock's padlock as the corner badge, bottom right, the
 * folder cut back around it with the badge gap. A centred padlock has no room for its counters at 16.
 * Solid: the filled folder notched along the same line, the padlock drawn in the notch.
 */
export default defineIcon({
  id: 'folder-lock',
  tier: 'standard',
  tags: ['directory', 'locked', 'private', 'secure', 'protected', 'padlock'],
  category: 'files',
  solid: true,
  parts: (ctx) => badgedFolder(ctx, padlock(ctx)),
});
