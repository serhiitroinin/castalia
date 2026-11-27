import { circle, defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** The sweet (UI units), drawn level about (12, 12) and turned −45° so it runs bottom left to top right. */
export const CANDY = { r: 4.5, angle: -45 } as const;

/** One twisted end: a fan pinched at the sweet's side, its far edge bowing out. */
const END = 'M7.75 12L3.75 7.75C3 10.25 3 13.75 3.75 16.25Z';
const END_R = 'M16.25 12L20.25 16.25C21 13.75 21 10.25 20.25 7.75Z';

/** The sweet's elements: the round middle and the two twisted wrapper ends. Shared by candy-off. */
export function candyElements(ctx: Ctx): Element[] {
  const T = (d: string): string => transformPath(d, { rotate: CANDY.angle, scale: ctx.s(1) });
  return [circle(ctx.p(12, 12), ctx.s(CANDY.r)), path(T(END)), path(T(END_R))];
}

/** Candy: a wrapped sweet at 45°, a round middle with a twisted fan of wrapper at each end. No solid. */
export default defineIcon({
  id: 'candy',
  tier: 'standard',
  tags: ['sweet', 'sugar', 'bonbon', 'treat', 'halloween', 'confectionery'],
  category: 'food',
  parts: (ctx) => ({ candy: part(candyElements(ctx), { origin: ctx.p(12, 12) }) }),
});
