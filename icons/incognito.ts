import { arc, circle, defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * Incognito: a spy's brimmed hat over a pair of round glasses. The crown slopes in to a soft top (reach 2),
 * the brim runs edge to edge at y 10, the lenses (r 3.25, 3 at 16) hang below joined by a little bridge arc.
 * No solid.
 */
export default defineIcon({
  id: 'incognito',
  tier: 'standard',
  tags: ['private', 'anonymous', 'spy', 'hidden', 'browsing', 'disguise'],
  category: 'security',
  parts: (ctx) => {
    const { p, s } = ctx;
    const lr = is16(ctx) ? 3 : 3.25;
    const ly = 17.25;
    return {
      hat: part(
        [polyline([p(5.5, 10), [...p(7.75, 3.5), s(2)], [...p(16.25, 3.5), s(2)], p(18.5, 10)]), line(p(2.75, 10), p(21.25, 10))],
        { origin: p(12, 7) },
      ),
      glasses: part(
        [circle(p(7, ly), s(lr)), circle(p(17, ly), s(lr)), arc(p(12, ly + 0.5), s(1.75), 200, 340)],
        { origin: p(12, ly) },
      ),
    };
  },
});
