import { arc, defineIcon, part, type Ctx, type Element } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** Each wave bows out by this share of its half-height, so every wave has the same curvature-to-size ratio. */
const BOW = 0.7;

/**
 * The contactless mark (UI units, centrelines): waves rolling out to the right, each a circular arc taller
 * than the one before. They are not concentric (the wifi mark is): every wave bows out by seven tenths of
 * its half-height, so their centres step right and the waves keep an even spacing at the crest while
 * crowding a little at the tips, as the printed mark does. Four waves 4 apart from 20 (half-heights
 * 2.5 to 9.25); at 16 three waves 5 apart (3 to 9) so the gaps stay a stroke wide. The group is centred on
 * the canvas by its full width, from the smallest wave's tips to the largest crest.
 */
function waves(ctx: Ctx): { x: number; h: number }[] {
  const [n, step, h0, dh] = is16(ctx) ? [3, 5, 3, 3] : [4, 4, 2.5, 2.25];
  const span = (n - 1) * step + BOW * h0;
  const x0 = 12 - span / 2 + BOW * h0;
  return Array.from({ length: n }, (_, i) => ({ x: x0 + i * step, h: h0 + i * dh }));
}

/** One wave: crest at (x, 12), tips at (x − BOW·h, 12 ± h). */
function wave({ p, s }: Ctx, x: number, h: number): Element {
  const sag = BOW * h;
  const R = (h * h + sag * sag) / (2 * sag);
  const a = (Math.asin(h / R) * 180) / Math.PI;
  return arc(p(x - R, 12), s(R), -a, a);
}

const NAMES = ['one', 'two', 'three', 'four'] as const;

/** NFC: the contactless mark, waves growing to the right. No solid. */
export default defineIcon({
  id: 'nfc',
  tier: 'standard',
  tags: ['contactless', 'tap to pay', 'payment', 'wireless', 'near field', 'rfid'],
  category: 'devices',
  parts: (ctx) => {
    const ws = waves(ctx);
    return Object.fromEntries(ws.map(({ x, h }, i) => [`wave-${NAMES[i]}`, part([wave(ctx, x, h)], { origin: ctx.p(x, 12) })]));
  },
});
