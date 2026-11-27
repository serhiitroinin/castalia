import { defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';

/**
 * The F's cap box per drawing (UI units, centrelines), on square-number's boxes (7–17 at 24, 7.5–16.5 at 20 and
 * 16), so the letter keeps two strokes of centreline off the box. `mid` is the middle bar, a touch above half
 * height as on a type F; at 16 it sits a full 16px gap (4.5) under the cap line.
 */
function fBox({ stroke, s }: Ctx): { t: number; b: number; mid: number } {
  const k = stroke / s(1);
  if (k > 2) return { t: 7.5, b: 16.5, mid: 12 };
  if (k > 1.6) return { t: 7.5, b: 16.5, mid: 11.75 };
  return { t: 7, b: 17, mid: 11.75 };
}

/**
 * Square-f: square.ts's box (3–21, reach 5) holding a stroked capital F, the function-key letter, set wide: stem
 * at x 8.75, cap bar out to 16, middle bar to 14.5. The stem's top corner is a joint (reach 1.2), as on letter-b. No solid.
 */
export default defineIcon({
  id: 'square-f',
  tier: 'lean',
  tags: ['function', 'key', 'keyboard', 'letter', 'shortcut', 'hotkey'],
  category: 'actions',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { t, b, mid } = fBox(ctx);
    const stem = 8.75;
    return {
      box: arrowBox(ctx),
      letter: part([
        polyline([p(16, t), [...p(stem, t), s(1.2)], p(stem, b)]),
        line(p(stem, mid), p(14.5, mid)),
      ]),
    };
  },
});
