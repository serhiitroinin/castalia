import { defineIcon } from '@castalia/dsl';
import { markedFolder } from './folder-check.ts';
import { folderPlus } from './folder-plus.ts';

/** Folder-minus: folder-check's folder with folder-plus's bar alone. Solid: filled folder, bar cut out. */
export default defineIcon({
  id: 'folder-minus',
  tier: 'standard',
  tags: ['directory', 'remove', 'delete', 'subtract', 'minus', 'files'],
  category: 'files',
  solid: true,
  parts: (ctx) => markedFolder(ctx, folderPlus(ctx, true)),
});
