import { defineIcon, elementGeometry, geometry as G, line, part, roundedRect, type Ctx, type Vec } from '@castalia/dsl';
import { is16 } from './monitor.ts';
import { insideOf, trim } from './image.ts';

/**
 * The pair (UI units, centrelines). Behind: monitor's desktop screen (reach 4.5, a centred neck, a foot on the
 * floor, lifted a quarter at 16 as monitor does) narrowed to x 2.75–18.75 and 3.25–14.75, so its neck at 10.75
 * stays clear of the phone. In front: a phone x 15.75–21.25, y 11.75–21.25 (reach 2), standing on the same
 * floor and reaching past the screen's right wall, low enough that the screen's top-right corner and the top of
 * its right wall stay whole. The monitor shows only where it clears the phone by a stroke of ink, as bookmarks
 * and copy trim their back sheets: the phone hides the screen's lower-right corner and the right end of the foot.
 * No speaker or home dot on the phone: with one it reads as a desktop tower.
 */
export const DEVICES = {
  monitor: { l: 2.75, r: 18.75, t: 3.25, b: 14.75, reach: 4.5, foot: { half: 3.5, y: 21 } },
  phone: { l: 15.75, r: 21.25, t: 11.75, b: 21.25, reach: 2 },
} as const;

/** The phone outline (`fill` in a solid). */
export function devicesPhone({ p, s }: Ctx, options: { fill?: boolean } = {}) {
  const { l, r, t, b, reach } = DEVICES.phone;
  return roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), options);
}

/** Devices: a desktop monitor with a phone standing in front of its right side. No solid. */
export default defineIcon({
  id: 'devices',
  tier: 'standard',
  tags: ['multi-device', 'responsive', 'cross-platform', 'desktop', 'phone', 'mobile'],
  category: 'devices',
  parts: (ctx) => {
    const { p, s, stroke, grid } = ctx;
    const m = DEVICES.monitor;
    const lift = is16(ctx) ? 0.25 : 0;
    const footY = m.foot.y - lift;
    const cx = (m.l + m.r) / 2;
    const phone = devicesPhone(ctx);
    const sp = elementGeometry(phone, grid)[0]!;
    const inPhone = insideOf(sp);
    const clear = 2 * stroke;
    const hidden = (q: Vec): boolean => inPhone(q) || G.nearestOnSubpath(sp, q).distance < clear;
    const back = [
      roundedRect(...p(m.l, m.t), s(m.r - m.l), s(m.b - lift - m.t), s(m.reach)),
      line(p(cx, m.b - lift), p(cx, footY)),
      line(p(cx - m.foot.half, footY), p(cx + m.foot.half, footY)),
    ];
    return {
      monitor: part(back.flatMap((el) => trim(ctx, el, hidden))),
      phone: part([phone]),
    };
  },
});
