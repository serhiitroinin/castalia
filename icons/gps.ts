import { circle, defineIcon, part, polygon, type Ctx } from '@castalia/dsl';
import { hwUi } from './cube.ts';

/**
 * The navigation arrowhead inside the ring (UI units): tip, wing tips and the notch between them on the axis x 12,
 * per stroke `k`. Smaller at 16 so the tip and wings keep a stroke of air to the ring.
 */
const ARROW = (k: number) =>
  k > 2 ? { tip: 7.25, wing: 16.5, notch: 13.5, half: 3.75 } : { tip: 6.25, wing: 17, notch: 14.25, half: 4.75 };

/**
 * GPS: circle-plus's ring holding a navigation arrowhead pointing straight up (heading north), wing tips and tip
 * softened (reach 1.2), the notch at reach 1.5. Not compass (a diamond needle on the diagonal) and not locate (a
 * crosshair): an arrow says "you, heading this way". Solid: filled disc, arrowhead cut out.
 */
export default defineIcon({
  id: 'gps',
  tier: 'standard',
  tags: ['navigation', 'satnav', 'heading', 'location', 'direction', 'positioning'],
  category: 'maps',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const { tip, wing, notch, half } = ARROW(stroke / s(1));
    return {
      ring: part([circle(p(12, 12), s(10 - hwUi(ctx)), { fill: true })]),
      arrow: part(
        [
          polygon(
            [
              [...p(12, tip), s(1.2)],
              [...p(12 + half, wing), s(1.2)],
              [...p(12, notch), s(1.5)],
              [...p(12 - half, wing), s(1.2)],
            ],
            { knock: true },
          ),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
