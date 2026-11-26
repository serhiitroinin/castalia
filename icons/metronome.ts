import { defineIcon, line, part, polygon, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/** Body: a soft trapezoid, 4 across the top (y 2.75) and 16.5 across the floor (y 21.25). */
const BODY = { top: [10, 14], bottom: [3.75, 20.25], t: 2.75, b: 21.25 } as const;
/** Shelf the pendulum stands on, and its pivot. */
const SHELF = 16.25;
const PIVOT: Vec = [12, SHELF];
/** Pendulum: swung 32° right of upright, crossing the body's right side and ending at y 5. */
const ARM = { deg: 32, tipY: 5 } as const;

/** x of the body's side at height y (left or right). */
const side = (y: number, right: boolean): number => {
  const f = (y - BODY.t) / (BODY.b - BODY.t);
  const [a, b] = right ? [BODY.top[1], BODY.bottom[1]] : [BODY.top[0], BODY.bottom[0]];
  return a + (b - a) * f;
};

/**
 * Metronome: a soft trapezoid case (top reach 2, floor reach 3.5) with a shelf across its lower part and a
 * pendulum standing on the shelf, swung 32° right and out through the case's side. The pendulum simply crosses
 * the side: cutting the side back around it left the case broken, and a steeper swing nears phosphor's drawing.
 * No solid (research/concepts.json). Motion: the pendulum wiggles about its pivot.
 */
export default defineIcon({
  id: 'metronome',
  tier: 'standard',
  tags: ['tempo', 'beat', 'rhythm', 'bpm', 'music', 'practice'],
  category: 'media',
  parts: (ctx) => {
    const { p, s } = ctx;
    const t = (ARM.deg * Math.PI) / 180;
    const tip: Vec = [PIVOT[0] + (PIVOT[1] - ARM.tipY) * Math.tan(t), ARM.tipY];
    const arm = line(p(...PIVOT), p(...tip));
    const body = polygon([
      [...p(BODY.top[0], BODY.t), s(2)],
      [...p(BODY.top[1], BODY.t), s(2)],
      [...p(BODY.bottom[1], BODY.b), s(3.5)],
      [...p(BODY.bottom[0], BODY.b), s(3.5)],
    ]);
    const shelf = line(p(side(SHELF, false), SHELF), p(side(SHELF, true), SHELF));
    return {
      case: part([body, shelf]),
      arm: part([arm], { origin: p(...PIVOT) }),
    };
  },
  motion: { recipes: [wiggle('arm')] },
});
