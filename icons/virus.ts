import { circle, defineIcon, dot, part, path, transformPath } from '@castalia/dsl';
import { n } from './cloud.ts';

/** The virion (UI units, centrelines): body radius 6.25 about (12, 12), six stalks out to 9 capped by bars 3 wide. */
export const VIRION = { r: 6.25, reach: 9, cap: 1.5 } as const;

/**
 * Virus: a round body ringed by six capped stalks (one straight up; drawn as three opposite pairs),
 * with three spots inside from 20px. A bigger body and six stalks rather than tabler's eight. No solid.
 */
export default defineIcon({
  id: 'virus',
  tier: 'standard',
  tags: ['germ', 'bacteria', 'infection', 'covid', 'disease', 'pathogen'],
  category: 'health',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { r, reach, cap } = VIRION;
    const spike = (deg: number): string => {
      const a = (deg * Math.PI) / 180;
      const [ux, uy] = [Math.cos(a), Math.sin(a)];
      const at = (d: number, k: number): string => `${n(12 + ux * d - uy * k)} ${n(12 + uy * d + ux * k)}`;
      // stalk from the rim, capped by a short bar square to it
      return `M${at(r, 0)}L${at(reach, 0)}M${at(reach, -cap)}L${at(reach, cap)}`;
    };
    const pair = (deg: number) => path(transformPath(spike(deg) + spike(deg + 180), { scale: s(1) }));
    return {
      body: part([
        circle(p(12, 12), s(r)),
        dot(p(10, 10.5), undefined, { min: 20 }),
        dot(p(14.25, 11.25), undefined, { min: 20 }),
        dot(p(11.5, 14.5), undefined, { min: 20 }),
      ]),
      spikes: part([pair(-90), pair(-30), pair(30)], { origin: p(12, 12) }),
    };
  },
});
