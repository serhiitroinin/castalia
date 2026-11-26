import { defineIcon, dot, line, type Ctx, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { ringMedia } from './circle-play.ts';

/** triangle-alert's exclamation: stem 4.5, dot centre 3.05 below the stem's end. */
const STEM = 4.5;
const DOT_GAP = 3.05;

/** An exclamation mark (a stem and a dot) on x = 12, its centrelines centred on y = 12. */
export function exclamation({ p }: Ctx, stem = STEM, gap = DOT_GAP): Element[] {
  const top = 12 - (stem + gap) / 2;
  return [line(p(12, top), p(12, top + stem)), dot(p(12, top + stem + gap))];
}

/**
 * circle-play's ring holding triangle-alert's exclamation, centred as on octagon-alert. Solid: filled disc,
 * the mark cut out.
 */
export default defineIcon({
  id: 'circle-alert',
  tier: 'lean',
  tags: ['error', 'warning', 'exclamation', 'attention', 'caution', 'important'],
  category: 'status',
  solid: true,
  parts: (ctx) => ringMedia(ctx, exclamation(ctx)),
  motion: { recipes: [drawOn(['ring', 'mark'])] },
});
