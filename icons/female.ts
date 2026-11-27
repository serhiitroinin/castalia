import { circle, defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { BADGE, genderBust } from './male.ts';
import { strokeK } from './square-user.ts';

/**
 * Female: male's person (user's head and shoulders, low left) with a small ♀ at the top right in place of the
 * ♂: male's badge ring, a stem down from it and a short cross bar. No solid.
 */
export default defineIcon({
  id: 'female',
  tier: 'standard',
  tags: ['woman', 'person', 'gender', 'girl', 'feminine', 'profile'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { c, r } = BADGE(k);
    // 16: male's ring sits low for its shaft; the ♀ stands taller, so it moves back up and right.
    const cx = k > 2 ? 17.25 : c[0];
    const cy = (k > 2 ? 2.625 : 2.75) + r;
    const end = cy + r + (k > 2 ? 5.25 : 5);
    const bar = end - (k > 2 ? 2.25 : 2);
    return {
      person: part(genderBust(ctx)),
      sign: part([
        circle(p(cx, cy), s(r)),
        line(p(cx, cy + r), p(cx, end)),
        line(p(cx - 2, bar), p(cx + 2, bar)),
      ]),
    };
  },
});
