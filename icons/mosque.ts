import { arc, defineIcon, line, part, path, polygon, transformPath } from '@castalia/dsl';

/**
 * Mosque: a prayer hall under an onion dome, a slim minaret with a pointed cap on its left sharing the hall's
 * wall, a round-arched door, and a finial on the dome topped from 24 by a small upturned crescent. One outline,
 * no solid.
 */
export default defineIcon({
  id: 'mosque',
  tier: 'standard',
  tags: ['masjid', 'islam', 'muslim', 'worship', 'religion', 'minaret'],
  category: 'maps',
  parts: (ctx) => {
    const { s, stroke } = ctx;
    // At 16 the hall's weight pulls the optical centre down a pixel: lift the whole drawing one unit there.
    const dy = stroke / s(1) > 2 ? -1 : 0;
    const p = (x: number, y: number) => ctx.p(x, y + dy);
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    const y = (v: number): number => v + dy;
    return {
      hall: part(
        [
          polygon([
            [...p(2.75, 21.25), s(1.5)],
            [...p(2.75, 8.25), s(1.2)],
            [...p(5, 4.25), s(1.2)],
            [...p(7.25, 8.25), s(1.2)],
            [...p(7.25, 13), 0],
            [...p(21.25, 13), s(1.2)],
            [...p(21.25, 21.25), s(1.5)],
          ]),
          path(T(`M12 ${y(21.25)}V${y(18.75)}A2.25 2.25 0 0 1 16.5 ${y(18.75)}V${y(21.25)}`)),
        ],
        { origin: p(12, 21.25) },
      ),
      dome: part(
        [
          path(T(`M9.5 ${y(13)}C8.5 ${y(10)} 11.5 ${y(8.5)} 14.25 ${y(5.75)}C17 ${y(8.5)} 20 ${y(10)} 19 ${y(13)}`)),
          line(p(14.25, 5.75), p(14.25, 4.5)),
          arc(p(14.25, 2.75), s(1.75), 20, 160, { min: 24 }),
        ],
        { origin: p(14.25, 13) },
      ),
    };
  },
});
