import { defineIcon, part, path, transformPath, type Ctx, type Vec } from '@castalia/dsl';
import { ellipseD } from './cube.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

const ui = { p: (x: number, y: number): Vec => [x, y] };

/**
 * Footprints: two shoe prints walking up, left behind right. Each print is an oval sole over a smaller round heel,
 * toed out a little; the right print a step lower. The sole-heel gap and the gap between the prints stay at least
 * two strokes, so at 16 the ovals slim and the stride shortens. No solid.
 */
export default defineIcon({
  id: 'footprints',
  tier: 'standard',
  tags: ['steps', 'walk', 'trail', 'path', 'track', 'hiking'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const gap = Math.max(3, 2 * k);
    const sole = { rx: k > 2 ? 2.5 : 3, ry: k > 2 ? 3.75 : 4 };
    const heel = { rx: 2.25, ry: 2.25 };
    const top = 2.75;
    const drop = k > 2 ? 1.75 : 2;
    const print = (x: number, dy: number, turn: number) => {
      const sy = top + dy + sole.ry;
      const hy = sy + sole.ry + gap + heel.ry;
      const about: Vec = [x, (sy + hy) / 2];
      const d = ellipseD(ui, x, sy, sole.rx, sole.ry) + ellipseD(ui, x + turn * 0.25, hy, heel.rx, heel.ry);
      return path(transformPath(d, { rotate: turn * 8, about, scale: s(1) }));
    };
    const cx = k > 2 ? 7 : 7.5;
    return {
      left: part([print(cx, 0, -1)], { origin: p(cx, 12) }),
      right: part([print(24 - cx, drop, 1)], { origin: p(24 - cx, 12) }),
    };
  },
});
