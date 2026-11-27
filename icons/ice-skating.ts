import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * The boot (UI units, centrelines), side on, toe to the right: the shaft from the cuff (y 2.75) down the shin to
 * the instep, the foot running out to a rounded toe, the sole flat at y 14.5 and the heel leaning back a little.
 */
const BOOT =
  'M6.25 2.75H12V8.75C12 9.75 12.5 10.25 13.5 10.5L18.25 11.5C19.5 11.75 20.25 12.75 20.25 14V14.5H6.5C5.75 14.5 5.25 14 5.25 13.25Z';
/** The blade: a runner at y 20.25 with its toe curling up. */
const BLADE = 'M3.75 20.25H18.5C19.75 20.25 20.75 19.5 21 18.25';
const SOLE = 14.5;
const RUNNER = 20.25;

/**
 * Ice skating: a figure skate, side on: a high boot on two struts over the blade, the blade's toe curled up, and
 * from 24px two laces across the shin. No solid.
 */
export default defineIcon({
  id: 'ice-skating',
  tier: 'standard',
  tags: ['skate', 'ice skate', 'figure skating', 'winter', 'rink', 'hockey'],
  category: 'sports',
  parts: ({ p, s }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      boot: part(
        [path(T(BOOT)), line(p(8.75, 6), p(12, 6), { min: 24 }), line(p(8.75, 9), p(12, 9), { min: 24 })],
        { origin: p(12, SOLE) },
      ),
      blade: part([path(T(BLADE)), line(p(8, SOLE), p(8, RUNNER)), line(p(17, SOLE), p(17, RUNNER))], {
        origin: p(12, RUNNER),
      }),
    };
  },
});
