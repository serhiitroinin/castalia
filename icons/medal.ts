import { arc, circle, defineIcon, part, polyline, type Ctx, type Vec } from '@castalia/dsl';
import { strokeK } from './coin.ts';

/** The medal: a disc low in the frame (ink reaches the floor), hung from a neck ribbon above it. */
const C: Vec = [12, 16];
const R = 5;
/** Ribbon (UI units): top edge on y 2.75 from x 5 to 19, two bands folded into a V whose point stops above the disc. */
const TOP = 2.75;
const OUTER_X = 5;
const BAND = 5;
/** Each outer edge heads from its top corner toward this point (left side; the right mirrors). */
const AIM: Vec = [8.5, 12.5];

/** Where the ray a → b reaches distance `d` from the disc centre (the near crossing). */
function reach(a: Vec, b: Vec, d: number): Vec {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Vec = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const f: Vec = [a[0] - C[0], a[1] - C[1]];
  const B = f[0] * u[0] + f[1] * u[1];
  const K = f[0] ** 2 + f[1] ** 2 - d * d;
  const t = -B - Math.sqrt(B * B - K);
  return [a[0] + t * u[0], a[1] + t * u[1]];
}

/** The ribbon as one stroke: down the left band's outer edge... drawn from its lower end up, across, into the V and out. */
function ribbon(ctx: Ctx) {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const gap = R + 2 * k;
  const end = reach([OUTER_X, TOP], AIM, gap);
  const vy = k > 2 ? 6.5 : 7.25;
  const j = (x: number, y: number): [number, number, number] => [...p(x, y), s(1.2)];
  return polyline([
    p(...end),
    j(OUTER_X, TOP),
    j(OUTER_X + BAND, TOP),
    j(12, vy),
    j(24 - OUTER_X - BAND, TOP),
    j(24 - OUTER_X, TOP),
    p(24 - end[0], end[1]),
  ]);
}

/**
 * Medal: a round medal hung low on a neck ribbon, two bands folded into a V above it. The bands stop a stroke clear
 * of the disc so it stays whole; the V's point lifts at 16 to keep that air. Highlight inside the disc, upper left,
 * from 24. Reads apart from award (a rosette: disc on top, tails hanging below). No solid.
 */
export default defineIcon({
  id: 'medal',
  tier: 'rich',
  tags: ['medal', 'winner', 'prize', 'achievement', 'olympics', 'gold'],
  category: 'sports',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      ribbon: part([ribbon(ctx)]),
      medal: part([circle(p(...C), s(R)), arc(p(...C), s(R - 2), 200, 250, { min: 24 })], { origin: p(...C) }),
    };
  },
});
