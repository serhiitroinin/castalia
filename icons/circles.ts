import { circle, defineIcon, part, type Ctx, type Element } from '@castalia/dsl';

/**
 * Circles: three equal rings in a triangle, two above and one below, each pair at least a stroke of ink apart
 * at every size (no overlap: blend already owns two overlapping discs). The rings are as large as the live area
 * allows at that gap, so the counters stay open at 16 (r 3.75 at 24, 3.6 at 20, 3 at 16), and every ring's extremes
 * are placed on the size's crisp half-pixel grid by hand: small rings that share rows and columns warp into eggs
 * when the compiler has to snap them. The group is centred
 * between its box centre and its centre of mass.
 */
export function circlesElements({ p, s, hw, display }: Ctx): Element[] {
  const st = (2 * hw) / s(1);
  // Half a device pixel in UI units (0.5 at 24, 0.6 at 20, 0.75 at 16); Display is not snapped, any grid will do.
  const u = display ? 0.25 : (24 / (36 / st)) / 2;
  // Rings whose extremes land on the grid: radius any multiple of a quarter pixel, the left extreme on the grid
  // 12 ± u/2 + k·u, centres then whole half-pixels apart. Largest ring whose group stays within 20.3 of ink.
  let r = Math.floor((20 - 3 * st) / 4 / (u / 2)) * (u / 2);
  const span = (rr: number) => Math.ceil((rr + st) / u - 1e-6) * u;
  while (2 * span(r) + 2 * r + st > 20.3) r -= u / 2;
  const half = span(r);
  const onGrid = (x: number) => 12 + u / 2 + Math.round((x - 12 - u / 2) / u) * u;
  const cx = [onGrid(12 - r) + r, onGrid(12 - r) + r - u].reduce((a, b) => (Math.abs(b - 12) < Math.abs(a - 12) - 1e-9 ? b : a));
  const rise = Math.round((half * Math.sqrt(3)) / u) * u;
  // Optically centred: the mean of the box centre (rise / 2 down) and the centroid (rise / 3) on 12.
  const top = onGrid(12 - (5 * rise) / 12 - r) + r;
  const bot = top + rise;
  return [circle(p(cx - half, top), s(r)), circle(p(cx + half, top), s(r)), circle(p(cx, bot), s(r))];
}

/** Circles: three rings in a cluster. No solid. */
export default defineIcon({
  id: 'circles',
  tier: 'standard',
  tags: ['shapes', 'round', 'group', 'cluster', 'dots', 'bubbles'],
  category: 'shapes',
  parts: (ctx) => ({ circles: part(circlesElements(ctx)) }),
});
