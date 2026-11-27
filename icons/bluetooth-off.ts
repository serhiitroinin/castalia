import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { rune } from './bluetooth.ts';
import { clearOf } from './camera.ts';

/**
 * How the slash cuts the rune (UI units). The rune's rising diagonal lies almost on the slash, so the slash
 * takes its place. Where the slash crosses the stem and the falling diagonal (within `mid` of the centre) the
 * rune is cut back with the badge gap, so the break reads; elsewhere only by `edge`, so the bottom chevron
 * keeps its leg up to the slash instead of vanishing (its point sits a unit off the slash). The rune sits
 * `shift` right of centre: the slash then meets the bottom chevron's leg rather than its point.
 */
const OFF = { mid: 2.5, edge: 1, shift: 0.5 } as const;

/**
 * Bluetooth off: the rune crossed by the `off` slash (full diagonal, the same line as `badge('off')`), cut
 * back round it with `clearOf` as on bell-off; scraps shorter than a stroke are dropped. What stays: the
 * top chevron with the upper stem, the left tail, and the bottom chevron meeting the slash.
 * A wireless mark: glyph, no solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'bluetooth-off',
  tier: 'standard',
  glyph: true,
  tags: ['bluetooth', 'disabled', 'disconnected', 'wireless', 'slash', 'unpaired'],
  category: 'devices',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const { mid, edge, shift } = OFF;
    const centre = line(p(12 - mid, 12 - mid), p(12 + mid, 12 + mid));
    const base = [rune(ctx, { x: 12 + shift, y: 12, f: 1 })];
    const cut = clearOf(ctx, clearOf(ctx, base, [slash], ctx.s(edge)), [centre], grid.badge.gap);
    const kept = cut.flatMap((el): Element[] => {
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= stroke);
      return sps.length ? [path(G.subpathsToD(sps))] : [];
    });
    return {
      rune: part(kept, { origin: p(12, 12) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
