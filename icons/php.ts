import { defineIcon } from '@castalia/dsl';
import { is16, strokeK } from './file-check.ts';
import { letteredFile, letterH, letterP } from './javascript.ts';

/**
 * "PHP" across the sheet's foot (UI units, centrelines), per size: P bowl width `p`, H width `h`, `g1` from the
 * first P's bowl to the H and `g2` from the H to the second P's stem (stem facing stem, so at least two strokes,
 * with a quarter to spare at 16 for snapping). The row is centred on x 12.25 so the 24px stems land on pixel centres. At 16 the bowls are bare half rounds (2.25 wide): three letters need 17.75 of the 18.5 across.
 */
const LAYOUT = {
  16: { p: 2.25, h: 4.25, g1: 4.25, g2: 4.75 },
  20: { p: 3, h: 4.4, g1: 3.6, g2: 3.6 },
  24: { p: 3.5, h: 5, g1: 3, g2: 3 },
} as const;

/** PHP: the sheet with "PHP" across its foot, as javascript's label (no logo). No solid. */
export default defineIcon({
  id: 'php',
  tier: 'standard',
  tags: ['script', 'code', 'file', 'server', 'programming', 'language'],
  category: 'dev',
  parts: (ctx) => {
    const L = is16(ctx) ? LAYOUT[16] : strokeK(ctx) > 1.6 ? LAYOUT[20] : LAYOUT[24];
    const total = 2 * L.p + L.h + L.g1 + L.g2;
    const a = 12.25 - total / 2;
    const h0 = a + L.p + L.g1;
    const h1 = h0 + L.h;
    const b = h1 + L.g2;
    return letteredFile(ctx, [letterP(ctx, a, L.p), ...letterH(ctx, h0, h1), letterP(ctx, b, L.p)]);
  },
});
