import { defineIcon, dot, line, part, path, transformPath, type Ctx } from '@castalia/dsl';

/** The head: a broad dome tapering to a small chin, set low to leave room for the antennae. */
const HEAD = 'M12 6.75C16.75 6.75 20.25 9.75 20.25 13.5C20.25 17.25 15.5 21.25 12 21.25C8.5 21.25 3.75 17.25 3.75 13.5C3.75 9.75 7.25 6.75 12 6.75Z';
/** The left eye, a large almond slanting up and out; the right is its mirror. */
const EYE = 'M10.25 16.5C10.25 14.5 8.75 13 6.5 13C6.5 15 8 16.5 10.25 16.5Z';
const EYE_R = 'M13.75 16.5C13.75 14.5 15.25 13 17.5 13C17.5 15 16 16.5 13.75 16.5Z';

/**
 * Alien: a little green man's face, a wide domed head tapering to a narrow chin, two antennae with round tips,
 * and two almond eyes slanting up and out. 16px has no room for the almonds, so the eyes become dots. No solid.
 */
export default defineIcon({
  id: 'alien',
  tier: 'standard',
  tags: ['extraterrestrial', 'ufo', 'space', 'martian', 'visitor', 'scifi'],
  category: 'nature',
  parts: ({ p, s, stroke }: Ctx) => {
    const T = (d: string) => transformPath(d, { scale: s(1) });
    const small = stroke / s(1) > 2;
    return {
      head: part([path(T(HEAD))]),
      antennae: part(
        [
          line(p(9.25, 7.25), p(7.25, 4.25)),
          line(p(14.75, 7.25), p(16.75, 4.25)),
          dot(p(6.75, 3.5)),
          dot(p(17.25, 3.5)),
        ],
        { origin: p(12, 7) },
      ),
      eyes: part(small ? [dot(p(8.5, 14.5)), dot(p(15.5, 14.5))] : [path(T(EYE)), path(T(EYE_R))]),
    };
  },
});
