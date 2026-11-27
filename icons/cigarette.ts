import { defineIcon, line, part, path, polygon, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** The cigarette (UI units, centrelines): a long bar, filter on the left, burning end on the right. */
export const STICK = { l: 2.75, r: 21.25, t: 14.5, b: 19.5, filter: 8, ember: 18.25 } as const;

/** One smoke wisp rising from `y0` to `y1` about x `cx` (UI units), a soft S swaying half a unit each way. */
function wispD(cx: number, y0: number, y1: number): string {
  const q = (y0 - y1) / 3;
  const [l, r] = [cx - 0.5, cx + 0.5];
  return `M${l} ${y0}C${l} ${y0 - q / 2} ${r} ${y0 - q / 2} ${r} ${y0 - q}S${l} ${y0 - 1.5 * q} ${l} ${y0 - 2 * q}S${r} ${y1 + q / 2} ${r} ${y1}`;
}

/** The two wisps of smoke over the burning end, the right one taller (UI units, scaled by `s`). */
export function smokeWisps(ctx: Ctx): Element[] {
  const { s, stroke } = ctx;
  const low = stroke / s(1) > 2 ? 10 : 11;
  const T = (d: string): string => transformPath(d, { scale: s(1) });
  return [path(T(wispD(14.25, low, 4.5))), path(T(wispD(18.75, low, 3)))];
}

/** The cigarette's parts: the stick (bar, filter band, and from 24px the burning end) and two wisps of smoke. */
export function cigaretteParts(ctx: Ctx) {
  const { p, s } = ctx;
  const { l, r, t, b, filter, ember } = STICK;
  return {
    stick: part([
      polygon([[...p(l, t), s(1.5)], [...p(r, t), s(1.5)], [...p(r, b), s(1.5)], [...p(l, b), s(1.5)]]),
      line(p(filter, t), p(filter, b)),
      line(p(ember, t), p(ember, b), { min: 24 }),
    ]),
    smoke: part(smokeWisps(ctx), { origin: p(16.5, 7.5) }),
  };
}

/**
 * Cigarette: a long bar low in the frame with a filter band on the left and, from 24px, the burning end marked
 * off on the right; two wisps of smoke rise over the burning end, the right one taller. No solid.
 */
export default defineIcon({
  id: 'cigarette',
  tier: 'standard',
  tags: ['smoking', 'tobacco', 'smoke', 'nicotine', 'smoking area'],
  category: 'health',
  parts: (ctx) => cigaretteParts(ctx),
});
