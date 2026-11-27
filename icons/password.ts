import { defineIcon, dot, line, part, path, type Ctx } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** Asterisk arm (UI units): asterisk's three bars at 90°, 30° and −30°, short enough that three fit in a row. */
const ARM = 2.75;

/**
 * Password: two masked characters and the text cursor over the field's baseline (y 17.5, 16.75 at 16). At 20
 * and 24 the characters are asterisks (asterisk's three bars, each one path to stay in the detail budget); at
 * 16, where the bars would clot, they are dots. No solid.
 */
export default defineIcon({
  id: 'password',
  tier: 'standard',
  tags: ['passcode', 'masked', 'asterisk', 'credentials', 'login', 'secret'],
  category: 'security',
  parts: (ctx) => {
    const { p, s } = ctx;
    const big = is16(ctx);
    const y = big ? 9.5 : 10;
    const base = big ? 16.75 : 17.5;
    const xs = [5, 12];
    const star = (x: number) => {
      const bar = (deg: number) => {
        const [dx, dy] = [Math.cos((deg * Math.PI) / 180) * ARM, Math.sin((deg * Math.PI) / 180) * ARM];
        const [a, b] = [p(x - dx, y - dy), p(x + dx, y + dy)];
        return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
      };
      return path(bar(90) + bar(30) + bar(-30));
    };
    const chars = big ? [5.5, 12].map((x) => dot(p(x, y), s(1.75))) : xs.map(star);
    const ch = big ? 2.75 : 3.5;
    const cursor = line(p(18.5, y - ch), p(18.5, y + ch));
    return {
      chars: part(chars, { origin: p(12, y) }),
      cursor: part([cursor], { origin: p(18.5, y) }),
      field: part([line(p(2.75, base), p(21.25, base))], { origin: p(12, base) }),
    };
  },
});
