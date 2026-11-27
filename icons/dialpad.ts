import { defineIcon, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { strokeK } from './wifi.ts';

/**
 * The keypad per size, UI units: disc centres, column / row pitch and the disc's centreline radius `rc`
 * (ink radius rc + half a stroke). Discs are drawn as rings, so the pixel snap would warp them into ovals
 * unless their extremes already sit on the size's crisp grid (k·step + offset: 0.5 / 0.25 at 24, 0.6 / 0.3
 * at 20, 0.75 / 0.375 at 16). So each size places its own: centres on the grid, rc a whole number of steps,
 * the middle column a quarter pixel right of 12.
 * 24: ink r 1.75 (between grip's 1.5 and the menu dots' 2: keys to press, heavier than a grip field),
 * pitch 5.5, rows 3.75–20.25. 20: ink r 1.5, pitch 5.4. 16: ink r 1.875, pitch 5.25 (a 1px gap).
 */
export function padGeom(ctx: Ctx): { x: number; y: number; pitch: number; rc: number } {
  const k = strokeK(ctx);
  if (k > 2) return { x: 12.375, y: 4.125, pitch: 5.25, rc: 0.75 };
  if (k > 1.6) return { x: 12.3, y: 3.9, pitch: 5.4, rc: 0.6 };
  return { x: 12.25, y: 3.75, pitch: 5.5, rc: 1 };
}

/**
 * One row of discs as a single path (grip's `gripRow` construction, with the radius given directly). The
 * zero-length centre point is always drawn: a ring whose stroke is wider than its diameter can still
 * rasterise with a pinhole.
 */
function padRow({ s }: Ctx, centres: readonly Vec[], rc: number): Element {
  const R = s(rc);
  const f = (n: number) => +n.toFixed(4);
  const d = centres
    .map(([x, y]) => {
      const ring = `M${f(x)} ${f(y - R)}a${f(R)} ${f(R)} 0 1 1 0 ${f(2 * R)}a${f(R)} ${f(R)} 0 1 1 0 ${f(-2 * R)}Z`;
      return `${ring}M${f(x)} ${f(y)}h0`;
    })
    .join('');
  return path(d);
}

/**
 * Dialpad: a 3 × 3 grid of keys with the zero centred under it (grip is a square 3 × 3 field on a wider
 * pitch; the tall grid and the lone bottom key make this the phone pad). One path per row, as grip, to keep
 * the budget. Solid: the keys are already solid discs, so it is the same drawing.
 */
export default defineIcon({
  id: 'dialpad',
  tier: 'standard',
  tags: ['keypad', 'dial', 'phone', 'numbers', 'call', 'numpad'],
  category: 'communication',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const { x, y, pitch, rc } = padGeom(ctx);
    const row = (j: number, cols: readonly number[]): Vec[] => cols.map((i) => p(x + i * pitch, y + j * pitch));
    const rows = [0, 1, 2].map((j) => padRow(ctx, row(j, [-1, 0, 1]), rc));
    return { keys: part([...rows, padRow(ctx, row(3, [0]), rc)], { origin: p(12, 12) }) };
  },
});
