import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { n } from './cloud.ts';

/** Helix centre and radii (UI units): the outer rim and the inner fold share one centre. */
export const EAR = { c: [12.75, 9] as const, rim: 5.75, fold: 2.75, fold16: 1.5 } as const;

const polar = (r: number, deg: number): string => {
  const a = (deg * Math.PI) / 180;
  return `${n(EAR.c[0] + r * Math.cos(a))} ${n(EAR.c[1] + r * Math.sin(a))}`;
};

/**
 * The ear's elements: the rim (helix) rising from the cheek side, over the top and down the back, tapering into
 * the lobe which curls forward; the inner fold a smaller arc about the same centre dropping into the bowl. At 16px
 * the fold tightens so it keeps the gap to the rim.
 */
export function earElements(ctx: Ctx): Element[] {
  const { s, stroke } = ctx;
  const fold = stroke / s(1) > 2 ? EAR.fold16 : EAR.fold;
  const T = (d: string): string => transformPath(d, { scale: s(1) });
  const rim =
    `M${polar(EAR.rim, 175)}A${EAR.rim} ${EAR.rim} 0 1 1 ${polar(EAR.rim, 25)}` +
    'C16.75 13.75 14.75 15 14.25 17.5C13.75 20 12.75 21.25 10.75 21.25C9.25 21.25 8 20.25 7.5 19';
  const [fx, fy] = polar(fold, 30).split(' ').map(Number) as [number, number];
  const inner = `M${polar(fold, 180)}A${fold} ${fold} 0 1 1 ${n(fx)} ${n(fy)}C${n(fx - 1)} ${n(fy + 1.25)} ${n(EAR.c[0] - 0.5)} ${n(fy + 1.5)} ${n(EAR.c[0] - 0.5)} ${n(fy + 3)}`;
  return [path(T(rim)), path(T(inner))];
}

/**
 * Ear: a right ear in profile, the rim arching over and down into a lobe that curls forward, with the inner fold
 * an arc about the same centre dropping into the bowl. No solid.
 */
export default defineIcon({
  id: 'ear',
  tier: 'standard',
  tags: ['hearing', 'listen', 'audio', 'sound', 'body', 'accessibility'],
  category: 'health',
  parts: (ctx) => ({ ear: part(earElements(ctx)) }),
});
