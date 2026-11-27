import { defineIcon, part, polyline } from '@castalia/dsl';
import { figure16, head, limb, type Pt } from './skateboarding.ts';

/** The machine (UI units): belt on y 20, the upright rising from its front end to the handlebar. */
const DECK = { y: 20, x0: 2.75, x1: 18, top: 9, post: 20.25, bar: 16 } as const;

/**
 * Treadmill: a runner on a treadmill, side view, facing right. The machine is one stroke: the belt along the floor,
 * the upright rising and leaning from its front end, and the handlebar reaching back toward the runner. The runner is
 * a narrower person-running (the sports figures' head and limb stroke), the front foot on the belt. No solid.
 */
export default defineIcon({
  id: 'treadmill',
  tier: 'standard',
  tags: ['treadmill', 'running', 'cardio', 'gym', 'fitness', 'machine'],
  category: 'sports',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = figure16(ctx);
    const neck: Pt = [9.25, 8.5];
    const hip: Pt = [7.75, 13];
    return {
      runner: part([
        head(ctx, small ? [11.625, 4.375] : [11.25, 4.75]),
        limb(ctx, [[13.25, 11.25], [11.5, 11.75, true], neck, [6.5, 9.25, true], [4.5, 10.75]]),
        limb(ctx, [neck, hip]),
        limb(ctx, [[10.75, 17.5], [10.25, 15, true], hip, [5.75, 15.5, true], [3, 16]]),
      ]),
      machine: part([
        polyline([
          p(DECK.x0, DECK.y),
          [...p(DECK.x1, DECK.y), s(1.5)],
          [...p(DECK.post, DECK.top), s(1.5)],
          p(DECK.bar, DECK.top),
        ]),
      ]),
    };
  },
});
