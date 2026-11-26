import { defineIcon, polyline, type Ctx, type Element } from '@castalia/dsl';
import { chevronArm, chevronPoints } from './chevron-right.ts';
import { FOLDER_MARK_C, fitInFolder, markedFolder, strokeK } from './folder-check.ts';

/**
 * Code brackets `< >`: two of chevron-right's chevrons (arm 4.5), pointing out, at scale `k`, their boxes
 * `spread` × k either side of `FOLDER_MARK_C`, further apart where the stroke would close the gap (16).
 */
export function codeBrackets(ctx: Ctx, k: number, spread = 4.25): Element[] {
  const { p } = ctx;
  const [cx, cy] = FOLDER_MARK_C;
  // Keep a stroke of ink (plus a quarter for snapping) between the two chevrons' open ends.
  const d = Math.max(spread * k, (chevronArm * k + 2 * strokeK(ctx) + 0.25) / 2);
  return (['left', 'right'] as const).map((dir) =>
    polyline(chevronPoints(dir, k, [cx + (dir === 'left' ? -d : d), cy], 0).map(([x, y]) => p(x, y))),
  );
}

/**
 * Folder-code: folder-check's folder with code brackets `< >` (chevron-right's chevrons) centred in the body,
 * shrunk to keep a stroke clear of the edges. No solid.
 */
export default defineIcon({
  id: 'folder-code',
  tier: 'standard',
  tags: ['directory', 'code', 'developer', 'programming', 'source', 'project'],
  category: 'files',
  parts: (ctx) => {
    const k = fitInFolder(ctx, (g) => codeBrackets(ctx, g), 0.8);
    return markedFolder(ctx, codeBrackets(ctx, k));
  },
});
