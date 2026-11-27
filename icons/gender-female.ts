import { circle, defineIcon, line, part, type Ctx } from '@castalia/dsl';

/** The ring radius: 6, and 5.625 at 16 (a whole number of half pixels across, so the snapped ring stays round). */
const ringRadius = ({ stroke, s }: Ctx): number => (stroke / s(1) > 2 ? 5.625 : 6);

/**
 * Gender-female: the ♀ sign: a ring centred high, a stem down from its rim to the live area's floor and a cross
 * bar 6 wide across it, lower at 16 so it clears the ring by a stroke. A glyph: no solid.
 */
export default defineIcon({
  id: 'gender-female',
  tier: 'standard',
  glyph: true,
  tags: ['female', 'woman', 'feminine', 'gender', 'venus', 'symbol'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const r = ringRadius(ctx);
    const cy = 3 + r;
    const bar = small ? 18.5 : 17.75;
    return {
      ring: part([circle(p(12, cy), s(r))]),
      cross: part([line(p(12, cy + r), p(12, 21.25)), line(p(9, bar), p(15, bar))]),
    };
  },
});
