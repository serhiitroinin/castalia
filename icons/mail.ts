import { defineIcon, part, path, roundedRect, transformPath } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Envelope 19×14 (reach 5) with a soft V flap that bottoms out in a small curve. Nothing on the
 * lower half. Solid: filled envelope, flap cut out.
 */
export default defineIcon({
  id: 'mail',
  tier: 'lean',
  tags: ['email', 'envelope', 'message', 'inbox', 'send'],
  category: 'communication',
  solid: true,
  parts: ({ p, s, r }) => ({
    envelope: roundedRect(...p(2.5, 5), s(19), s(14), r.outer, { fill: true }),
    flap: path(transformPath('M6.5 9.5l4.4 3.1a1.9 1.9 0 0 0 2.2 0l4.4-3.1', { scale: s(1) }), { knock: true }),
  }),
  motion: { recipes: [pop(['envelope', 'flap'], 'state', 'arrive')] },
});
