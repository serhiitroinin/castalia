import { defineIcon, part, path, polyline } from '@castalia/dsl';
import { OVERRUN, WING } from './arrow-up.ts';

/**
 * The mail forward arrow: a swoop rising from bottom left into a run along y 10, ending in arrow-right's
 * 4.5 head at x 19.5. The swoop is one soft curve (no corner), so it reads as "send on", not as a bent
 * corner-* arrow. Box 3.5..19.5 × 5.5..19.5: shifted left and down so the head's mass sits on the optical centre. No solid.
 */
export default defineIcon({
  id: 'forward',
  tier: 'standard',
  glyph: true,
  tags: ['mail', 'email', 'message', 'send', 'share', 'pass on'],
  category: 'arrows',
  parts: ({ p }) => {
    const y = 10;
    const tip = 19.5;
    const [x0, y0] = p(3.5, 19.5);
    const [cx1, cy1] = p(3.5, 13.5);
    const [cx2, cy2] = p(6.5, y);
    const [x1, y1] = p(11.5, y);
    const [x2] = p(tip - OVERRUN, y);
    return {
      arrow: part([
        path(`M${x0} ${y0} C${cx1} ${cy1} ${cx2} ${cy2} ${x1} ${y1} H${x2}`),
        polyline([p(tip - WING, y - WING), p(tip, y), p(tip - WING, y + WING)]),
      ]),
    };
  },
});
