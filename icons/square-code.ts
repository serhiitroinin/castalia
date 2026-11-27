import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { chevrons } from './code.ts';
import { strokeK } from './file-check.ts';
import { arrowBox } from './square-arrow-right.ts';

/**
 * The boxed pair (UI units): code's `< >` at scale `k`, set tight, the open ends only `air` of ink apart, so the
 * chevrons stand taller than a box button's usual small pair and the drawing stays clear of the reference one:
 * 9.5 tall at 24 (k 1.05), 8.5 at 20, 7 at 16, the tips about a pixel inside square.ts's box.
 */
const BOXED = { 24: { k: 1.05, air: 1.5 }, 20: { k: 0.95, air: 1.5 }, 16: { k: 0.78, air: 1.5 } } as const;

/** Square-code: square.ts's box (3–21, reach 5) holding code's `< >`, tall and tight. No solid. */
export default defineIcon({
  id: 'square-code',
  tier: 'lean',
  tags: ['code', 'developer', 'programming', 'source', 'snippet', 'square'],
  category: 'dev',
  parts: (ctx: Ctx) => {
    const sk = strokeK(ctx);
    const { k, air } = BOXED[sk > 2 ? 16 : sk > 1.6 ? 20 : 24];
    return { box: arrowBox(ctx), code: part(chevrons(ctx, k, [12, 12], 0, air)) };
  },
});
