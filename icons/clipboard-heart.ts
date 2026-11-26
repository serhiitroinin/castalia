import { defineIcon, geometry as G, parsePath, path } from '@castalia/dsl';
import { MARK_C, markArmFor, markedClipboard } from './clipboard-check.ts';
import { HEART } from './heart-plus.ts';

/** Centre of heart-plus's HEART outline (box 3–21 × 4.25–20.35). */
const HEART_C = [12, 12.3] as const;

/**
 * Clipboard-heart: heart-plus's heart centred on the board, 2.2 × the board's arm wide (as book-heart and
 * bookmark-heart: lobes read smaller than straight arms). At 16 the stroke closes it into a small solid
 * heart. No solid.
 */
export default defineIcon({
  id: 'clipboard-heart',
  tier: 'standard',
  tags: ['health', 'medical', 'patient', 'record', 'care', 'favourite'],
  category: 'files',
  parts: (ctx) => {
    const { p } = ctx;
    const k = (2.2 * markArmFor(ctx)) / 18;
    const sps = parsePath(HEART).map((sp) =>
      G.mapSubpath(sp, ([x, y]) => p(MARK_C[0] + (x - HEART_C[0]) * k, MARK_C[1] + (y - HEART_C[1]) * k)),
    );
    return markedClipboard(ctx, [path(G.subpathsToD(sps))]);
  },
});
