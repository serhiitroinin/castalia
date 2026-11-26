import { defineIcon, dot, line } from '@castalia/dsl';
import { octagonMark } from './octagon.ts';

/** triangle-alert's exclamation: stem 4.5, dot centre 3.05 below the stem's end. */
const STEM = 4.5;
const DOT_GAP = 3.05;

/**
 * The octagon holding triangle-alert's exclamation, its ink centred on the octagon's centre. Solid: filled
 * octagon, the mark cut out.
 */
export default defineIcon({
  id: 'octagon-alert',
  tier: 'lean',
  tags: ['error', 'danger', 'warning', 'critical', 'stop', 'exclamation'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const top = 12 - (STEM + DOT_GAP) / 2;
    return octagonMark(ctx, [line(p(12, top), p(12, top + STEM)), dot(p(12, top + STEM + DOT_GAP))]);
  },
});
