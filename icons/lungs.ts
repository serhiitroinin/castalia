import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * Left lobe (UI units, centrelines): a straight inner wall at x 9.75 from y 7.5 down, a base sloping up to the
 * outside, the outer side swelling up to the apex near (7.75, 4.75). The right lobe mirrors it about x 12.
 */
const LOBE =
  'M9.75 7.5V19C9.75 20.5 8.75 21.25 7.5 21.25C5.5 21.25 3.75 20.75 3 19.75C2.5 19 2.75 17.5 2.75 15.5' +
  'C2.75 10.5 4.75 5.25 7.75 4.75C9 4.5 9.75 5.75 9.75 7.5Z';

/** Mirror path data about x 12 (absolute commands M L H V C A Z only). */
const mirror = (d: string): string =>
  d.replace(/([MLC])([^MLCHVZ]+)/g, (_, cmd: string, args: string) => {
    const nums = args.trim().split(/[\s,]+/).map(Number);
    return cmd + nums.map((v, i) => (i % 2 === 0 ? String(24 - v) : String(v))).join(' ');
  });

/** Shift path data (absolute M L H V C only) by `dx` along x. */
const shift = (d: string, dx: number): string =>
  d.replace(/([MLCH])([^MLCHVZ]+)/g, (_, cmd: string, args: string) => {
    const nums = args.trim().split(/[\s,]+/).map(Number);
    return cmd + nums.map((v, i) => (cmd === 'H' || i % 2 === 0 ? String(v + dx) : String(v))).join(' ');
  });

/**
 * Lungs: two lobes with straight inner walls either side of the windpipe, which forks at y 6.75 into bronchi that
 * meet the walls; from 24px each bronchus runs on into its lobe. At 16px the lobes
 * stand a little further out and the windpipe drops the fork. Solid: lobes fill, the inner bronchi cut out.
 */
export default defineIcon({
  id: 'lungs',
  tier: 'standard',
  tags: ['breathing', 'respiratory', 'breath', 'pulmonary', 'organ', 'anatomy'],
  category: 'health',
  solid: true,
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    // 16px: the lobes stand 0.75 further out and the windpipe stops short of the fork, so it keeps clear of them
    const small = stroke / s(1) > 2;
    const dx = small ? 0.75 : 0;
    const T = (d: string, x: number): string => transformPath(shift(d, x), { scale: s(1) });
    const wall = 9.75 - dx;
    return {
      left: part([path(T(LOBE, -dx), { fill: true }), line(p(wall, 9), p(wall - 3, 12), { knock: true, min: 24 })]),
      right: part([
        path(T(mirror(LOBE), dx), { fill: true }),
        line(p(24 - wall, 9), p(27 - wall, 12), { knock: true, min: 24 }),
      ]),
      airway: part(
        small
          ? [line(p(12, 2.75), p(12, 4.75))]
          : [line(p(12, 2.75), p(12, 6.75)), line(p(12, 6.75), p(wall, 9)), line(p(12, 6.75), p(24 - wall, 9))],
      ),
    };
  },
});
