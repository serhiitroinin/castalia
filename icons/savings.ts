import { circle, defineIcon, line, part, polyline, roundedRect, type Element } from '@castalia/dsl';
import { strokeK } from './coin.ts';

/**
 * Savings (UI units, centrelines): a closed money box with a coin slot under its top face and a coin dropping toward
 * the slot from above, set off to the right so it reads as falling, not as a head; beside the box, a stack of coins
 * (three at 20 and 24, two at 16). At 16 the box is narrower, so the coin sits right over the slot. Every gap is a
 * stroke of air at its size. Not a pig (piggy-bank), not a jar. No solid.
 */
const BOX = { l: 2.75, b: 21.25, h: 8.5, reach: 3.5 } as const;
/** The stack: coins `w` wide, the lower ones stepping `step` to the side so each reads as its own coin. */
const STACK = { r: 21.25, w: 4, w16: 5, step: 0.75, b: 21.25, reach: 1.2 } as const;
const COIN = { r: 3 } as const;
/** Half the slot's length. */
const SLOT = 1.5;

export default defineIcon({
  id: 'savings',
  tier: 'standard',
  tags: ['save money', 'deposit', 'budget', 'coin jar', 'money jar', 'fund'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const gap = 2 * k;
    const coins = k > 2 ? 2 : 3;
    const pitch = Math.max(3, gap);
    const w = k > 2 ? STACK.w16 : STACK.w;
    const stackL = STACK.r - w - STACK.step;
    const stackT = STACK.b - pitch * coins;
    const boxR = stackL - gap;
    const top = BOX.b - Math.max(BOX.h, 2 * gap);
    const cy = top - gap - COIN.r;
    const cx = k > 2 ? boxR - gap - SLOT : boxR - COIN.r;
    const slotY = top + gap;
    const sx = Math.min(cx, boxR - gap - SLOT);
    return {
      box: part(
        [
          roundedRect(...p(BOX.l, top), s(boxR - BOX.l), s(BOX.b - top), s(BOX.reach)),
          // the slot, a stroke of air under the box's top face
          line(p(sx - SLOT, slotY), p(sx + SLOT, slotY)),
        ],
        { origin: p(cx, (top + BOX.b) / 2) },
      ),
      stack: part(
        Array.from({ length: coins }, (_, i): Element => {
          const x = stackL + (i % 2 === 1 ? STACK.step : 0);
          const t = stackT + i * pitch;
          if (i === 0) return roundedRect(...p(x, t), s(w), s(pitch), s(STACK.reach));
          // the lower coins show only their sides and bottom, hanging from the coin above
          return polyline([
            p(x, t),
            [...p(x, t + pitch), s(STACK.reach)],
            [...p(x + w, t + pitch), s(STACK.reach)],
            p(x + w, t),
          ]);
        }),
      ),
      coin: part(
        [circle(p(cx, cy), s(COIN.r))],
        { origin: p(cx, cy) },
      ),
    };
  },
});
