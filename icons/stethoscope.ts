import { circle, defineIcon, dot, line, part, path, transformPath } from '@castalia/dsl';

/**
 * Stethoscope: the binaural U (arms x 4.5 and 13 from y 3, round bottom about (8.75, 8.5)), the tube dropping from
 * its bottom and swinging round under it (centre (13.75, 15.5), radius 5) up to the chest piece, a ring (radius
 * 2.25) at (18.75, 10.25) with its diaphragm dot from 24px; from 24px the ear tips turn out. No solid.
 */
export default defineIcon({
  id: 'stethoscope',
  tier: 'rich',
  tags: ['doctor', 'medical', 'health', 'checkup', 'diagnosis', 'physician'],
  category: 'health',
  parts: (ctx) => {
    const { p, s } = ctx;
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      binaural: part([
        path(T('M4.5 3V8.5A4.25 4.25 0 0 0 13 8.5V3')),
        line(p(4.5, 3), p(3, 3), { min: 24 }),
        line(p(13, 3), p(14.5, 3), { min: 24 }),
      ]),
      tube: part([path(T('M8.75 12.75V15.5A5 5 0 0 0 18.75 15.5V12.5'))]),
      chest: part([circle(p(18.75, 10.25), s(2.25)), dot(p(18.75, 10.25), undefined, { min: 24 })], {
        origin: p(18.75, 10.25),
      }),
    };
  },
});
