import { defineIcon, dot, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The gamepad (UI units, centrelines): a wide body across the live width, flat on top (5.25), its walls
 * flaring out to the two grips, whose rounded feet stand on 19.75 either side of a raised bay in the
 * middle of the floor (14.75). The top corners take the container reach 4.5, the grip feet 3.5, the bay's
 * joints 2. Inside, a d-pad (a plus) sits on the left and two buttons on the right, on a diagonal
 * (one up, one down) as on a real pad. At 16 the d-pad's arms shorten and the buttons line up level so
 * every gap stays a stroke wide.
 */
export const GAMEPAD = {
  top: { l: 4, r: 20, y: 5.5 },
  grip: { out: [2.75, 21.25], in: [8.25, 15.75], y: 19 },
  bay: { l: 10, r: 14, y: 15.5 },
} as const;

type Pt = readonly [number, number];
function geom(ctx: Ctx): { pad: { c: Pt; arm: number }; buttons: readonly Pt[] } {
  return is16(ctx)
    ? { pad: { c: [9.25, 10.75], arm: 1.5 }, buttons: [[14.75, 12.5], [17.25, 9.5]] }
    : { pad: { c: [8, 10.5], arm: 2 }, buttons: [[15.25, 11.75], [18, 9]] };
}

/** The body outline (`fill` in solid). */
function body({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { top, grip, bay } = GAMEPAD;
  return polygon(
    [
      [...p(top.l, top.y), s(4.5)],
      [...p(top.r, top.y), s(4.5)],
      [...p(grip.out[1], grip.y), s(3.5)],
      [...p(grip.in[1], grip.y), s(2)],
      [...p(bay.r, bay.y), s(2)],
      [...p(bay.l, bay.y), s(2)],
      [...p(grip.in[0], grip.y), s(2)],
      [...p(grip.out[0], grip.y), s(3.5)],
    ],
    options,
  );
}

/**
 * Gamepad: a game controller with a d-pad on the left and two buttons on the right. Solid: the body fills,
 * the d-pad and buttons cut out. Motion: the buttons pop on hover, as if pressed.
 */
export default defineIcon({
  id: 'gamepad',
  tier: 'rich',
  tags: ['controller', 'game', 'gaming', 'console', 'play', 'd-pad'],
  category: 'devices',
  solid: true,
  parts: (ctx) => {
    const { p, solid } = ctx;
    const o = solid ? { knock: true as const } : {};
    const { pad, buttons } = geom(ctx);
    const [cx, cy] = pad.c;
    return {
      body: part([body(ctx, { fill: true })]),
      dpad: part([line(p(cx - pad.arm, cy), p(cx + pad.arm, cy), o), line(p(cx, cy - pad.arm), p(cx, cy + pad.arm), o)], {
        origin: p(cx, cy),
      }),
      buttons: part(buttons.map(([x, y]) => dot(p(x, y), undefined, o))),
    };
  },
  motion: { recipes: [pop(['buttons'], 'hover', 'press')] },
});
