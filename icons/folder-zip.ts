import { defineIcon, part } from '@castalia/dsl';
import { zipperStrip } from './file-zip.ts';
import { FOLDER, folderBody } from './folder-check.ts';

/**
 * Zipper axis x (UI units): on the tab's flat top (x 6–8.3), so the strip runs the folder's full height
 * (4–20) rather than the shallow body's (6.5–20).
 */
const ZX = 7.25;

/**
 * Folder-zip: a zipped folder, folder-check's folder (flap and label dropped) with file-zip's zipper strip
 * hanging from the tab's top edge down through the body: spine, alternating teeth, pull. No solid.
 */
export default defineIcon({
  id: 'folder-zip',
  tier: 'standard',
  tags: ['directory', 'archive', 'compressed', 'zipper', 'package', 'bundle'],
  category: 'files',
  parts: (ctx) => ({
    folder: part([folderBody(ctx)], { origin: ctx.p(12, 12) }),
    zip: part(zipperStrip(ctx, ZX, FOLDER.tabT, FOLDER.b, FOLDER.l), { origin: ctx.p(ZX, 13) }),
  }),
});
