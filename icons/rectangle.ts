import { defineIcon, part, roundedRect, type Ctx } from '@castalia/dsl';

/**
 * The landscape frame (UI units, centrelines): ink on the 20×16 landscape keyline, x 2.75–21.25, y 4.75–19.25,
 * with square's container reach 5 at every corner. rectangle-circle reuses it.
 */
export const LANDSCAPE = { x: 2.75, y: 4.75, w: 18.5, h: 14.5 } as const;

/** The landscape squircle frame. Fills for the solid; outline otherwise. */
export const landscapeFrame = ({ p, s, r }: Ctx) =>
  part([roundedRect(...p(LANDSCAPE.x, LANDSCAPE.y), s(LANDSCAPE.w), s(LANDSCAPE.h), r.outer, { fill: true })]);

/** Rectangle: square's box stretched onto the landscape keyline, same reach 5. Solid: filled. */
export default defineIcon({
  id: 'rectangle',
  tier: 'standard',
  tags: ['shape', 'frame', 'box', 'horizontal', 'landscape', 'geometry'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => ({ box: landscapeFrame(ctx) }),
});
