import { defineIcon, part, polygon } from '@castalia/dsl';

/**
 * The ⌘ (UI units): a small square in the middle (10–14) and a larger squircle loop on each corner (4–10,
 * corner reach 2: the house squircle at loop size, instead of the usual round loops). At 16 the centre opens to
 * 9.5–14.5 so its hole keeps a full stroke of air.
 */
const CMD = { lo: 10, hi: 14, out: 4, reach: 2 } as const;
const CENTRE_16 = { lo: 9.5, hi: 14.5 } as const;

/**
 * Command key (⌘, the looped square): one closed stroke. Each side of the centre square runs on past its
 * corners and turns three soft corners into a square loop, so the knot is built from the set's squircles
 * rather than circles. A key symbol: glyph, no solid.
 */
export default defineIcon({
  id: 'command',
  tier: 'standard',
  glyph: true,
  tags: ['cmd', 'keyboard', 'shortcut', 'mac', 'modifier', 'hotkey'],
  category: 'navigation',
  parts: ({ p, s, stroke }) => {
    const { out, reach } = CMD;
    const { lo, hi } = stroke / s(1) > 2 ? CENTRE_16 : CMD;
    const far = 24 - out;
    const R = s(reach);
    const v = (x: number, y: number): [number, number, number] => [...p(x, y), R];
    return {
      key: part(
        [
          polygon([
            v(lo, out), v(out, out), v(out, lo),
            v(far, lo), v(far, out), v(hi, out),
            v(hi, far), v(far, far), v(far, hi),
            v(out, hi), v(out, far), v(lo, far),
          ]),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
