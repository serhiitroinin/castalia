import { defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { HEART, HEART16 } from './heart-plus.ts';
import { offerHand } from './hand.ts';

/**
 * heart's outline (absolute M/C and relative c commands only) scaled by `k` about its centre (12, 12.3) and
 * moved to `to`, in UI units.
 */
function placeHeart(d: string, k: number, to: readonly [number, number]): string {
  const [cx, cy] = [12, 12.3];
  return d.replace(/([MCc])([^MCcZ]*)/g, (_, cmd: string, args: string) => {
    const nums = args.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
    const out = nums.map((v, i) => {
      if (cmd === 'c') return +(v * k).toFixed(3);
      return +(i % 2 === 0 ? to[0] + (v - cx) * k : to[1] + (v - cy) * k).toFixed(3);
    });
    return `${cmd}${out.join(' ')}`;
  });
}

/**
 * Hand-heart: hand's offering hand (palm up, `offerHand`) holding up heart's outline at about half size, centred
 * over the palm. 16 uses heart's hinted outline, a little larger so its lobes keep their air. No solid.
 */
export default defineIcon({
  id: 'hand-heart',
  tier: 'standard',
  tags: ['care', 'charity', 'donate', 'love', 'volunteer', 'kindness'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const heart = small ? placeHeart(HEART16, 0.5, [12.5, 6.25]) : placeHeart(HEART, 0.5, [13.25, 7.5]);
    return {
      hand: part(offerHand(ctx)),
      heart: part([path(transformPath(heart, { scale: s(1) }))]),
    };
  },
});
