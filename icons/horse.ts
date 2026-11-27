import { defineIcon, dot, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * A horse's head and neck in profile, facing left (UI units): the long face sloping down to a rounded muzzle,
 * the jaw, the throat, the pricked ear, and the crest of the neck arching down behind.
 */
const HEAD =
  'M10.75 21.25C10.75 18.5 10.25 16.5 9.25 15C8 15.75 6.25 16 5 15.5C3.75 15 3.25 13.75 3.75 12.75L8.75 5.25L10.5 2.75L12.25 5C16.25 6 19 10 19.25 13.5C19.5 16.25 19.25 18.75 19 21.25';
/** The mane, a soft line running down inside the crest. */
const MANE = 'M12.75 8C14.75 9.25 16 11.5 16.25 14.5';

/** Horse: a horse's head in profile with a pricked ear and a mane down the arched neck (from 20px,
 * where it has room inside the crest); a dot eye. No solid. */
export default defineIcon({
  id: 'horse',
  tier: 'standard',
  tags: ['pony', 'equine', 'animal', 'stallion', 'riding', 'farm'],
  category: 'nature',
  parts: ({ p, s }: Ctx) => {
    const T = (d: string) => transformPath(d, { scale: s(1) });
    return {
      head: part([path(T(HEAD)), dot(p(10.25, 9))]),
      mane: part([path(T(MANE), { min: 20 })], { origin: p(12.75, 8) }),
    };
  },
});
