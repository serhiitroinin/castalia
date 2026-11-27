import { defineIcon, dot, part, type Ctx } from '@castalia/dsl';
import { TABLET, tabletBody } from './device-tablet.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * device-tablet's body (same squircle, same reach) with the modern front camera in place of the home dot: a dot
 * on the centre line two strokes below the top edge, mirroring device-tablet's home dot about the middle.
 * Solid: the body fills and the camera cuts out.
 */
export const tabletCameraY = (ctx: Ctx): number => TABLET.t + 2 * strokeK(ctx);

export default defineIcon({
  id: 'tablet',
  tier: 'standard',
  tags: ['ipad', 'slate', 'touchscreen', 'screen', 'portable', 'device', 'handheld'],
  category: 'devices',
  solid: true,
  parts: (ctx) => ({
    body: part([tabletBody(ctx, { fill: true })]),
    camera: part([dot(ctx.p(12, tabletCameraY(ctx)), undefined, { knock: true })]),
  }),
});
