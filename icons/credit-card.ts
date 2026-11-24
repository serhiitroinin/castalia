import { container, defineIcon, line, part, roundedRect } from '@castalia/dsl';

/**
 * Payment card: a landscape body 16.5 × 12 (about 1.4:1, so it reads as a card, not a wallet or
 * folder), a magnetic stripe a third of the way down and one number group. The body is the full live
 * width; the stripe leaves a clear band under the sharp top-right corner. The number group is a
 * 4.5-long dash (three pixels at 16px) set as low as the 1.5 ink gap to the bottom edge allows, so it
 * renders on one pixel row instead of smearing across two.
 */
export default defineIcon({
  id: 'credit-card',
  tier: 'lean',
  tags: ['payment', 'card', 'billing', 'checkout', 'wallet'],
  category: 'commerce',
  solid: true,
  parts: ({ p, s, r, solid }) =>
    solid
      ? {
          // Solid: one continuous card; the stripe and the number group are cut out.
          card: part([
            container(roundedRect(s(3.75), s(6.75), s(16.5), s(12), r.outer, { fill: true })),
            roundedRect(s(5.25), s(10.375), s(13.5), s(1.75), r.detail, { hole: true }),
            roundedRect(s(6), s(14.625), s(6), s(1.75), r.detail, { hole: true }),
          ]),
        }
      : {
          card: container(roundedRect(s(3.75), s(6.75), s(16.5), s(12), r.outer)),
          stripe: line(p(3.75, 11.25), p(20.25, 11.25), {
            gap: { at: p(20.25, 11.25), mode: 'meet', priority: 1 },
          }),
          number: line(p(6.75, 15.5), p(11.25, 15.5)),
        },
});
