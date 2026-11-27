import { defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';

/** The rock's centre and rough radius (UI units); it falls toward the lower left. */
const C = [8.75, 15.25] as const;
const R = 5;
/** Unit vector back along the flight path (toward the upper right), and its normal. */
const U = [Math.SQRT1_2, -Math.SQRT1_2] as const;
const N = [Math.SQRT1_2, Math.SQRT1_2] as const;

/**
 * Meteor: a lumpy rock (an irregular, soft-cornered hexagon) falling to the lower left, trailing three straight
 * streaks back up to the right: a long one from its middle and two shorter ones off its flanks, as wide apart as
 * the rock. Unlike a comet or sparkle, the head is a solid body and the tail is plain lines. No solid.
 */
export default defineIcon({
  id: 'meteor',
  tier: 'standard',
  tags: ['meteorite', 'asteroid', 'space', 'falling', 'rock', 'impact'],
  category: 'nature',
  parts: ({ p, s }: Ctx) => {
    const at = (along: number, off: number) =>
      p(C[0] + U[0] * along + N[0] * off, C[1] + U[1] * along + N[1] * off);
    const rock = [
      [0, 5.25],
      [62, 4.75],
      [118, 5.25],
      [180, 4.75],
      [235, 5.25],
      [300, 4.75],
    ].map(([deg, r]) => {
      const a = ((deg! + 15) * Math.PI) / 180;
      return [...p(C[0] + r! * Math.cos(a), C[1] + r! * Math.sin(a)), s(2)] as const;
    });
    // Each streak starts clear of the rock: past its rim along the middle, past its lumpy shoulders on the flanks.
    const streak = (off: number, to: number) => line(at(off === 0 ? R + 2.5 : 4.25, off), at(to, off));
    return {
      rock: part([polygon(rock)]),
      streaks: part([streak(0, 15.25), streak(-5, 10.5), streak(5, 9.5)]),
    };
  },
});
