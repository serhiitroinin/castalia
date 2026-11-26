import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { markArm } from './circle-plus.ts';
import { FILE, FILE_MARK_C, fitOnSheet, is16, knocked, markedFile, strokeK } from './file-check.ts';

/** circle-x's half diagonal run: 0.75 of circle-plus's arm (3), as folder-x. */
const D = markArm * 0.75;

/** folder-x's x at `f` of circle-x's size, centred under the fold. */
function sheetXAt({ p }: Ctx, f: number): Element[] {
  const [cx, cy] = FILE_MARK_C;
  const d = D * f;
  return [line(p(cx - d, cy - d), p(cx + d, cy + d)), line(p(cx + d, cy - d), p(cx - d, cy + d))];
}

/**
 * File-x: the sheet with folder-x's x (circle-x's size) centred under the fold, full size where it keeps a
 * stroke clear of the fold and the floor, shrunk where it doesn't; at 16, as folder-x, it takes the whole
 * room to the floor (a stroke of gap). Solid: the filled sheet with the x cut out. Motion: the x draws on.
 */
export default defineIcon({
  id: 'file-x',
  tier: 'standard',
  tags: ['document', 'delete', 'remove', 'cancel', 'close', 'error'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    const f = is16(ctx) ? (FILE.b - FILE_MARK_C[1] - 2 * strokeK(ctx)) / D : fitOnSheet(ctx, (g) => sheetXAt(ctx, g));
    return markedFile(ctx, knocked(ctx, sheetXAt(ctx, f)));
  },
  motion: { recipes: [drawOn(['mark'])] },
});
