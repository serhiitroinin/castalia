import { defineIcon, elementGeometry, geometry as G, line, part, path, transformPath, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { CAPSULE } from './pill.ts';

/** The capsule here: pill.ts's outline (8.5 across, round ends), a touch shorter, turned 30° instead of 45°. */
const ANGLE = -30;
const LEN = 18.5;

/**
 * Pill-off: pill.ts's capsule, whole (outline, seam across its middle, highlight from 24), with the `off` slash on
 * the family's full diagonal. Turned 30° rather than pill's 45°, so the slash meets it at 75° instead of running
 * down its seam: the seam stays and the slash reads as striking the pill out, not as the cut between two halves
 * (cutting the capsule round the slash, as bell-off, left two hooks that read as a broken link). The capsule is a
 * body, so as on mic-off the slash passes behind it and is cut back the badge gap clear of its ink, leaving a tail
 * in each corner. No solid. Motion: the slash draws on, as bell-off.
 */
export default defineIcon({
  id: 'pill-off',
  tier: 'standard',
  tags: ['no medication', 'medicine', 'drug free', 'capsule', 'disabled', 'slash'],
  category: 'health',
  parts: (ctx) => {
    const { grid, stroke, s, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const h = CAPSULE.w / 2;
    const run = LEN / 2 - h;
    const turn = (d: string) => transformPath(d, { rotate: ANGLE, scale: s(1) });
    const pill: Element[] = [
      // pill.ts's capsuleD at this length (its signature is fixed to pill's 20)
      path(turn(`M${12 - run} ${12 - h}H${12 + run}A${h} ${h} 0 0 1 ${12 + run} ${12 + h}H${12 - run}A${h} ${h} 0 0 1 ${12 - run} ${12 - h}Z`)),
      path(turn(`M12 ${12 - h + 0.25}V${12 + h - 0.25}`)),
      path(turn(`M${12 + 3} ${12 - h + 3.25}H${12 + 5}`), { min: 24 }),
    ];
    // The capsule's axis (between its end centres); the slash is hidden within half-width + stroke + gap of it.
    const rad = (ANGLE * Math.PI) / 180;
    const c0 = p(12 - run * Math.cos(rad), 12 - run * Math.sin(rad));
    const c1 = p(12 + run * Math.cos(rad), 12 + run * Math.sin(rad));
    const reach = s(h) + stroke + grid.badge.gap;
    const near = (q: Vec): boolean => {
      const d: Vec = [c1[0] - c0[0], c1[1] - c0[1]];
      const k = Math.min(1, Math.max(0, ((q[0] - c0[0]) * d[0] + (q[1] - c0[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)));
      return G.dist(q, [c0[0] + k * d[0], c0[1] + k * d[1]]) < reach;
    };
    // Where the slash first goes behind the capsule; the far tail is its mirror (the drawing is point-symmetric).
    const [full] = elementGeometry(line([a, a], [b, b]), grid);
    const [hide] = G.insideIntervals(full!, near);
    const e = a + (hide ? hide[0] : 0) * Math.SQRT1_2;
    const V = grid.viewBox;
    const tails = e - a >= stroke * Math.SQRT1_2 ? [line([a, a], [e, e]), line([V - e, V - e], [b, b])] : [];
    return {
      pill: part(pill, { origin: p(12, 12) }),
      off: part(tails),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
