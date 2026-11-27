import { defineIcon, line, part, roundedRect, type Ctx, type ElementOptions } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The phone (UI units, centrelines): an upright squircle x 6.5–17.5 (ink 12.5 wide), y 2.75–21.25 (ink 20
 * tall), so it stands near 2:3, narrower than device-tablet (17 wide) and wider than the slim body in
 * vibrate. Reach 4.5. The home indicator is a short bar on the centre line, two strokes above the floor at
 * every size (an ink gap of one stroke), so it reads as a bar where the tablet has a dot.
 */
export const SMARTPHONE = { l: 6.5, r: 17.5, t: 2.75, b: 21.25, reach: 4.5, bar: 1.75 } as const;

/** The home indicator's centre line at this size. */
export const phoneHomeY = (ctx: Ctx): number => SMARTPHONE.b - 2 * strokeK(ctx);

/** The body outline (`fill` in a solid). */
export function phoneBody(ctx: Ctx, options: ElementOptions = {}) {
  const { p, s } = ctx;
  const { l, r, t, b, reach } = SMARTPHONE;
  return roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), options);
}

/** The home indicator bar (`knock` in a solid). */
export function phoneHome(ctx: Ctx, options: ElementOptions = {}) {
  const { p } = ctx;
  const y = phoneHomeY(ctx);
  return line(p(12 - SMARTPHONE.bar, y), p(12 + SMARTPHONE.bar, y), options);
}

/** smartphone exactly, as parts: body (filled in a solid) and home indicator (cut out in a solid). */
export function smartphoneParts(ctx: Ctx) {
  return {
    body: part([phoneBody(ctx, { fill: true })]),
    home: part([phoneHome(ctx, { knock: true })]),
  };
}

/**
 * Smartphone: an upright squircle with a home indicator bar at its foot. The anchor for phone-based device
 * icons. Solid: the body fills and the bar cuts out.
 */
export default defineIcon({
  id: 'smartphone',
  tier: 'standard',
  tags: ['phone', 'mobile', 'cell phone', 'device', 'handset', 'iphone', 'android'],
  category: 'devices',
  solid: true,
  parts: (ctx) => smartphoneParts(ctx),
});
