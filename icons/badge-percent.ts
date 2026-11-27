import { defineIcon, part } from '@castalia/dsl';
import { SEAL_C, sealOutline } from './badge.ts';
import { percentMark } from './percent.ts';

/**
 * Badge-percent: the badge seal with percent's sign inside, shrunk (0.62, 0.55 at 16) and its rings drawn as dots
 * so they stay open. Slash ends and dots sit toward lobes, where the seal is farthest out. No solid.
 */
export default defineIcon({
  id: 'badge-percent',
  tier: 'standard',
  tags: ['discount', 'sale', 'offer', 'deal', 'promotion', 'coupon'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const scale = small ? 0.55 : 0.62;
    return {
      seal: part([sealOutline(ctx)], { origin: p(...SEAL_C) }),
      mark: part(percentMark(ctx, { c: SEAL_C, scale, dots: small, dotR: 1.5 })),
    };
  },
});
