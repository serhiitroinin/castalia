import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { markArm } from './circle-plus.ts';
import { FOLDER_MARK_C, fitInFolder, folderRoom, is16, knocked, markedFolder } from './folder-check.ts';

/** circle-x's half diagonal run: 0.75 of circle-plus's arm (3), so the x matches the plus by eye. */
const D = markArm * 0.75;

/** The x at `f` of circle-x's size, centred in the folder body. */
function folderXAt({ p }: Ctx, f: number): Element[] {
  const [cx, cy] = FOLDER_MARK_C;
  const d = D * f;
  return [line(p(cx - d, cy - d), p(cx + d, cy + d)), line(p(cx + d, cy - d), p(cx - d, cy + d))];
}

/**
 * Folder-x: folder-check's folder with circle-x's x centred in the body, full size where it keeps a stroke
 * clear of the edges, shrunk where it doesn't (at 16 to the body's whole room, 2.25). Solid: the filled folder with the x cut out. Motion:
 * the x draws on.
 */
export default defineIcon({
  id: 'folder-x',
  tier: 'standard',
  tags: ['directory', 'delete', 'remove', 'cancel', 'close', 'error'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    // At 16 the fit's snapping margin closes the x into a blob: take the whole room (a stroke of gap) instead.
    const f = is16(ctx) ? folderRoom(ctx).down / D : fitInFolder(ctx, (g) => folderXAt(ctx, g));
    return markedFolder(ctx, knocked(ctx, folderXAt(ctx, f)));
  },
  motion: { recipes: [drawOn(['mark'])] },
});
