import { defineIcon, dot, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * A rabbit sitting in profile, facing left (UI units): the chest, a round face, one long ear laid back from the
 * crown, the rounded back with a tail tuft, and the base on the ground.
 */
const BODY =
  'M7.5 21C7.5 18.5 8 16.25 9.25 14.5C6.5 14.25 4.25 12.5 4.25 10C4.25 8 5.75 6.75 7.75 6.75C8.5 4.5 10 2.75 11.75 2.75C13.25 2.75 13.25 4.5 12 6.5L11 8.25C15 9 18.25 11.25 19.25 14.25A2 2 0 0 1 19.5 18.25C19 20 17.75 21 16.25 21Z';

/** Rabbit: a rabbit sitting in profile, one long ear up and back and a tufted tail; a dot eye. No solid. */
export default defineIcon({
  id: 'rabbit',
  tier: 'rich',
  tags: ['bunny', 'hare', 'animal', 'pet', 'easter', 'spring'],
  category: 'nature',
  parts: ({ p, s }: Ctx) => ({
    body: part([path(transformPath(BODY, { scale: s(1) })), dot(p(7.5, 10.25))]),
  }),
});
