import { defineIcon, elementGeometry, geometry as G, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { offSlash, solidOff } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { behind } from './_cut.ts';
import { handset } from './phone.ts';

/**
 * The handset's fit (UI units): phone.ts's handset flipped (earpiece top right, its spine on the slash's line), scaled
 * by SCALE about its middle and landed at AT, up and left of centre, so the slash shows past its back at the bottom
 * right and the handset's mass, which sits towards its back, stays on the optical centre.
 */
const SCALE = 0.84;
const AT: Vec = [11, 11];

/** The flipped handset, scaled and moved into place (`fill` in a solid). */
function fitted(ctx: Ctx, fill: boolean): Element {
  const { grid, p } = ctx;
  const [m, at] = [p(12, 12), p(...AT)];
  const f = (q: Vec): Vec => G.add(at, G.mul(G.sub(q, m), SCALE));
  const sps = elementGeometry(handset(ctx, {}, true), grid).map((sp) => G.mapSubpath(sp, f));
  return path(G.subpathsToD(sps), fill ? { fill: true } : {});
}

/**
 * Phone-off: phone.ts's handset, whole, flipped so its long axis runs square across the `off` slash (full TLBR
 * diagonal, the line of `badge('off')`, as bell-off and mail-off), which passes behind it (fish-off's `behind`, as
 * candy-off): it shows in the crook between the cups and past the back. Cut, the handset fell into fragments.
 * Solid: the handset fills, the slash drawn over it with a heavy (2×) knock, as bell-off.
 */
export default defineIcon({
  id: 'phone-off',
  tier: 'standard',
  tags: ['call', 'telephone', 'disabled', 'hang up', 'unavailable', 'slash'],
  category: 'communication',
  solid: true,
  parts: (ctx) => {
    const origin = { origin: ctx.p(...AT) };
    if (ctx.solid) return { handset: part([fitted(ctx, true)], origin), off: part(solidOff(ctx)) };
    const h = fitted(ctx, false);
    return { handset: part([h], origin), off: part(behind(ctx, [h], offSlash(ctx))) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
