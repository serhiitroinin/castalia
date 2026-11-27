import { defineIcon, line, part, path, roundedRect, transformPath, type Ctx } from '@castalia/dsl';
import { dropD } from './droplet.ts';

/**
 * Hand-sanitizer: a pump bottle, a soft body on the floor, a narrow neck and a pump whose nozzle reaches out to
 * the right, with droplet's drop falling from it (from 20; 16 has no room beside the body, so the bottle centres). A small
 * plus on the body from 24. No solid.
 */
export default defineIcon({
  id: 'hand-sanitizer',
  tier: 'standard',
  tags: ['sanitizer', 'hygiene', 'disinfectant', 'pump', 'bottle', 'clean'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const P = (d: string, o: { min?: 16 | 20 | 24 } = {}) => path(transformPath(d, { scale: s(1) }), o);
    const [l, r] = small ? [4.5, 16.5] : [3.5, 14.5];
    const cx = (l + r) / 2;
    const neck = small ? 2.625 : 2.25;
    const [top, neckTop, pumpY] = small ? [11.25, 6.75, 2.25] : [11, 7.25, 3.25];
    return {
      bottle: part([
        roundedRect(...p(l, top), s(r - l), s(21.25 - top), s(2)),
        P(`M${cx - neck} ${top}V${neckTop}H${cx + neck}V${top}`),
        line(p(cx - 1.75, 16.25), p(cx + 1.75, 16.25), { min: 24 }),
        line(p(cx, 14.5), p(cx, 18), { min: 24 }),
      ]),
      pump: part([P(`M${cx} ${neckTop}V${pumpY}H${cx + 6.5}`)]),
      drop: part([P(dropD([cx + 7.25, 10.75], 1.75, 6.75), { min: 20 })]),
    };
  },
});
