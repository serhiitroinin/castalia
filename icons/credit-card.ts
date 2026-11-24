import { container, defineIcon, line, part, roundedRect } from '@castalia/dsl';

/**
 * Payment card: a landscape body 16.5 × 12 (about 1.4:1, so it reads as a card, not a wallet or
 * folder), a magnetic stripe high on the card and one number group. The stripe sits the minimum ink
 * gap (1.5) under the top edge, 3.25 down: close enough to the right side's top stretch that the
 * chamfer cannot take the 4.5 leg, so it takes the 3 leg (two pixels at 16px) and the card keeps a
 * long flat top instead of reading as a SIM or a folder; at 16px top edge and stripe read as one
 * heavy header band. The number group is a 4.5-long dash (three pixels at 16px) set as low as the
 * 1.5 ink gap to the bottom edge allows, so it renders on one pixel row instead of smearing.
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
            roundedRect(s(5.25), s(9.125), s(13.5), s(1.75), r.detail, { hole: true }),
            roundedRect(s(6), s(14.625), s(6), s(1.75), r.detail, { hole: true }),
          ]),
        }
      : {
          card: container(roundedRect(s(3.75), s(6.75), s(16.5), s(12), r.outer)),
          stripe: line(p(3.75, 10), p(20.25, 10), {
            gap: { at: p(20.25, 10), mode: 'meet', priority: 1 },
          }),
          number: line(p(6.75, 15.5), p(11.25, 15.5)),
        },
});
