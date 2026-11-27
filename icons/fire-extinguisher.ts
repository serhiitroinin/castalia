import { defineIcon, line, part, path, polygon, transformPath } from '@castalia/dsl';

/** The cylinder (UI units, centrelines): 8 wide, a squircle shoulder (reach 3.5) at 9, flat on the floor. */
const BODY = { l: 9.5, r: 17.5, t: 9, b: 21.25 } as const;
/** The valve: the neck rises from the shoulder to `y`, the lever reaches up to the right. */
const NECK = { x: 13.5, y: 5 } as const;

/**
 * Fire extinguisher: a tall cylinder with a rounded shoulder, a valve neck, a squeeze lever angled up to the right
 * and a hose that leaves the valve to the left and hangs down beside the body. Solid: the cylinder fills; neck,
 * lever and hose stay lines.
 */
export default defineIcon({
  id: 'fire-extinguisher',
  tier: 'standard',
  tags: ['extinguisher', 'fire', 'safety', 'emergency', 'hose', 'firefighting'],
  category: 'home',
  solid: true,
  parts: ({ p, s }) => {
    const { l, r, t, b } = BODY;
    const { x, y } = NECK;
    const hose = `M${x} ${y + 1}C${x - 6} ${y + 1} ${4} ${y + 2} ${4} ${15.5}`;
    return {
      body: part([
        polygon(
          [
            [...p(l, t), s(3.5)],
            [...p(r, t), s(3.5)],
            [...p(r, b), s(2)],
            [...p(l, b), s(2)],
          ],
          { fill: true },
        ),
      ]),
      valve: part([line(p(x, t), p(x, y)), line(p(x, y), p(18.5, 3))]),
      hose: part([path(transformPath(hose, { scale: s(1) }))]),
    };
  },
});
