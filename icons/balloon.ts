import { arc, defineIcon, part, path, polygon, transformPath } from '@castalia/dsl';

/**
 * The balloon (UI units): an egg-shaped envelope, fuller above, x 5.75–18.25 and y 2.25–14, a small knot below
 * it and a loose S of string (starting under the envelope and dropping straight through the knot, clear of the envelope) down to the floor of the live area.
 */
const ENVELOPE = 'M12 2.25C15.75 2.25 18.25 5 18.25 8.25C18.25 11.5 15 14 12 14C9 14 5.75 11.5 5.75 8.25C5.75 5 8.25 2.25 12 2.25Z';
const STRING = 'M12 14V17C12 18 10.75 18.25 10.75 19.25C10.75 20.25 12.25 20.5 12.5 21.5';

/**
 * Balloon: a party balloon, its egg-shaped envelope tied off in a small knot with a wavy string hanging below,
 * and from 24 the house highlight in its upper left. Solid: envelope and knot fill, the highlight cut out.
 */
export default defineIcon({
  id: 'balloon',
  tier: 'standard',
  tags: ['party', 'birthday', 'celebration', 'festive', 'helium', 'event'],
  category: 'shapes',
  solid: true,
  parts: ({ p, s, solid }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    const fill = solid ? { fill: true as const } : {};
    return {
      balloon: part(
        [
          path(T(ENVELOPE), fill),
          polygon([[...p(12, 14), 0], [...p(13.25, 15.75), s(1.2)], [...p(10.75, 15.75), s(1.2)]], fill),
          arc(p(12, 8.25), s(3.5), 200, 245, { ...(solid ? { knock: true } : {}), min: 24 }),
        ],
        { origin: p(12, 15.75) },
      ),
      string: part([path(T(STRING))], { origin: p(12, 15.75) }),
    };
  },
});
