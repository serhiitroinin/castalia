import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { headsetParts } from './headset.ts';

/**
 * Headset-off: the headset crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * bell-off: the slash runs over the band and the right cup, which are cut back around it with the badge
 * gap (`clearOf`); pieces shorter than two strokes are dropped. The boom hangs from the left cup, clear of the slash, so it and
 * the mic stay whole. No solid.
 */
export default defineIcon({
  id: 'headset-off',
  tier: 'standard',
  tags: ['headset', 'support offline', 'unavailable', 'disabled', 'audio off', 'slash'],
  category: 'communication',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const h = headsetParts(ctx);
    const out: Record<string, ReturnType<typeof part>> = {};
    for (const [name, pt] of Object.entries(h)) {
      // Pieces under two strokes long (the band's foot between the left cup and the slash) would be crumbs.
      const els = clearOf(ctx, pt.elements as Element[], [slash]).flatMap((el): Element[] => {
        if (el.kind !== 'path') return [el];
        const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
        return sps.length ? [path(G.subpathsToD(sps), el.options)] : [];
      });
      if (els.length) out[name] = part(els, pt.origin ? { origin: pt.origin } : {});
    }
    return { ...out, off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
