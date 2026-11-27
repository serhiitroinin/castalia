import { defineIcon, type Ctx, type Element } from '@castalia/dsl';
import { chevronArm } from './chevron-right.ts';
import { ringMedia } from './circle-play.ts';
import { chevrons } from './code.ts';
import { strokeK } from './file-check.ts';

/**
 * The largest `< >` (code's chevrons, scale up to 1) whose ink keeps a stroke of air inside the ring: every
 * point within `lim` of the centre. The pair is set tight, its open ends only `air` of ink apart, so the
 * chevrons can be as tall as the ring allows (about 9 at 24, 6.5 at 16). At 16 the air (open ends, and the
 * tips to the ring) is 1.5, a pixel, instead of a stroke and a quarter: with a full stroke the pair shrinks
 * to a blot.
 */
function ringCode(ctx: Ctx): Element[] {
  const sk = strokeK(ctx);
  const air = sk > 2 ? 1.5 : sk + 0.25;
  const lim = 10 - 1.5 * sk - air;
  let k = 1;
  for (; k > 0.3; k -= 0.025) {
    const a = chevronArm * k;
    const d = (a + sk + air) / 2;
    if (d + a / 2 <= lim && Math.hypot(d - a / 2, a) <= lim) break;
  }
  return chevrons(ctx, k, [12, 12], 0, air);
}

/** Code-circle: circle-play's ring holding code's `< >`, shrunk to fit. No solid. */
export default defineIcon({
  id: 'code-circle',
  tier: 'lean',
  tags: ['code', 'developer', 'programming', 'source', 'circle', 'badge'],
  category: 'dev',
  parts: (ctx) => {
    const { ring, mark } = ringMedia(ctx, ringCode(ctx));
    return { ring, code: mark };
  },
});
