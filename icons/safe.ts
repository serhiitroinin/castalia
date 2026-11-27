import { circle, defineIcon, dot, line, part, path, roundedRect, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** The door's working centre (UI units): dial or wheel, a touch above the body's middle. */
export const SAFE_Y = 10.75;

/**
 * The strongbox (UI units): a soft square body 3–21 × 3–18.5 (reach 4.5) standing on two short feet that drop
 * from its floor to 21 at x 7 and 17 (one path, to keep the detail budget for the door). Shared by safe and vault.
 */
export function safeBody({ p, s }: Ctx, { fill = false }: { fill?: boolean } = {}): Element[] {
  return [
    roundedRect(...p(3, 3), s(18), s(15.5), s(4.5), { fill }),
    path(transformPath('M7 18.5V21M17 18.5V21', { scale: s(1) })),
  ];
}

/**
 * Safe: the strongbox with a combination dial (ring r 3) left of a handle bar, the dial's centre dot from 24px.
 * At 16 the handle goes and the dial (r 3.25) moves to the middle, so the gaps hold. No solid.
 */
export default defineIcon({
  id: 'safe',
  tier: 'standard',
  tags: ['strongbox', 'deposit', 'combination', 'savings', 'secure', 'storage'],
  category: 'security',
  parts: (ctx) => {
    const { p, s } = ctx;
    const big = is16(ctx);
    const dc = big ? 12 : 10;
    return {
      body: part(safeBody(ctx), { origin: p(12, 12) }),
      dial: part(
        [circle(p(dc, SAFE_Y), s(big ? 3.25 : 3)), dot(p(dc, SAFE_Y), undefined, { min: 24 })],
        { origin: p(dc, SAFE_Y) },
      ),
      ...(big ? {} : { handle: part([line(p(16.75, SAFE_Y - 2.25), p(16.75, SAFE_Y + 2.25))], { origin: p(16.75, SAFE_Y) }) }),
    };
  },
});
