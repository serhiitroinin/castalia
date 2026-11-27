import { defineIcon, line, part, polygon } from '@castalia/dsl';

/**
 * The ice lolly (UI units, centrelines): a bar 11.5 wide with a well-rounded top (reach 5) and tighter bottom
 * corners (reach 2), and a stick down the middle below it.
 */
const BAR = { left: 6.25, right: 17.75, top: 2.75, bottom: 16 } as const;

/**
 * Popsicle: an ice lolly, a rounded bar on a stick, with a highlight stroke down its upper left from 24px. No
 * solid.
 */
export default defineIcon({
  id: 'popsicle',
  tier: 'standard',
  tags: ['ice lolly', 'ice pop', 'frozen', 'dessert', 'summer', 'stick'],
  category: 'food',
  parts: ({ p, s }) => {
    const { left, right, top, bottom } = BAR;
    return {
      bar: part([
        polygon([[...p(left, top), s(5)], [...p(right, top), s(5)], [...p(right, bottom), s(2)], [...p(left, bottom), s(2)]]),
        line(p(9.5, 6.75), p(9.5, 10.5), { min: 24 }),
      ]),
      stick: part([line(p(12, bottom), p(12, 21.25))]),
    };
  },
});
