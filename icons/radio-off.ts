import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element, type Subpath, type Vec } from '@castalia/dsl';
import { radioParts } from './radio.ts';

/** Clearance where the slash passes under the outline: the badge gap (1.5), so the cut stays open at 16px. */
const UNDER = 1.5;
/** Clearance where the speaker and tuning lines stop short of the slash. */
const OVER = 1;

/**
 * Radio off: the radio crossed by the `off` slash on the full diagonal. As in repeat-off, the set's outline
 * (body and antenna) stays whole and the slash passes under it, cut back around it; inside the body the slash
 * runs on top, so the speaker and tuning lines are cut back around it instead (otherwise the diagonal breaks
 * into crumbs between them). Slash scraps shorter than a stroke are dropped. No solid.
 */
export default defineIcon({
  id: 'radio-off',
  tier: 'rich',
  tags: ['radio', 'off', 'muted', 'no signal', 'disabled', 'broadcast'],
  category: 'media',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const { antenna, body, speaker, tuning } = radioParts(ctx);
    const geo = (els: readonly unknown[]): Subpath[] => els.flatMap((el) => elementGeometry(el as Element, grid));
    const cutBy = (sps: readonly Subpath[], others: readonly Subpath[], gap: number): Subpath[] => {
      const near = (q: Vec): boolean => others.some((sp) => G.nearestOnSubpath(sp, q).distance < gap + stroke);
      return sps.flatMap((sp) => {
        const iv = G.insideIntervals(sp, near);
        return iv.length ? G.removeIntervals(sp, iv) : [sp];
      });
    };
    const diagonal = geo([line([a, a], [b, b])]);
    const outline = geo([...antenna.elements, ...body.elements]);
    const slash = cutBy(diagonal, outline, UNDER).filter((sp) => G.subpathLength(sp) >= stroke);
    const cutInner = (els: readonly unknown[]) => part([path(G.subpathsToD(cutBy(geo(els), diagonal, OVER)))]);
    return {
      antenna,
      body,
      speaker: cutInner(speaker.elements),
      tuning: cutInner(tuning.elements),
      slash: part([path(G.subpathsToD(slash))]),
    };
  },
});
