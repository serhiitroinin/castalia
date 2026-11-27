import { circle, defineIcon, dot, line, part, polygon, type Ctx } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The joystick (UI units, centrelines): an arcade stick, a ball knob (r 3.25, top on the live area's top)
 * on a straight shaft, standing in a low, soft base on the live area's floor. The base's lid is narrower
 * than its floor (6–18 over 3.5–20.5) so it reads as a heavy plinth, every corner reach 2. From 24 a fire
 * button dot sits on the base's face, right of the shaft.
 */
export const JOYSTICK = { ball: { c: [12, 6], r: 3.25 }, base: { lid: [6, 18], floor: [3.5, 20.5], t: 14.5, b: 21.25 } } as const;

/** Joystick: a ball-topped stick in a low base, with a button on the base. No solid. */
export default defineIcon({
  id: 'joystick',
  tier: 'rich',
  tags: ['arcade', 'game', 'gaming', 'controller', 'stick', 'retro'],
  category: 'devices',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const { ball, base } = JOYSTICK;
    const t = is16(ctx) ? base.t - 0.25 : base.t;
    const [bx, by] = ball.c;
    return {
      stick: part([circle(p(bx, by), s(ball.r)), line(p(bx, by + ball.r), p(bx, t))], { origin: p(12, t) }),
      base: part([
        polygon([
          [...p(base.lid[0], t), s(2)],
          [...p(base.lid[1], t), s(2)],
          [...p(base.floor[1], base.b), s(2)],
          [...p(base.floor[0], base.b), s(2)],
        ]),
      ]),
      button: part([dot(p(16.25, (t + base.b) / 2), undefined, { min: 24 })]),
    };
  },
});
