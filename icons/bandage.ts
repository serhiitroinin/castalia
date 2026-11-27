import { defineIcon, dot, part, path, transformPath, type Ctx } from '@castalia/dsl';

/** The strip (UI units, centrelines), level about (12, 12) before turning 45°: 21 long, 9 across, corners 2. */
export const STRIP = { len: 21, w: 9, r: 2, pad: 4 } as const;

const turned = ({ s }: Ctx, d: string): string => transformPath(d, { rotate: -45, scale: s(1) });

/**
 * Bandage: an adhesive strip at 45° (21 long, 9 across, corners 2) with the pad marked off by two lines across
 * it, 8 apart; from 24px four air holes in the pad. Square-cornered ends tell it from the round-ended pill. No solid.
 */
export default defineIcon({
  id: 'bandage',
  tier: 'standard',
  tags: ['plaster', 'band aid', 'adhesive', 'wound', 'injury', 'first aid'],
  category: 'health',
  parts: (ctx) => {
    const { len, w, r, pad } = STRIP;
    const [x0, x1, y0, y1] = [12 - len / 2, 12 + len / 2, 12 - w / 2, 12 + w / 2];
    const strip =
      `M${x0 + r} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}` +
      `H${x0 + r}A${r} ${r} 0 0 1 ${x0} ${y1 - r}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}Z`;
    // the pad lines stop a quarter short of the outline's centreline so their caps stay inside (as pill's seam)
    const across = (x: number): string => `M${x} ${y0 + 0.25}V${y1 - 0.25}`;
    const holes = [
      [-1.5, -1.5],
      [1.5, -1.5],
      [-1.5, 1.5],
      [1.5, 1.5],
    ].map(([dx, dy]) => {
      const q = Math.SQRT1_2;
      // the hole grid turned with the strip: (dx, dy) rotated -45° about the centre
      return dot(ctx.p(12 + (dx! + dy!) * q, 12 + (dy! - dx!) * q), undefined, { min: 24 });
    });
    return {
      bandage: part(
        [path(turned(ctx, strip)), path(turned(ctx, across(12 - pad))), path(turned(ctx, across(12 + pad))), ...holes],
        { origin: ctx.p(12, 12) },
      ),
    };
  },
});
