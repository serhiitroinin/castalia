import { circle, defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The ♂ sign (UI units, centrelines): a large ring low left (centre 10.5, 13.5, r 6.75; 6.6 at 20 so it snaps
 * round), and from its rim a shaft at 45° to a solid right-angled head in the top right corner (legs 5.5 along
 * the axes, soft corners): a filled pennant rather than arrow-right's open wings. gender-male and mars both draw
 * this.
 */
export function marsSign(ctx: Ctx) {
  const { p, s } = ctx;
  const c = [10.5, 13.5] as const;
  const k = strokeK(ctx);
  const r = k > 1.6 && k < 2 ? 6.6 : 6.75;
  const tip = [21, 3] as const;
  const leg = 5.5;
  const rim = [c[0] + r * Math.SQRT1_2, c[1] - r * Math.SQRT1_2] as const;
  const base = [tip[0] - leg / 2, tip[1] + leg / 2] as const;
  return {
    ring: part([circle(p(...c), s(r))]),
    arrow: part([
      line(p(...rim), p(...base)),
      polygon([[...p(...tip), s(1.2)], [...p(tip[0], tip[1] + leg), s(1.2)], [...p(tip[0] - leg, tip[1]), s(1.2)]], {
        fill: true,
      }),
    ]),
  };
}

/** Gender-male: the ♂ sign. A glyph: no solid. */
export default defineIcon({
  id: 'gender-male',
  tier: 'standard',
  glyph: true,
  tags: ['male', 'man', 'masculine', 'gender', 'mars', 'symbol'],
  category: 'people',
  parts: (ctx) => marsSign(ctx),
});
