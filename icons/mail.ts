import { container, defineIcon, polyline, roundedRect } from '@castalia/dsl';

/** Envelope: landscape body with a V flap that meets both sides. */
export default defineIcon({
  id: 'mail',
  tier: 'lean',
  tags: ['email', 'envelope', 'message', 'inbox', 'send'],
  category: 'communication',
  parts: ({ p, s, r }) => ({
    envelope: container(roundedRect(s(3.75), s(5.25), s(16.5), s(13.5), r.outer)),
    flap: polyline([p(3.75, 8.25), [...p(12, 13.5), r.detail], p(20.25, 8.25)], {
      gap: { at: p(20.25, 8.25), mode: 'meet', priority: 1 },
    }),
  }),
});
