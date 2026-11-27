import { defineIcon, line, part, path, polygon, transformPath } from '@castalia/dsl';

/**
 * The beetle (UI units, centrelines), front-on from above:
 * - Body: a pillow 11 wide and 12 tall (x 6.5–17.5, y 9–21), every corner at reach 5, so it reads as an
 *   egg-round shell; the split between its wing cases runs down the middle, top edge to bottom.
 * - Head: a half-round of radius 3 sitting on the body's top edge (y 6–9).
 * - Antennae: two short curves from the head's shoulders out to (7.5, 3) and (16.5, 3).
 * - Legs: three a side, each from the shell's edge out to x 3 (21): the front pair raised, the middle pair
 *   level (from 20px: at 16 they would merge with the others at the shell), the back pair lowered.
 */
const BODY = { l: 6.5, r: 17.5, t: 9, b: 21 } as const;
const HEAD_D = 'M9 9A3 3 0 0 1 15 9Z';
const ANTENNAE_D = 'M10.1 6.8C9.8 5 8.9 3.6 7.5 3M13.9 6.8C14.2 5 15.1 3.6 16.5 3';
const LEGS_D = 'M7.2 12.5L3 10.5M7.2 18.5L3 20.5M16.8 12.5L21 10.5M16.8 18.5L21 20.5';
const MID_LEGS_D = 'M6.75 15.5H2.75M17.25 15.5H21.25';

/**
 * Bug: a beetle with a split shell, a round head, antennae and six legs (four at 16). Solid: shell and head
 * filled, cut apart at the neck, the split cut out; legs and antennae stay lines.
 */
export default defineIcon({
  id: 'bug',
  tier: 'rich',
  tags: ['beetle', 'insect', 'debug', 'defect', 'issue', 'error'],
  category: 'dev',
  solid: true,
  parts: (ctx) => {
    const { p, s, r, solid } = ctx;
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    const { l, r: right, t, b } = BODY;
    return {
      antennae: part([path(T(ANTENNAE_D))], { origin: p(12, 7) }),
      head: part([path(T(HEAD_D), { fill: true }), ...(solid ? [line(p(9, t), p(15, t), { knock: true })] : [])]),
      body: part([
        polygon([[...p(l, t), r.outer], [...p(right, t), r.outer], [...p(right, b), r.outer], [...p(l, b), r.outer]], { fill: true }),
        line(p(12, t), p(12, b), { knock: true }),
      ]),
      legs: part([path(T(LEGS_D)), path(T(MID_LEGS_D), { min: 20 })]),
    };
  },
});
