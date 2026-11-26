import { defineIcon, line, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';

/**
 * Twin shafts on x 6.5 and 17.5, standing on the ground line (tails meet it), as in the ISO 780 "this way up"
 * mark. Touching the line, not floating over it, is what separates it from upload's arrow-over-tray.
 * Wings 3.25 (0.72 of arrow-right's 4.5) so the two heads keep clear air between them at 16px.
 */
const XS = [6.5, 17.5] as const;
const WING = 3.25;
const TIP = 3.5;
const GROUND = 20.25;
/** Ground line ends: 2 past each shaft, so it reads as a floor the arrows stand on. */
const GL = 4.5;

/** "This way up": two parallel up arrows standing on a ground line. A direction glyph: no solid. */
export default defineIcon({
  id: 'arrows-ground-up',
  tier: 'standard',
  glyph: true,
  tags: ['this way up', 'this side up', 'upright', 'fragile', 'shipping', 'package'],
  category: 'arrows',
  parts: (ctx) => ({
    arrows: part(XS.flatMap((x) => arrowBetween(ctx, [x, GROUND], [x, TIP], WING))),
    ground: part([line(ctx.p(GL, GROUND), ctx.p(24 - GL, GROUND))]),
  }),
  motion: { recipes: [nudge('arrows', [0, -1])] },
});
