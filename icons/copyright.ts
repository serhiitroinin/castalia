import { arc, defineIcon, type Ctx } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/**
 * The legal marks' letter size (copyright, registered, trademark), UI units: copyleft's C radius, 4.25 at 20 and up,
 * 3.75 at 16, so a letter keeps a stroke clear of circle-play's ring. Letters are `2 · legalR` tall about y 12.
 */
export const legalR = ({ stroke, s }: Ctx): number => (stroke / s(1) > 2 ? 3.75 : 4.25);

/**
 * Copyright: copyleft mirrored back, circle-play's ring holding a C open to the right (a 260° arc, open ±50°
 * about east), half a unit right of centre since the open side carries no ink. Solid: filled disc, the C cut out.
 */
export default defineIcon({
  id: 'copyright',
  tier: 'standard',
  tags: ['rights', 'license', 'legal', 'intellectual property', 'symbol', 'c'],
  category: 'commerce',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const { ring, mark } = ringMedia(ctx, [arc(p(12.25, 12), s(legalR(ctx)), 50, 310)]);
    return { ring, c: mark };
  },
});
