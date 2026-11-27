import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { PUSHPIN, pushpinElements } from './pin.ts';

/**
 * Pin-off: pin.ts's pushpin crossed by the `off` slash (full diagonal, as bell-off). Outline: the pin is cut back the
 * badge gap clear of the slash (camera's `clearOf`), pieces shorter than two strokes dropped. Solid: the head fills,
 * the slash drawn over it with a heavy (2×) knock, as globe-off. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'pin-off',
  tier: 'standard',
  tags: ['unpin', 'pushpin', 'thumbtack', 'detach', 'disabled', 'slash'],
  category: 'maps',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const origin = p(PUSHPIN.x, PUSHPIN.tip);
    if (solid) {
      return {
        pin: part(pushpinElements(ctx, { fill: true }), { origin }),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    const pin = clearOf(ctx, pushpinElements(ctx), [slash]).flatMap((el): Element[] => {
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
      return sps.length ? [path(G.subpathsToD(sps))] : [];
    });
    return { pin: part(pin, { origin }), off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
