import { defineIcon, polyline, roundedRect } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Envelope 19×14 (reach 5). The flap leaves the side walls just below the corner curves (y 10),
 * not the corners, and sags to a broad squircle vertex (reach 3.5) at y 14.5. Nothing on the lower
 * half. Solid: filled envelope, flap cut out edge to edge.
 */
export default defineIcon({
  id: 'mail',
  tier: 'lean',
  tags: ['email', 'envelope', 'message', 'inbox', 'send'],
  category: 'communication',
  solid: true,
  parts: ({ p, s, r }) => ({
    envelope: roundedRect(...p(2.5, 5), s(19), s(14), r.outer, { fill: true }),
    flap: polyline([p(2.5, 10), [...p(12, 14.5), s(3.5)], p(21.5, 10)], { knock: true }),
  }),
  motion: { recipes: [pop(['envelope', 'flap'], 'state', 'arrive')] },
});
