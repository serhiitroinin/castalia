import { defineIcon, part, path, type Ctx } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

/** The fork (UI units): tip, where the two branches leave the stem, and where they land. */
export const FORK = { tip: 3.5, split: 11, foot: 20.5, spread: 6.5, bend: 4 } as const;

/**
 * Two soft S-curves leaving one point on the stem, both starting straight down (so the fork has no
 * notch) and landing upright `spread` either side of centre. Shared by any fork drawn in this family.
 */
export function branches({ p }: Pick<Ctx, 'p'>, split: number, foot: number, spread: number, bend: number) {
  const pt = (x: number, y: number) => p(x, y).join(' ');
  const s = (dx: number) =>
    `M${pt(12, split)} C${pt(12, split + bend)} ${pt(12 + dx, foot - bend)} ${pt(12 + dx, foot)}`;
  return path(`${s(-spread)} ${s(spread)}`);
}

/**
 * Two branches joining into one stem that ends in arrow-up's head: combine, join. Symmetric, so it
 * reads as two things becoming one rather than a branch leaving a line. No solid.
 */
export default defineIcon({
  id: 'merge',
  tier: 'standard',
  glyph: true,
  tags: ['combine', 'join', 'converge', 'unite', 'branches', 'arrows'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, [12, FORK.split], [12, FORK.tip])),
    branches: part([branches(ctx, FORK.split, FORK.foot, FORK.spread, FORK.bend)]),
  }),
});
