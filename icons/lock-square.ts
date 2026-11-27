import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { is16, padlock, type PadlockSpec } from './lock.ts';
import { arrowBox } from './square-arrow-right.ts';

/** The boxed padlock (UI units): lock's padlock shrunk to sit wholly inside the box, a full gap clear of it. */
const BOXED: PadlockSpec = { l: 7, r: 17, t: 10.5, b: 15.75, reach: 2, half: 3, top: 5.75, keyhole: 'dot', keyholeMin: 20 };
/** At 16: the shackle drops a unit and the body rises, so the gaps to the box hold at the heavier stroke. */
const BOXED16: PadlockSpec = { l: 7.5, r: 16.5, t: 11.25, b: 16, reach: 2, half: 2.75, top: 7.5, keyhole: 'none' };

/**
 * Lock-square: square's rounded box (arrowBox) with lock's padlock (`padlock`) standing whole inside it,
 * shackle and body both clear of the frame. No solid.
 */
export default defineIcon({
  id: 'lock-square',
  tier: 'standard',
  tags: ['padlock', 'locked', 'secure', 'square', 'private', 'protected'],
  category: 'security',
  parts: (ctx: Ctx) => {
    const spec = is16(ctx) ? BOXED16 : BOXED;
    const { body, shackle } = padlock(ctx, { spec });
    const cx = (spec.l + spec.r) / 2;
    return {
      box: arrowBox(ctx),
      shackle: part([shackle], { origin: ctx.p(cx - spec.half, spec.t) }),
      body: part(body, { origin: ctx.p(cx, (spec.t + spec.b) / 2) }),
    };
  },
});
