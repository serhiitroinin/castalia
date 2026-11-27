import { defineIcon, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';

/**
 * The mouse (UI units, centrelines): a body that tapers towards the top, 9 wide at the top (x 7.5–16.5)
 * and 14.5 at the foot (x 4.75–19.25), 18.5 tall (y 2.75–21.25), every corner softened with reach 5, so
 * it reads as a hand-shaped body, not a box or a pill. The two buttons are split off the top: a bar across
 * at y 10 (below the corner curves, so it meets the straight walls) and a seam down the centre line from
 * the top to the bar.
 */
export const MOUSE = { top: [7.5, 16.5], bottom: [4.75, 19.25], t: 2.75, b: 21.25, reach: 5, bar: 10 } as const;

/** The wall's x at height `y` (left or right), on the straight run between the corners. */
const wallX = (side: 0 | 1, y: number): number => {
  const { top, bottom, t, b } = MOUSE;
  return top[side]! + ((bottom[side]! - top[side]!) * (y - t)) / (b - t);
};

/** The body outline; `fill` in solid. */
export function mouseBody({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { top, bottom, t, b, reach } = MOUSE;
  const R = s(reach);
  return polygon(
    [
      [...p(top[0], t), R],
      [...p(top[1], t), R],
      [...p(bottom[1], b), R],
      [...p(bottom[0], b), R],
    ],
    options,
  );
}

/** The buttons: the bar and the seam (knocked out of the filled body in solid). */
export function mouseButtons({ p, solid }: Ctx): Element[] {
  const { t, bar } = MOUSE;
  const o = solid ? { knock: true } : {};
  return [line(p(wallX(0, bar), bar), p(wallX(1, bar), bar), o), line(p(12, t), p(12, bar), o)];
}

/** The mouse's parts: body and buttons. Shared by every mouse-* icon. */
export function mouseParts(ctx: Ctx) {
  return {
    body: part([mouseBody(ctx, { fill: true })]),
    buttons: part(mouseButtons(ctx), { origin: ctx.p(12, MOUSE.bar) }),
  };
}

/**
 * Computer mouse: a soft tapered body with its two buttons split off the top (bar and seam).
 * Solid: the body filled, bar and seam cut out.
 */
export default defineIcon({
  id: 'mouse',
  tier: 'standard',
  tags: ['computer mouse', 'input', 'click', 'buttons', 'peripheral', 'device'],
  category: 'devices',
  solid: true,
  parts: (ctx) => mouseParts(ctx),
});
