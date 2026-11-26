import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { FILE, fileSheet } from './file-check.ts';

/**
 * The scan line (UI units, centreline): one horizontal stroke across the page just below the canvas middle
 * (y 13, under the fold's floor), running 2 past each side edge (x 2–22) so it reads as a beam, not a ruled line.
 */
const LINE = { y: 13, over: 2 } as const;

/**
 * File-scanner: file-check's sheet crossed by a single scan line that runs past both side edges, the outline
 * cut back around it with the badge gap: a light beam sweeping the page (the document-scanner convention).
 * Unlike file-scan (viewfinder corners round a small page). No solid.
 */
export default defineIcon({
  id: 'file-scanner',
  tier: 'standard',
  tags: ['document', 'scanner', 'scan', 'digitize', 'beam', 'capture'],
  category: 'files',
  parts: (ctx: Ctx) => {
    const { p } = ctx;
    const beam = polyline([p(FILE.l - LINE.over, LINE.y), p(FILE.r + LINE.over, LINE.y)]);
    const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
    const page = clearOf(ctx, fileSheet(ctx, { fill: false }), [beam], gap);
    return { page: part(page, { origin: p(12, 12) }), beam: part([beam], { origin: p(12, LINE.y) }) };
  },
});
