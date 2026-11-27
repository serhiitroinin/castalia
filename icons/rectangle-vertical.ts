import { defineIcon, part, roundedRect } from '@castalia/dsl';

/** The portrait frame (UI units, centrelines): x 5.75–18.25, y 2.75–21.25, ink 14 × 20, a little slimmer than the 16×20 keyline so it reads plainly upright. */
const PORTRAIT = { x: 5.75, y: 2.75, w: 12.5, h: 18.5 } as const;

/** rectangle turned upright: square's reach 5 on the portrait keyline. No solid. */
export default defineIcon({
  id: 'rectangle-vertical',
  tier: 'standard',
  tags: ['shape', 'portrait', 'vertical', 'upright', 'frame', 'geometry'],
  category: 'shapes',
  parts: ({ p, s, r }) => ({
    box: part([roundedRect(...p(PORTRAIT.x, PORTRAIT.y), s(PORTRAIT.w), s(PORTRAIT.h), r.outer)]),
  }),
});
