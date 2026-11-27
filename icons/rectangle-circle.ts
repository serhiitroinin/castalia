import { circle, defineIcon, part } from '@castalia/dsl';
import { landscapeFrame } from './rectangle.ts';

/** Circle ink radius: 4.25 at 20 and up, 3.75 at 16 so it keeps a stroke clear of the frame. */
const inkR = (k: number): number => (k > 2 ? 3.75 : 4.25);

/** rectangle's landscape frame holding a centred circle (a round button or key). No solid. */
export default defineIcon({
  id: 'rectangle-circle',
  tier: 'standard',
  tags: ['shape', 'button', 'key', 'record', 'geometry', 'circle'],
  category: 'shapes',
  parts: (ctx) => {
    const { p, s, hw, stroke } = ctx;
    return {
      box: landscapeFrame(ctx),
      circle: part([circle(p(12, 12), s(inkR(stroke / s(1))) - hw)]),
    };
  },
});
