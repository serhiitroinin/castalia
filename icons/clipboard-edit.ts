import { defineIcon, geometry as G, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { badgedClipboard } from './clipboard-clock.ts';

/** Pencil scale against pencil.ts: image-edit's 0.76 (narrower and its sides close up at 16px). */
const K = 0.76;
/** Where pencil-local 12 12 lands: the stub sits across the board's lower-right corner. */
export const PENCIL_C: Vec = [19.25, 16.6];
/** pencil.ts in its upright frame, shortened to a stub as in image-edit: shoulders 7.4, round end from 12.5, point 2.2, half width 3.16. */
const BODY = { shoulder: 7.4, cap: 12.5, point: 2.2, half: 3.16, band: 7.4 };

/** Pencil-local (pointing left, about 12 12) to UI units: scaled by K, turned -45°, moved to `c`. */
const place = (c: Vec, u: number, v: number): Vec => {
  const [x, y] = [K * (u - 12), K * (v - 12)];
  const r = Math.SQRT1_2;
  return [c[0] + x * r + y * r, c[1] - x * r + y * r];
};

/**
 * pencil.ts's stub (as image-edit draws it) at 0.76, point to the lower left: body with a round end, soft
 * point, and the ferrule band from 20px.
 */
export function badgePencil({ p, s }: Ctx, c: Vec = PENCIL_C): Element[] {
  const f = G.fmt;
  const P = (u: number, v: number): string => p(...place(c, u, v)).map(f).join(' ');
  const { shoulder, cap, half, band } = BODY;
  const R = f(s(K * half));
  const r = f(s(K * 0.8));
  const body =
    `M${P(shoulder, 12 - half)}L${P(cap, 12 - half)}A${R} ${R} 0 0 1 ${P(cap, 12 + half)}` +
    `L${P(shoulder, 12 + half)}L${P(2.69, 12.69)}A${r} ${r} 0 0 1 ${P(2.69, 11.31)}Z`;
  return [path(body), path(`M${P(band, 12 - half)}L${P(band, 12 + half)}`, { min: 20 })];
}

/**
 * Clipboard-edit: the clipboard with a pencil stub laid across its lower-right corner, board cut back
 * around it with the badge gap (clipboard-clock's corner-badge convention). No solid.
 */
export default defineIcon({
  id: 'clipboard-edit',
  tier: 'standard',
  tags: ['edit', 'write', 'pencil', 'draft', 'compose', 'modify'],
  category: 'files',
  parts: (ctx) => badgedClipboard(ctx, badgePencil(ctx), PENCIL_C),
  motion: { recipes: [wiggle('badge')] },
});
