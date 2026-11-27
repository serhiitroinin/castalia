import { defineIcon, dot, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { strokeK } from './coin.ts';

/** The case (UI units, centrelines): ink on the 16 × 20 portrait keyline, container reach 4.5. */
const CASE = { l: 4.75, r: 19.25, t: 2.75, b: 21.25, reach: 4.5 } as const;

/**
 * The face per size, every mark a stroke of ink from its neighbours and the case: the display (a small box, reach
 * 1.2, from 20; a rule at 16) and the keypad, a grid of key dots with a tall key down the right column (the
 * plus/equals key) to finish it. Two columns up to 20, three at 24.
 */
function face(k: number) {
  if (k > 2) return { display: { y: 7.5, l: 8.5, r: 15.5 }, cols: [9.75], tall: 14.25, rows: [12.25, 16.75] };
  if (k > 1.6) return { display: { t: 6.5, b: 10, l: 8, r: 16 }, cols: [9.75], tall: 14.25, rows: [13.5, 17.5] };
  return { display: { t: 6, b: 9.5, l: 8, r: 16 }, cols: [8.25, 12], tall: 15.75, rows: [13.25, 17.25] };
}

function keys(ctx: Ctx, knock: boolean): Element[] {
  const { p, s } = ctx;
  const f = face(strokeK(ctx));
  const d = f.display;
  const display =
    'y' in d
      ? line(p(d.l, d.y), p(d.r, d.y), { knock })
      : roundedRect(...p(d.l, d.t), s(d.r - d.l), s(d.b - d.t), s(1.2), { knock });
  const [top, bottom] = f.rows as [number, number];
  return [
    display,
    ...f.rows.flatMap((y) => f.cols.map((x) => dot(p(x, y), undefined, { knock }))),
    line(p(f.tall, top), p(f.tall, bottom), { knock }),
  ];
}

/**
 * Calculator: a portrait case with a display and a keypad of dots and one tall key. Solid: the case fills, display
 * and keys cut out.
 */
export default defineIcon({
  id: 'calculator',
  tier: 'standard',
  tags: ['math', 'calculate', 'arithmetic', 'accounting', 'budget', 'numbers'],
  category: 'finance',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const { l, r, t, b, reach } = CASE;
    return {
      case: part([roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), { fill: true })]),
      keys: part(keys(ctx, solid)),
    };
  },
});
