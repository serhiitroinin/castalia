import { defineIcon, dot, part, roundedRect, type Ctx, type ElementOptions } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The tablet (UI units, centrelines): an upright squircle a touch wider than the portrait keyline, x 4.25–19.75 (ink 17 wide),
 * y 2.75–21.25 (ink 20 tall), so it stands near 4:5, far wider than a phone. Full container reach 5.
 * The home dot sits on the centre line, two strokes above the floor at every size (an ink gap of one stroke).
 */
export const TABLET = { l: 4.25, r: 19.75, t: 2.75, b: 21.25, reach: 5 } as const;

/** The home dot's centre at this size. */
export const tabletHomeY = (ctx: Ctx): number => TABLET.b - 2 * strokeK(ctx);

/** The body outline (`fill` in a solid). */
export function tabletBody(ctx: Ctx, options: ElementOptions = {}) {
  const { p, s } = ctx;
  const { l, r, t, b, reach } = TABLET;
  return roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), options);
}

/** The home dot (`knock` in a solid). */
export function tabletHome(ctx: Ctx, options: ElementOptions = {}) {
  return dot(ctx.p(12, tabletHomeY(ctx)), undefined, options);
}

/** device-tablet exactly, as parts: body and home dot. */
export function tabletParts(ctx: Ctx) {
  return { body: part([tabletBody(ctx)]), home: part([tabletHome(ctx)]) };
}

/** Device-tablet: an upright 3:4 squircle with a home dot at its foot. The anchor for `tablet`. No solid. */
export default defineIcon({
  id: 'device-tablet',
  tier: 'standard',
  tags: ['tablet', 'ipad', 'touchscreen', 'e-reader', 'portable', 'device'],
  category: 'devices',
  parts: (ctx) => tabletParts(ctx),
});
