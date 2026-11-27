import { arc, defineIcon, line, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The satellite in its own frame (UI units; x along the panel axis, y across it), centred on the body: a square body
 * `body` (half side), an arm `arm` long either side out to a solar panel, `panel` along and `span` (half)
 * across, from 24 split by a seam carrying the arm on. The
 * frame is turned 45° so the panels run bottom left to top right. Each size keeps a stroke of air between body and
 * panels: at 20 the arms lengthen, and at 16 the panels become single bars across the arm ends.
 */
export const SAT = {
  c: [12, 12] as Vec,
  ui: { body: 2.25, arm: 3, panel: 4, span: 4 },
  ui20: { body: 2.25, arm: 3.75, panel: 3.75, span: 3.5 },
  ui16: { body: 2.5, arm: 4.75, panel: 0, span: 4.75 },
  waves: [5.75, 8.5],
} as const;

/** Frame → screen: x runs up and to the right, y down and to the right. */
const toScreen = ([x, y]: Vec): Vec => [SAT.c[0] + (x + y) * Math.SQRT1_2, SAT.c[1] + (y - x) * Math.SQRT1_2];

/** A box in the satellite frame (x0..x1 along, ±h across) as a squircle polygon. */
function box({ p, s }: Ctx, x0: number, x1: number, h: number, reach: number): Element {
  const q = (x: number, y: number): [number, number, number] => [...p(...toScreen([x, y])), s(reach)];
  return polygon([q(x0, -h), q(x1, -h), q(x1, h), q(x0, h)]);
}

/**
 * Satellite: a square body with a solar panel on an arm either side, turned 45° (panels bottom left to top right),
 * and signal arcs off the body toward the bottom right (the
 * inner one from 24). At 16 the panels are bars. Motion: the arcs pulse. No solid.
 */
export default defineIcon({
  id: 'satellite',
  tier: 'rich',
  tags: ['orbit', 'space', 'gps', 'signal', 'broadcast', 'communication'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { body, arm, panel, span } = k > 2 ? SAT.ui16 : k > 1.6 ? SAT.ui20 : SAT.ui;
    const pt = (x: number, y: number) => p(...toScreen([x, y]));
    const x0 = body + arm;
    const x1 = x0 + panel;
    const [w1, w2] = SAT.waves;
    const panels: Element[] =
      panel === 0
        ? [line(pt(x0, -span), pt(x0, span)), line(pt(-x0, -span), pt(-x0, span))]
        : [
            box(ctx, x0, x1, span, 1.2),
            box(ctx, -x1, -x0, span, 1.2),
            line(pt(x0, 0), pt(x1, 0), { min: 24 }),
            line(pt(-x0, 0), pt(-x1, 0), { min: 24 }),
          ];
    return {
      body: part([box(ctx, -body, body, body, 1.5), line(pt(body, 0), pt(x0, 0)), line(pt(-body, 0), pt(-x0, 0))]),
      panels: part(panels),
      signal: part([arc(p(...SAT.c), s(w1), 28, 62, { min: 24 }), arc(p(...SAT.c), s(w2), 25, 65)], { origin: p(...SAT.c) }),
    };
  },
  motion: { recipes: [pulse(['signal'])] },
});
