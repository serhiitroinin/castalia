import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { bellParts } from './bell.ts';
import { clearOf } from './camera.ts';

/**
 * Bell-off: the bell crossed by the `off` slash (full diagonal, the line of `badge('off')`). The slash
 * runs over the bell, which is cut back around it with the badge gap (`clearOf`, as camera-off): one cut
 * through the dome's upper left, one through the rim right of the clapper. Both pieces stay long (dome
 * and right wall; left wall and the left half of the rim), so no stubs; knob, highlight and clapper stay
 * whole. Solid: the bell fills, the slash is drawn over it with a heavy (2×) knock, as on camera-off.
 */
export default defineIcon({
  id: 'bell-off',
  tier: 'standard',
  tags: ['mute', 'silent', 'notifications off', 'disabled', 'alarm', 'slash'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const bell = bellParts(ctx);
    if (solid) return { ...bell, off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]) };
    const cut = (els: readonly Element[]) => clearOf(ctx, els, [slash]);
    return {
      body: part(cut(bell.body.elements as Element[]), { origin: bell.body.origin ?? p(12, 2.25) }),
      clapper: part(cut(bell.clapper.elements as Element[]), { origin: bell.clapper.origin ?? p(12, 15.75) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
