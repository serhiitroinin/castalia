import { defineIcon, part } from '@castalia/dsl';
import { head, limb, type Pt } from './skateboarding.ts';

/**
 * Yoga: tree pose, front view. The shared sports-figure head framed by arms raised in a
 * crown, elbows out and hands curving in over the head (open, so the head keeps a stroke of air), a short trunk, one
 * leg standing straight to the floor and the other bent out to the side with its foot against the standing leg. No
 * solid.
 */
export default defineIcon({
  id: 'yoga',
  tier: 'standard',
  tags: ['yoga', 'pose', 'stretch', 'fitness', 'wellness', 'balance'],
  category: 'sports',
  parts: (ctx) => {
    const neck: Pt = [12, 11];
    const hip: Pt = [12, 15];
    return {
      figure: part([
        head(ctx, [12, 6.5]),
        limb(ctx, [[8.75, 2.75], [5.25, 7.5, true], neck, [18.75, 7.5, true], [15.25, 2.75]]),
        limb(ctx, [neck, [12, 21.25]]),
        limb(ctx, [hip, [17.25, 15.5, true], [12, 19.25]]),
      ]),
    };
  },
});
