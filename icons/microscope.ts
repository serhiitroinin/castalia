import { defineIcon, line, part, path, polygon, transformPath, type Vec } from '@castalia/dsl';

/**
 * The microscope (UI units, centrelines): an eyepiece tube 4.5 across and 8.5 long, leaning 20° with the eyepiece
 * up and left; a short objective below it; an arm sweeping from the tube's back round to the base; the stage
 * jutting out from the arm; a long base.
 */
export const SCOPE = { top: [8.5, 3.5] as const, lean: 20, w: 4.5, len: 8.5, stage: 16, base: 21.25 } as const;

/**
 * Microscope: a leaning eyepiece tube on a curved arm, with the stage across under the objective and a long base.
 * Leaning tube and full arm sweep rather than an upright column. Solid: the tube fills.
 */
export default defineIcon({
  id: 'microscope',
  tier: 'rich',
  tags: ['science', 'lab', 'laboratory', 'research', 'biology', 'magnify'],
  category: 'health',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const a = (SCOPE.lean * Math.PI) / 180;
    const u: Vec = [Math.sin(a), Math.cos(a)];
    const v: Vec = [Math.cos(a), -Math.sin(a)];
    const at = (t: number, k: number): [number, number] => [
      SCOPE.top[0] + u[0] * t + v[0] * k,
      SCOPE.top[1] + u[1] * t + v[1] * k,
    ];
    const h = SCOPE.w / 2;
    const L = SCOPE.len;
    const tube = polygon(
      [
        [...p(...at(0, -h)), s(1.2)],
        [...p(...at(0, h)), s(1.2)],
        [...p(...at(L, h)), s(1.2)],
        [...p(...at(L, -h)), s(1.2)],
      ],
      { fill: true },
    );
    const objective = line(p(...at(L, 0)), p(...at(L + 1.5, 0)));
    const [mx, my] = at(L * 0.45, h);
    const arm = path(
      transformPath(`M${mx} ${my}C17 6.5 20.5 9.75 20.5 14C20.5 17.25 18.75 19.75 16 21.25`, { scale: s(1) }),
    );
    return {
      tube: part([tube, objective], { origin: p(...at(L, 0)) }),
      arm: part([arm, line(p(5.5, SCOPE.stage), p(20.25, SCOPE.stage))]),
      base: part([line(p(3.5, SCOPE.base), p(20.5, SCOPE.base))]),
    };
  },
});
