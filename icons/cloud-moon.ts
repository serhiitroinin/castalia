import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { behindCloud, cloudShape, FRONT, lobesAt, strokeK } from './cloud.ts';
import { crescentAt, crescentD } from './moon.ts';

/** The moon (UI units): the family crescent (`moon.ts`) at its own size, lit disc centred high left. */
const MOON = crescentAt([8.5, 9.25]);

/**
 * Cloud-moon: a crescent moon high left (horns to the right), its lower horn behind the front cloud
 * (three quarters size, low right), cut back a stroke clear of it. cloud-sun's layout with the moon for the sun.
 */
export default defineIcon({
  id: 'cloud-moon',
  tier: 'standard',
  tags: ['weather', 'night', 'partly cloudy', 'crescent', 'evening', 'forecast'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const { p, s } = ctx;
    const moon = path(transformPath(crescentD(MOON), { scale: s(1) }));
    const { lobes } = lobesAt(FRONT, strokeK(ctx));
    return {
      moon: part(behindCloud(ctx, [moon], FRONT), { origin: p(...MOON.c) }),
      cloud: part([cloudShape(ctx, FRONT)], { origin: p(...lobes[1].c) }),
    };
  },
});
