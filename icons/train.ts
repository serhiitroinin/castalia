import { defineIcon, line, part, path, polygon, roundedRect, transformPath } from '@castalia/dsl';
import { SIDE } from './car.ts';
import { strokeK } from './home.ts';

/**
 * The train side (UI units, centrelines), facing right: a long low carriage (x `l`–`r`, roof `t`, floor `f`), the nose
 * raking down from `brow` on the roof to the front at `nose`; a row of square windows (`pane`) a clear stroke below
 * the roof and from the tail; small wheels at `wheels` (radius `R`) hung under the floor, standing on the rail at
 * `rail`; from 24 a sleeper under each wheel.
 */
export const TRAIN = {
  l: SIDE.l,
  r: SIDE.r,
  t: 4,
  f: 14.25,
  brow: 15.5,
  nose: 12,
  pane: 3,
  wheels: [5.25, 9.75, 14.25, 18.75],
  R: 1.5,
  rail: 19.5,
  sleeper: 1.75,
} as const;

/**
 * Train: a streamlined carriage side on, facing right: a long low body with a raked nose, a row of square windows,
 * four small wheels in two pairs standing on a rail (sleepers from 24). The rail, the small paired wheels and the
 * window row set it apart from van and bus. Solid: the carriage fills, the windows cut out.
 */
export default defineIcon({
  id: 'train',
  tier: 'rich',
  solid: true,
  tags: ['railway', 'rail', 'locomotive', 'transit', 'commute', 'railroad'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const small = k > 2;
    const { l, r, pane, sleeper } = TRAIN;
    // Windows keep a clear stroke (centre gap g) from the roof, the tail and each other. At 16 they shrink to dark
    // squares, the nose steepens to clear the second one, the floor and rail drop and the wheels spread.
    const g = 2 * k + (small ? 0 : 0.25);
    const t = small ? 3.5 : TRAIN.t;
    const [brow, nose] = small ? [18, 10] : [TRAIN.brow, TRAIN.nose];
    // Below 24 a window is all corner (no straight run), so it reads as one dark square.
    const w = small ? 2 : k > 1.6 ? 2.75 : pane;
    const w0 = t + g;
    const windows = [l + g, l + 2 * g + w];
    const f = small ? 14.5 : Math.max(TRAIN.f, w0 + w + g);
    const R = small ? 0.5 : TRAIN.R;
    const wheels = small ? [5.25, 10, 14, 18.75] : TRAIN.wheels;
    // At 16 the wheels hang a little lower so they show below the floor as bumps.
    const cy = small ? f + 2 : f + R;
    // The rail meets the wheels ink to ink; at 16 a clear pixel stays between them so they don't merge.
    const rail = small ? 21.25 : Math.max(TRAIN.rail, cy + R + k);
    const ring = (x: number): string => `M${x - R} ${cy}A${R} ${R} 0 1 0 ${x + R} ${cy}A${R} ${R} 0 1 0 ${x - R} ${cy}Z`;
    const d = (str: string): string => transformPath(str, { scale: s(1) });
    return {
      train: part([
        polygon(
          [
            [...p(l, t), s(3.5)],
            [...p(brow, t), s(4.5)],
            [...p(r, nose), s(2)],
            [...p(r, f), s(1.2)],
            [...p(l, f), s(1.2)],
          ],
          { fill: true },
        ),
        ...windows.map((x) => roundedRect(...p(x, w0), s(w), s(w), s(1.2), { hole: true })),
      ]),
      wheels: part([path(d(wheels.map(ring).join('')))]),
      rail: part([
        line(p(l, rail), p(r, rail)),
        path(d(wheels.map((x) => `M${x} ${rail}V${rail + sleeper}`).join('')), { min: 24 }),
      ]),
    };
  },
});
