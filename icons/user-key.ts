import { circle, defineIcon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { badgedUser, is16 } from './user-plus.ts';

/** Key ring centre (UI units). */
const RING_C = (ctx: Ctx): Vec => (is16(ctx) ? [15.5, 17.5] : [15.75, 17.75]);

/**
 * file-key's key (folder-key's: ring r 2, 2.25 at 16, shaft right to the live area's edge, one tooth bent down with
 * reach 1.2), its ring moved 1.5 units right so the key covers the corner, not the person's middle. Level, so it
 * reads as a key and not a magnifier.
 */
function cornerKey(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const r = is16(ctx) ? 2.25 : 2;
  const [x, y] = RING_C(ctx);
  const right = 21.5;
  return [circle(p(x, y), s(r)), polyline([p(x + r, y), [...p(right, y), s(1.2)], p(right, y + 2.25)])];
}

/**
 * User-key: user-plus's person with file-key's key lying across the lower-right corner, the right shoulder cut
 * back around it with the badge gap. Credentials, access. No solid.
 */
export default defineIcon({
  id: 'user-key',
  tier: 'standard',
  tags: ['person', 'key', 'credentials', 'access', 'login', 'password'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, cornerKey(ctx), [18.5, 18.5]),
});
