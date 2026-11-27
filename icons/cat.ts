import { defineIcon, dot, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * A cat sitting in profile, facing left (UI units): the chest rising from the front paws to a round face, two
 * pointed ears, the back of the head running down a curved back to the haunch, and the body's base on the ground.
 */
const BODY =
  'M7 21C7 17.75 7.5 15.25 8.75 13.25C6.25 12.75 4.5 11 4.5 8.5L4.75 3.5L7.5 5.5L10.25 3.5L11.25 7.75C11.75 9.75 12.5 11 14 12C16.75 13.75 18 16.25 18 18.5C18 20 17.25 21 15.75 21Z';
/** The tail curling from the haunch out along the ground and up. */
const TAIL = 'M18 18.75C19.75 18.75 21 17.75 21 15.75C21 14.5 20.5 13.5 19.75 12.75';

/** Cat: a cat sitting in profile with pointed ears and its tail curled up beside it; a dot eye. No solid. */
export default defineIcon({
  id: 'cat',
  tier: 'rich',
  tags: ['pet', 'kitten', 'animal', 'feline', 'kitty', 'meow'],
  category: 'nature',
  parts: ({ p, s }: Ctx) => {
    const T = (d: string) => transformPath(d, { scale: s(1) });
    return {
      body: part([path(T(BODY)), dot(p(7.5, 8.75))]),
      tail: part([path(T(TAIL))], { origin: p(18, 18.75) }),
    };
  },
});
