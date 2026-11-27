import { defineIcon, dot, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * A dog's head and neck in profile, facing left (UI units): the throat, the jaw, a square muzzle with the nose at
 * its tip, the stop, a round skull and the back of the neck.
 */
const HEAD =
  'M10 21.25C10 17.75 9.75 15.5 8.5 13.75C6.75 13.75 4.5 13.25 3.5 12.25C2.75 11.5 2.75 10 3.5 9.5C5 8.75 6.75 8.5 8 7.75C8.75 5.5 10.75 3.5 13.5 3.5C16.75 3.5 18.5 5.75 18.5 8.75C18.5 12.25 19 17 19.25 21.25';
/** The long ear, hanging from the crown down the side of the head. */
const EAR = 'M12.5 5.5C15 5 16.75 6.25 16.75 8.5C16.75 10.75 16 12.75 14.5 13.75C13.25 12.25 12.5 9.5 12.5 5.5Z';

/** Dog: a dog's head in profile, square muzzle, round skull and a long hanging ear; a dot eye. No solid. */
export default defineIcon({
  id: 'dog',
  tier: 'rich',
  tags: ['pet', 'puppy', 'animal', 'canine', 'hound', 'doggy'],
  category: 'nature',
  parts: ({ p, s }: Ctx) => {
    const T = (d: string) => transformPath(d, { scale: s(1) });
    return {
      head: part([path(T(HEAD)), dot(p(9.75, 8))]),
      ear: part([path(T(EAR))], { origin: p(13.5, 5.5) }),
    };
  },
});
