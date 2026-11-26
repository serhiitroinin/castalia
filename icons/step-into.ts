import { circle, defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { OVERRUN, WING } from './arrow-up.ts';

/** The statement ring the debugger steps around: r 2.25, sitting on the live area's floor. */
export const STOP = { r: 2.25, y: 19 } as const;
/** Squircle reach at the arrow's bend (corner-down-left's 4.5). */
const REACH = 4.5;

/**
 * A bent debugger arrow and its statement ring. Step into: the arrow runs in along the top from the left,
 * bends down and points into the ring below (head on the vertical leg). Step out: the arrow leaves the
 * ring upward, bends and heads off to the right (head on the horizontal leg). The bend is what keeps it
 * from reading as download/upload: the arrow changes course at the ring, it doesn't drop onto a tray.
 */
export function stepArrow({ p, s }: Ctx, into: boolean) {
  if (into) {
    const [x, top, tip] = [14, 3.25, 14.5];
    return {
      arrow: part([
        polyline([p(4, top), [...p(x, top), s(REACH)], p(x, tip - OVERRUN)]),
        polyline([p(x - WING, tip - WING), p(x, tip), p(x + WING, tip - WING)]),
      ]),
      stop: part([circle(p(x, STOP.y), s(STOP.r))]),
    };
  }
  const [x, top, tail, tip] = [8, 6.75, 14.25, 18.5];
  return {
    arrow: part([
      polyline([p(x, tail), [...p(x, top), s(REACH)], p(tip - OVERRUN, top)]),
      polyline([p(tip - WING, top - WING), p(tip, top), p(tip - WING, top + WING)]),
    ]),
    stop: part([circle(p(x, STOP.y), s(STOP.r))]),
  };
}

/** Debugger step into: an arrow coming in along the top, bending down into a statement ring. No solid. */
export default defineIcon({
  id: 'step-into',
  tier: 'standard',
  glyph: true,
  tags: ['debug', 'debugger', 'step', 'into', 'enter', 'code'],
  category: 'arrows',
  parts: (ctx) => stepArrow(ctx, true),
});
