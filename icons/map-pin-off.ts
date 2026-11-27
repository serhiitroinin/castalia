import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { PIN, pinElements } from './map-pin-check.ts';

/**
 * Map-pin-off: map-pin-check's map pin, centred, without its window (the slash would cut it to a stray arc), crossed by the `off` slash (full diagonal, as bell-off);
 * the outline cut back the badge gap clear of it (camera's `clearOf`), pieces shorter than two strokes dropped.
 * No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'map-pin-off',
  tier: 'standard',
  tags: ['map pin', 'location disabled', 'gps off', 'place', 'hidden', 'slash'],
  category: 'maps',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    // The window would be cut to a stray arc beside the slash, so the crossed pin drops it.
    const [outline] = pinElements(ctx);
    const pin = clearOf(ctx, [outline!], [slash]).flatMap((el): Element[] => {
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
      return sps.length ? [path(G.subpathsToD(sps))] : [];
    });
    return { pin: part(pin, { origin: p(...PIN.c) }), off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
