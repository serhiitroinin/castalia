import { container, defineIcon, line, part, roundedRect } from '@castalia/dsl';

/** Payment card: landscape body, magnetic stripe, one number group. */
export default defineIcon({
  id: 'credit-card',
  tier: 'lean',
  tags: ['payment', 'card', 'billing', 'checkout', 'wallet'],
  category: 'commerce',
  solid: true,
  parts: ({ p, s, r, solid }) =>
    solid
      ? {
          // Solid: the stripe is the gap between two filled slabs; the number group is cut out.
          card: part([
            container(roundedRect(s(3.75), s(5.25), s(16.5), s(3.25), [r.outer, r.outer, 0, 0], { fill: true })),
            container(roundedRect(s(3.75), s(11.75), s(16.5), s(7), [0, 0, r.outer, r.outer], { fill: true })),
            roundedRect(s(6), s(14.5), s(4.5), s(1.75), r.detail, { hole: true }),
          ]),
        }
      : {
          card: container(roundedRect(s(3.75), s(5.25), s(16.5), s(13.5), r.outer)),
          stripe: line(p(3.75, 9.75), p(20.25, 9.75), {
            gap: { at: p(20.25, 9.75), mode: 'meet', priority: 1 },
          }),
          number: line(p(6.75, 14.25), p(9.75, 14.25)),
        },
});
