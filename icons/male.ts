import { circle, defineIcon, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';
import { bust, strokeK } from './square-user.ts';

/** The bust (square-user's `bust`, low left) per size: centre, head radius, half width, rise. */
export const GENDER_BUST = (k: number) =>
  k > 2 ? { cx: 8.25, hr: 2.25, w: 5.25, rise: 4.5 } : k > 1.6 ? { cx: 8.5, hr: 3, w: 6, rise: 5 } : { cx: 8.5, hr: 3, w: 6, rise: 5 };

/** The person half of male and female: user's head and shoulders standing on the floor, left of centre. */
export function genderBust(ctx: Ctx): Element[] {
  const b = GENDER_BUST(strokeK(ctx));
  const { head, body } = bust(ctx, { ...b, feet: 21.25 });
  return [head, body];
}

/** The small badge ring (UI units): centre and radius per size; female's ♀ uses the same ring. */
export const BADGE = (k: number): { c: readonly [number, number]; r: number } =>
  k > 2 ? { c: [16.125, 8.625], r: 2.25 } : { c: [17.25, 7.25], r: 2.75 };

/**
 * Male: a person (user's head and shoulders, low left) with a small ♂ at the top right: gender-male's
 * construction at badge size, a ring and a 45° shaft to a solid right-angled head. No solid.
 */
export default defineIcon({
  id: 'male',
  tier: 'standard',
  tags: ['man', 'person', 'gender', 'boy', 'masculine', 'profile'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const { c, r } = BADGE(strokeK(ctx));
    const tip: readonly [number, number] = strokeK(ctx) > 2 ? [21.375, 2.625] : [21.25, 2.75];
    const legL = strokeK(ctx) > 2 ? 3 : 3.5;
    const rim: readonly [number, number] = [c[0] + r * Math.SQRT1_2, c[1] - r * Math.SQRT1_2];
    const base: readonly [number, number] = [tip[0] - legL / 2, tip[1] + legL / 2];
    return {
      person: part(genderBust(ctx)),
      sign: part([
        circle(p(...c), s(r)),
        line(p(...rim), p(...base)),
        polygon([p(...tip), p(tip[0], tip[1] + legL), p(tip[0] - legL, tip[1])], { fill: true }),
      ]),
    };
  },
});
