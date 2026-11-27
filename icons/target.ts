import { circle, defineIcon, dot, part } from '@castalia/dsl';
import { COIN_C, coinRadius, strokeK } from './coin.ts';

/**
 * Ring and bullseye radii (UI units, centrelines; the bullseye is a filled disc). At 16 the inner ring and the
 * bullseye shrink so each band of air stays at least a stroke and a half of a pixel wide.
 */
const inner = (k: number): number => (k > 2 ? 4.75 : 5.5);
const bull = (k: number): number => (k > 2 ? 1.5 : 1.75);

/**
 * Target: an archery butt seen face on, two concentric rings (the outer on the circle keyline, as coin) round a
 * filled bullseye. No crosshair ticks, so it stays clear of crosshair and locate. No solid.
 */
export default defineIcon({
  id: 'target',
  tier: 'standard',
  tags: ['goal', 'aim', 'bullseye', 'archery', 'objective', 'focus'],
  category: 'gaming',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const c = p(...COIN_C);
    return {
      rings: part([circle(c, s(coinRadius(ctx))), circle(c, s(inner(k)))]),
      bullseye: part([dot(c, s(bull(k)))]),
    };
  },
});
