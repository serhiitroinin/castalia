import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { CAPSULE, micParts } from './mic.ts';

/**
 * Mic-off: the mic crossed by the `off` slash (full diagonal, the same line as `badge('off')`). The
 * capsule stays whole: as on repeat-off, the slash passes behind it and is cut back around it with the
 * badge gap (hidden inside, since the capsule is a body). The thin stand is the other way round: the slash
 * runs over the cradle, which is cut back around it (into two long arcs, never stubs), so the slash keeps
 * a full tail to the bottom-right corner at every size. The short tip above the capsule ships from 20px;
 * at 16 it would be a crumb.
 */
export default defineIcon({
  id: 'mic-off',
  tier: 'standard',
  tags: ['mute', 'muted', 'microphone', 'disabled', 'no voice', 'audio'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const full = line([a, a], [b, b]);
    const mic = micParts(ctx);
    // The capsule is a body: the slash is hidden inside it and kept a badge gap clear of its ink.
    const r = s(CAPSULE.w / 2) + stroke + grid.badge.gap * s(1);
    const [c0, c1] = [p(CAPSULE.cx, CAPSULE.top + CAPSULE.w / 2), p(CAPSULE.cx, CAPSULE.bottom - CAPSULE.w / 2)];
    const nearCapsule = (q: Vec): boolean => G.dist(q, [c0[0], Math.min(Math.max(q[1], c0[1]), c1[1])]) < r;
    const pieces = elementGeometry(full, grid).flatMap((sp) => {
      const iv = G.insideIntervals(sp, nearCapsule);
      return iv.length ? G.removeIntervals(sp, iv) : [sp];
    });
    const keep = pieces.filter((sp) => G.subpathLength(sp) >= 2 * stroke);
    const tip = keep.filter((sp) => G.subpathStart(sp)[0] < c0[0]);
    const tail = keep.filter((sp) => G.subpathStart(sp)[0] >= c0[0]);
    const slash = [
      ...tail.map((sp) => path(G.subpathsToD([sp]))),
      ...tip.map((sp) => path(G.subpathsToD([sp]), { min: 20 })),
    ];
    return {
      capsule: mic.capsule,
      stand: part(clearOf(ctx, mic.stand.elements as Element[], tail.map((sp) => path(G.subpathsToD([sp])))), {
        origin: mic.stand.origin ?? p(12, 17.5),
      }),
      slash: part(slash),
    };
  },
  motion: { recipes: [drawOn(['slash'], 'state', 'mute')] },
});
