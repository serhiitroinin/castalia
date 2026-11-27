import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { HOOK, hookArms } from './webhook.ts';

/**
 * Webhook-off: webhook's knot crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * headset-off: the arms are cut back around it with the badge gap, or a stroke where that is wider (`clearOf`), and pieces shorter than two strokes
 * are dropped. No solid.
 */
export default defineIcon({
  id: 'webhook-off',
  tier: 'standard',
  tags: ['webhook', 'disabled', 'inactive', 'callback', 'integration', 'slash'],
  category: 'dev',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const gap = Math.max(grid.badge.gap, stroke);
    const arms = clearOf(ctx, hookArms(ctx), [slash], gap).flatMap((el): Element[] => {
      if (el.kind !== 'path') return [el];
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
      return sps.length ? [path(G.subpathsToD(sps), el.options)] : [];
    });
    return { knot: part(arms, { origin: p(...HOOK.c) }), off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
