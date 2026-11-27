import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * VIP: the three capitals set on a cap height of 11 (6.5–17.5): a V with a soft base (reach 1.5), an I, and a P
 * whose bowl is a squircle box (reach 3.5 clamped, letter-b's bowls) over the upper 6.5. Letters sit 4 apart
 * centre to centre at their nearest (4.5 at 16, where the V narrows) so a stroke of air separates them. No solid.
 */
export default defineIcon({
  id: 'vip',
  tier: 'standard',
  tags: ['vip', 'premium', 'member', 'exclusive', 'elite', 'loyalty'],
  category: 'actions',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    const [t, b] = small ? [6.25, 17.75] : [6.5, 17.5];
    const bowl = small ? 12.75 : 12.5;
    // 16: the V narrows and the I steps left so the I and the P's stem keep a 16px stroke of air.
    const [vr, ix] = small ? [8.25, 12.25] : [8.75, 12.75];
    return {
      v: part([polyline([p(2.75, t), [...p((2.75 + vr) / 2, b), s(1.5)], p(vr, t)])]),
      i: part([polyline([p(ix, t), p(ix, b)])]),
      p: part([
        polyline([
          p(16.75, b),
          [...p(16.75, t), s(1.2)],
          [...p(21.25, t), s(3.5)],
          [...p(21.25, bowl), s(3.5)],
          p(16.75, bowl),
        ]),
      ]),
    };
  },
});
