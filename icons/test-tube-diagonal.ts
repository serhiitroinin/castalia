import { defineIcon, part } from '@castalia/dsl';
import { tubeElements, type Tube } from './test-tube.ts';

/**
 * test-tube's tube, a little longer (a diagonal object is drawn larger to match the set's weight), turned 45° so the
 * mouth points to the top right. Authored 1.75 lower along its axis than test-tube's, so once turned about the
 * canvas centre the tube, lip and all, centres on the canvas.
 */
const DIAGONAL: Tube = { top: 5, bottom: 22.75, w: 7.5, liquid: 14.25 };
const ABOUT = [12, 12] as const;

/** Test tube, diagonal: test-tube's tube turned 45°, mouth top right. No solid. */
export default defineIcon({
  id: 'test-tube-diagonal',
  tier: 'standard',
  tags: ['vial', 'experiment', 'lab', 'chemistry', 'sample', 'science'],
  category: 'science',
  parts: (ctx) => ({ tube: part(tubeElements(ctx, DIAGONAL, 45, ABOUT), { origin: ctx.p(12, 12) }) }),
});
