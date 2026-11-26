import { defineIcon, dot, line, polyline, type Ctx, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { smallQuestion } from './circle-help.ts';
import { ringMedia } from './circle-play.ts';
import type { QuestionSize } from './help.ts';

/**
 * The info mark: a dot over a stem with a short flag at its top left and a foot along its base, a book "i"
 * (a bare stem in a box reads as a near-copy of the common drawing). Centred on (12, 12) and as tall overall as
 * help's question mark of the same size (2·bowl + hook + stem + gap), with the question mark's dot-to-stem gap.
 * The flag is half the foot. Shared by info and info-square.
 */
export function infoMark({ p }: Ctx, q: QuestionSize, foot = 3): Element[] {
  const height = 2 * q.bowl + q.hook + q.stem + q.gap;
  const top = 12 + (q.drop ?? 0) - height / 2;
  const [stemTop, base] = [top + q.gap, top + height];
  return [
    dot(p(12, top)),
    polyline([p(12 - foot / 2, stemTop), p(12, stemTop), p(12, base)]),
    line(p(12 - foot, base), p(12 + foot, base)),
  ];
}

/** circle-help's ring with an "i" in place of the question mark. Solid: filled disc, the mark cut out. */
export default defineIcon({
  id: 'info',
  tier: 'lean',
  tags: ['information', 'about', 'details', 'notice', 'hint', 'tip'],
  category: 'status',
  solid: true,
  parts: (ctx) => ringMedia(ctx, infoMark(ctx, smallQuestion(ctx))),
  motion: { recipes: [drawOn(['ring', 'mark'])] },
});
