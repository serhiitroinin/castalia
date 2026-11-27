import { defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The plug (UI units, centrelines): two prongs (4 each side of centre) rising from the body to the top of the
 * live area, and a short cord dropping from the body's floor to the live area's floor. The body is a soft
 * shield: a flat face (reach 2) whose sides run straight to `waist`, then taper (reach 3.5) to a 7-wide floor
 * (reach 2). It is battery-high (11.5 at 20 and 24, 12.75 at 16, as battery.ts) so plug-zap's bolt fits
 * inside it at battery-charging's scale. At 16 the body grows for the heavier stroke and the cord ends a
 * quarter higher so its cap stays inside the live area.
 */
export const PLUG = { l: 5, r: 19, t: 6.25, b: 17.75, top: 2.75, prong: 4, face: 2, floor: 3.5, waist: 11.5, neck: 3.5, cord: 21.25 } as const;

/** Per-size geometry; `cx`/`cy` is the body's centre, where plug-zap's bolt sits. */
export function plugGeom(ctx: Ctx) {
  const g = is16(ctx)
    ? { ...PLUG, l: 4.75, r: 19.25, t: 5.625, b: 18.375, cord: 21 }
    : { ...PLUG };
  return { ...g, cx: 12, cy: (g.t + g.b) / 2 };
}

/** The plug's parts: prongs, body (one squircle polygon), cord. Shared by plug-zap. */
export function plugParts(ctx: Ctx) {
  const { p, s } = ctx;
  const { l, r, t, b, waist, neck, top, prong, face, floor, cord } = plugGeom(ctx);
  return {
    prongs: part([line(p(12 - prong, top), p(12 - prong, t)), line(p(12 + prong, top), p(12 + prong, t))]),
    body: part([
      polygon([
        [...p(l, t), s(face)],
        [...p(r, t), s(face)],
        [...p(r, waist), s(floor)],
        [...p(12 + neck, b), s(face)],
        [...p(12 - neck, b), s(face)],
        [...p(l, waist), s(floor)],
      ]),
    ]),
    cord: part([line(p(12, b), p(12, cord))]),
  };
}

/** Plug: a two-prong plug on a short cord, front view. No solid. Motion: on hover the plug pushes up, into a socket. */
export default defineIcon({
  id: 'plug',
  tier: 'standard',
  tags: ['power', 'electric', 'socket', 'connect', 'cable', 'outlet', 'integration'],
  category: 'devices',
  parts: (ctx) => {
    const { prongs, body, cord } = plugParts(ctx);
    return { plug: part([...prongs.elements, ...body.elements, ...cord.elements]) };
  },
  motion: { recipes: [nudge('plug', [0, -1])] },
});
