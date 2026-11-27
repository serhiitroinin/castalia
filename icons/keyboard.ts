import { defineIcon, dot, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The keyboard (UI units, centrelines): a landscape squircle on the tv keyline width (2.75–21.25), 4.5–19.5
 * tall, reach 4.5. Inside, rows are spaced a quarter of the height apart (3.75, two strokes at 20): two rows
 * of key dots (four, then three staggered between them) and the spacebar. At 16 two strokes are 4.5, so it
 * keeps one row of three keys and the spacebar, a third of the height apart.
 */
export const KEYBOARD = { l: 2.75, r: 21.25, t: 4.5, b: 19.5, reach: 4.5, space: [8.5, 15.5] } as const;

/** Per-size case: at 16 it is three key rows of two strokes (13.5) tall, 5.25–18.75, so it reads wide. */
export function keyboardGeom(ctx: Ctx) {
  return is16(ctx) ? { ...KEYBOARD, t: 5.25, b: 18.75 } : KEYBOARD;
}

/** The case (`fill` in solid). */
export function keyboardCase(ctx: Ctx, options: { fill?: boolean } = {}): Element {
  const { p, s } = ctx;
  const { l, r, t, b, reach } = keyboardGeom(ctx);
  return roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), options);
}

/** Keys and spacebar (knocked out in solid). */
export function keyboardKeys(ctx: Ctx): Element[] {
  const { p, solid } = ctx;
  const { l, r, t, b, space } = keyboardGeom(ctx);
  const o = solid ? { knock: true as const } : {};
  const spacebar = (y: number) => line(p(space[0], y), p(space[1], y), o);
  if (is16(ctx)) {
    const step = (b - t) / 3;
    return [...[7.25, 12, 16.75].map((x) => dot(p(x, t + step), undefined, o)), line(p(7.25, t + 2 * step), p(16.75, t + 2 * step), o)];
  }
  const step = (b - t) / 4;
  const x0 = l + step;
  const dx = (r - l - 2 * step) / 3;
  const top = [0, 1, 2, 3].map((i) => dot(p(x0 + i * dx, t + step), undefined, o));
  const mid = [0, 1, 2].map((i) => dot(p(x0 + (i + 0.5) * dx, t + 2 * step), undefined, o));
  return [...top, ...mid, spacebar(t + 3 * step)];
}

/** keyboard.ts exactly: the case and its keys, as parts. */
export function keyboardParts(ctx: Ctx) {
  return { case: part([keyboardCase(ctx, { fill: true })]), keys: part(keyboardKeys(ctx)) };
}

/**
 * Keyboard: a landscape case with two rows of key dots (the second staggered) and a spacebar; at 16 one
 * row of three keys and the spacebar. The anchor for keyboard-off. Solid: the case fills, keys cut out.
 */
export default defineIcon({
  id: 'keyboard',
  tier: 'rich',
  tags: ['typing', 'keys', 'input', 'type', 'hardware', 'shortcuts'],
  category: 'devices',
  solid: true,
  parts: (ctx) => keyboardParts(ctx),
});
