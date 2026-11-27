import { defineIcon, geometry as G, parsePath, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { HEART } from './heart-plus.ts';
import { badgedMail } from './mail-open.ts';

/** Centre of heart-plus's HEART outline (box 3–21 × 4.25–20.35), as folder-heart. */
const HEART_C: Vec = [12, 12.3];
/** Badge heart centre (UI units): home-heart's badge heart moved into the mail's corner. */
const MAIL_HEART_C: Vec = [18.5, 18.75];

/** home-heart's badge heart: heart-plus's heart at 7 wide (half a unit under home-heart's, to fit the corner) (lobes read smaller than a plus's arms). */
function mailHeart({ p }: Ctx): Element[] {
  const f = 7 / 18;
  const [cx, cy] = MAIL_HEART_C;
  const sps = parsePath(HEART).map((sp) => G.mapSubpath(sp, ([x, y]) => p(cx + (x - HEART_C[0]) * f, cy + (y - HEART_C[1]) * f)));
  return [path(G.subpathsToD(sps))];
}

/**
 * Mail-heart: mail's envelope with home-heart's small heart as the corner badge, body and flap cut back
 * around it with the badge gap. A love letter, a favourite message. At 16 the stroke closes the heart into a
 * small solid heart. No solid.
 */
export default defineIcon({
  id: 'mail-heart',
  tier: 'standard',
  tags: ['email', 'envelope', 'love', 'favourite', 'like', 'valentine'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, mailHeart(ctx), MAIL_HEART_C),
});
