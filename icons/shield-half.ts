import { defineIcon, part, path, type Ctx, type Vec } from '@castalia/dsl';
import { SHIELD_D, SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/** SHIELD_D flattened to a polyline in UI units (it is absolute M / C / V / Z only). */
function shieldPoints(): Vec[] {
  const nums = (t: string): number[] => (t.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  const out: Vec[] = [];
  let cur: Vec = [0, 0];
  for (const [, cmd, args] of SHIELD_D.matchAll(/([MCVZ])([^MCVZ]*)/g)) {
    const a = nums(args!);
    if (cmd === 'M') cur = [a[0]!, a[1]!];
    else if (cmd === 'V') cur = [cur[0], a[0]!];
    else if (cmd === 'C') {
      const [x1, y1, x2, y2, x, y] = a as [number, number, number, number, number, number];
      const [x0, y0] = cur;
      for (let i = 1; i <= 24; i++) {
        const t = i / 24, u = 1 - t;
        out.push([
          u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
          u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y,
        ]);
      }
      cur = [x, y];
      continue;
    }
    out.push(cur);
  }
  return out;
}

/** Where a vertical at `x` crosses the shield's centreline: its top and bottom y (UI units). */
function span(pts: Vec[], x: number): [number, number] {
  const ys: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [a, b] = [pts[i]!, pts[(i + 1) % pts.length]!];
    if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue;
    ys.push(a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]));
  }
  return [Math.min(...ys), Math.max(...ys)];
}

/** The shield's centreline from its top edge to its point, splitting the shield into halves. */
function centreLine({ p }: Ctx): string {
  const [t, b] = span(shieldPoints(), 12);
  const [X, T] = p(12, t);
  const [, B] = p(12, b);
  return `M${X} ${T}V${B}`;
}

/** shield's outline split down the middle (half protected, partial security). No solid. */
export default defineIcon({
  id: 'shield-half',
  tier: 'standard',
  tags: ['shield', 'security', 'half', 'partial', 'protection', 'privacy'],
  category: 'actions',
  parts: (ctx) => ({
    shield: part([shieldOutline(ctx)], { origin: ctx.p(12, SHIELD_MARK_Y) }),
    half: part([path(centreLine(ctx))]),
  }),
});
