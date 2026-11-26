import { arc, defineIcon, part, roundedRect } from '@castalia/dsl';

/**
 * Stop: circle-stop's soft square on its own, 15 on centre (ink 16.5, the play triangle's height less a
 * touch, since a square carries more ink than a triangle). Reach 5, the container reach: circle-stop's
 * corner-to-side ratio (2 on 7) scaled up and rounded to the ladder. From 24px the house highlight, a short
 * arc concentric with the upper-left corner, marks it as a soft button. Solid: filled, highlight cut out.
 */
export default defineIcon({
  id: 'stop',
  tier: 'standard',
  tags: ['end', 'halt', 'media', 'player', 'finish', 'audio'],
  category: 'media',
  solid: true,
  parts: ({ p, s }) => ({
    square: part([roundedRect(...p(4.5, 4.5), s(15), s(15), s(5), { fill: true })], { origin: p(12, 12) }),
    highlight: part([arc(p(10, 10), s(2.5), 190, 260, { knock: true, min: 24 })]),
  }),
});
