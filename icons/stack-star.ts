import { defineIcon, part, polyline, roundedRect, type Ctx } from '@castalia/dsl';
import { softStar } from './shield-star.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * A stack of cards (UI units, centrelines): the front card sits bottom-left, the cards behind it step up and
 * right by `d`, each showing only as an L of its top and right edges. `d` is two strokes so every edge keeps a
 * stroke of air from the one in front. Two cards behind from 20px; at 16 one, so the front card keeps room for
 * its star.
 */
function stack(ctx: Ctx) {
  const { stroke, s } = ctx;
  const small = is16(ctx);
  const n = small ? 1 : 2;
  const d = small ? 4.5 : Math.max(3, (2 * stroke) / s(1));
  const right = 21 - n * d;
  const top = 3 + n * d;
  return { n, d, right, top, R: small ? 3 : 3.5 };
}

/**
 * Stack-star: the front card holds shield-star's soft star, the cards behind it show as stepped L edges, so the
 * whole reads as a pile of cards with the starred one on top. Corners reach 3.5 (2 at 16). No solid.
 */
export default defineIcon({
  id: 'stack-star',
  tier: 'standard',
  tags: ['stack', 'star', 'favorite', 'collection', 'featured', 'layers'],
  category: 'actions',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    const { n, d, right, top, R } = stack(ctx);
    const reach = small ? 2 : 3.5;
    const backs = Array.from({ length: n }, (_, i) => {
      const k = i + 1;
      const y = top - k * d;
      const x = right + k * d;
      return polyline([p(3 + k * d + reach, y), [...p(x, y), s(reach)], p(x, 21 - k * d - reach)]);
    });
    const c: [number, number] = [(3 + right) / 2, (top + 21) / 2];
    return {
      back: part(backs),
      card: part([roundedRect(...p(3, top), s(right - 3), s(21 - top), s(reach))], { origin: p(...c) }),
      star: part([softStar(ctx, c, R)], { origin: p(...c) }),
    };
  },
});
