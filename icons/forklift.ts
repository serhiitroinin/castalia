import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { SIDE, sideBody, wheelR } from './car.ts';
import { strokeK } from './home.ts';

/**
 * The forklift (UI units, centrelines), facing right: a low counterweight body (top `deck`, front `front`) on car's
 * floor line and wheels (`wheels`), an overhead guard (roof `roof`, posts at `guard`), and the mast at `mast` with
 * the forks running out along `forks` to the right edge.
 */
export const FORKLIFT = { deck: 11, front: 14.25, wheels: [6, 12], roof: 3.5, guard: [4.25, 11.25], mast: 17.25, forks: 19 } as const;

/**
 * Forklift: side on, facing right: a low body on car's wheels, an open overhead guard, and in front a tall mast with
 * the forks out along the floor. The upright mast and L-shaped forks set it apart from crane's raked boom. No solid.
 */
export default defineIcon({
  id: 'forklift',
  tier: 'rich',
  tags: ['warehouse', 'pallet', 'lift truck', 'logistics', 'industrial', 'loader'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { l, r, b } = SIDE;
    const { deck, roof, guard, forks } = FORKLIFT;
    const R = wheelR(ctx);
    // At 16 the wheels sit tangent, so they join by construction instead of blurring into each other.
    const wheels = k > 2 ? [FORKLIFT.wheels[0], FORKLIFT.wheels[0] + 2 * R] : [FORKLIFT.wheels[0], FORKLIFT.wheels[1]];
    const front = wheels[1]! + R;
    const mast = k > 1.6 ? 18 : FORKLIFT.mast;
    const foot = b + R;
    const { body, wheels: w } = sideBody(
      ctx,
      [
        [l, b, 1.2],
        [l, deck, 2],
        [front, deck, 1.5],
        [front, b, 1.2],
      ],
      wheels,
    );
    return {
      body: part([...body, ...w]),
      guard: part([
        polyline([p(guard[0], deck), [...p(guard[0], roof), s(1.5)], [...p(guard[1], roof), s(1.5)], p(guard[1], deck)]),
      ]),
      mast: part([
        line(p(front, (deck + b) / 2), p(mast, (deck + b) / 2)),
        polyline([p(mast, 2.75), [...p(mast, Math.min(forks, foot)), s(1.2)], p(r, Math.min(forks, foot))]),
      ]),
    };
  },
});
