import { circle, defineIcon, line, part } from '@castalia/dsl';

/** Arm length of the inner mark (UI units from the centre): clears the ring by ≥ a stroke at 16px. */
export const markArm = 4;

/**
 * Ring on the circle keyline (ink 20, so the centreline sits half a stroke inside) with a plus,
 * arms 4. Solid: filled disc, plus cut out.
 */
export default defineIcon({
  id: 'circle-plus',
  tier: 'lean',
  tags: ['add', 'plus', 'create', 'insert', 'new', 'increase'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, hw }) => ({
    ring: part([circle(p(12, 12), s(10) - hw, { fill: true })]),
    mark: part([
      line(p(12 - markArm, 12), p(12 + markArm, 12), { knock: true }),
      line(p(12, 12 - markArm), p(12, 12 + markArm), { knock: true }),
    ]),
  }),
});
