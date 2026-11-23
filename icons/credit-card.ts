import { container, defineIcon, line, roundedRect } from '@castalia/dsl';

/** Payment card: landscape body, magnetic stripe, one number group. */
export default defineIcon({
  id: 'credit-card',
  tier: 'lean',
  tags: ['payment', 'card', 'billing', 'checkout', 'wallet'],
  category: 'commerce',
  parts: ({ p, s, r }) => ({
    card: container(roundedRect(s(3.75), s(5.25), s(16.5), s(13.5), r.outer)),
    stripe: line(p(3.75, 9.75), p(20.25, 9.75), {
      gap: { at: p(20.25, 9.75), mode: 'meet', priority: 1 },
    }),
    number: line(p(6.75, 14.25), p(9.75, 14.25)),
  }),
});
