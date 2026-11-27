import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { SIDE, sideBody } from './car.ts';
import { strokeK } from './home.ts';

/**
 * The van side (UI units, centrelines), facing right: a high flat roof `t` from the tail to `brow`, a steep short
 * windscreen down to (`screen`, `sill`), a stub bonnet dropping to the nose at `nose`. The cab window sits over the
 * sill from the door seam `seam` to the windscreen; the seam runs down to the floor, the sliding door's track runs
 * back from it along `track`, and the rear door line stands at `rear`.
 */
export const VAN = { t: 5.5, brow: 15.5, screen: 18.5, sill: 10.5, nose: 12, seam: 12.5, track: [8.5, 13.5], rear: 6.5 } as const;

/**
 * Van: a box van side on, facing right, on car's floor line and wheels (`sideBody`): high flat roof, a steep short
 * windscreen over a stub bonnet, a cab window ahead of the sliding door's seam and track, a blind cargo side with the
 * rear door line. Lower than bus and without its window strip; a stub nose, not car's bonnet. No solid.
 */
export default defineIcon({
  id: 'van',
  tier: 'standard',
  tags: ['minivan', 'panel van', 'vehicle', 'delivery', 'camper', 'transport'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, r, b } = SIDE;
    const { t, brow, screen, sill, nose, seam, track, rear } = VAN;
    const { body, wheels } = sideBody(ctx, [
      [l, b, 1.2],
      [l, t, 3.5],
      [brow, t, 2],
      [screen, sill, 1.2],
      [r, nose, 2],
      [r, b, 1.2],
    ]);
    return {
      van: part([
        ...body,
        // At 16 only the cab window's sill: a seam to the floor there splits the side like truck's cab and box.
        strokeK(ctx) > 2 ? line(p(screen, sill), p(seam, sill)) : polyline([p(screen, sill), p(seam, sill), p(seam, b)]),
        // The track between the sill and the floor from 24; the rear window over the tail from 20.
        line(p(track[0], track[1]), p(seam, track[1]), { min: 24 }),
        polyline([p(rear, t), [...p(rear, sill), s(1.2)], p(l, sill)], { min: 20 }),
        ...wheels,
      ]),
    };
  },
});
