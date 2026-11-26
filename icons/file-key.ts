import { circle, defineIcon, polyline, type Ctx, type Element } from '@castalia/dsl';
import { badgedFile, is16 } from './file-check.ts';

/**
 * folder-key's key as the corner badge (UI units), lying across the page's lower-right corner: the ring on
 * the left (r 2, 2.25 at 16, as folder-key), the shaft running right to the live area's edge, where its
 * tooth bends down (reach 1.2). One tooth: a second has no stroke of clearance from the first. Level, as folder-key lies, so it reads
 * as a key and not a magnifier. A key across the page's middle has no room for its ring's counter at 16.
 */
export function badgeKey(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const big = is16(ctx);
  const r = big ? 2.25 : 2;
  const y = 17.75;
  const ringX = big ? 13.75 : 14;
  const right = 21.5;
  const tooth = 2.25;
  return [
    circle(p(ringX, y), s(r)),
    polyline([p(ringX + r, y), [...p(right, y), s(1.2)], p(right, y + tooth)]),
  ];
}

/**
 * File-key: the sheet with folder-key's key lying across its lower-right corner as the badge, bottom right, the page cut back
 * around it. Access, credentials, an encrypted file. No solid.
 */
export default defineIcon({
  id: 'file-key',
  tier: 'standard',
  tags: ['document', 'key', 'password', 'access', 'credentials', 'secret'],
  category: 'files',
  parts: (ctx) => badgedFile(ctx, badgeKey(ctx), [17.5, 18.5]),
});
