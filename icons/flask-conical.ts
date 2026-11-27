import { defineIcon, line, part, path, polyline, transformPath } from '@castalia/dsl';
import { lipD } from './test-tube.ts';

/**
 * The Erlenmeyer flask (UI units, centrelines): a neck `neck` wide from the lip down to `shoulder`, then straight
 * sides spreading to a wide flat floor. The liquid line crosses the cone where it is wide.
 */
export const CONICAL = { neck: 5, top: 3.25, shoulder: 9, floor: 20.75, base: 17, liquid: 15 } as const;

/** Flask, conical: an Erlenmeyer flask with a lip on its neck and a liquid line across the cone. No solid. */
export default defineIcon({
  id: 'flask-conical',
  tier: 'rich',
  tags: ['erlenmeyer', 'lab', 'chemistry', 'experiment', 'science', 'potion'],
  category: 'science',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { neck, top, shoulder, floor, base, liquid } = CONICAL;
    const n = neck / 2;
    const b = base / 2;
    // Where the liquid line meets the sides.
    const t = (liquid - shoulder) / (floor - shoulder);
    const lx = n + (b - n) * t;
    return {
      flask: part([
        polyline([
          [...p(12 - n, top), 0],
          [...p(12 - n, shoulder), s(1.5)],
          [...p(12 - b, floor), s(2)],
          [...p(12 + b, floor), s(2)],
          [...p(12 + n, shoulder), s(1.5)],
          [...p(12 + n, top), 0],
        ]),
        path(transformPath(lipD(12, top, n), { scale: s(1) })),
        line(p(12 - lx, liquid), p(12 + lx, liquid)),
      ]),
    };
  },
});
