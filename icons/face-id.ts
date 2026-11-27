import { arc, defineIcon, part, path, polyline, transformPath, type Ctx } from '@castalia/dsl';
import { cornersPart, is16 } from './scan.ts';

/**
 * Face-id: scan's brackets around the unlock face: two short upright eyes (4.25 off the centre), a nose that
 * drops just right of centre and hooks left, and a wide shallow smile (arc r 6.5 about (12, 8.75), 55°–125°). Unlike scan-face (dot eyes and
 * a round smile) this is the biometric sign-in mark. The nose ships from 20 (at 16 it
 * crowds the eyes, which move in to 3.5 off the centre). No solid.
 */
export default defineIcon({
  id: 'face-id',
  tier: 'standard',
  tags: ['face', 'biometric', 'unlock', 'login', 'recognition', 'authentication'],
  category: 'actions',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    const [eT, eB] = small ? [8.25, 9.75] : [8, 10.25];
    const noseB = 11.75;
    const eyeX = small ? 3.5 : 4.25;
    return {
      corners: cornersPart(ctx),
      face: part(
        [
          // Both eyes as one element (two subpaths), so the face keeps to the standard detail budget.
          path(transformPath(`M${12 - eyeX} ${eT}V${eB}M${12 + eyeX} ${eT}V${eB}`, { scale: s(1) })),
          polyline([p(12.5, eT), [...p(12.5, noseB), s(1.2)], p(11.5, noseB)], { min: 20 }),
          arc(p(12, 8.75), s(6.5), 55, 125),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
