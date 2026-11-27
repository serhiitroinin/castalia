import { defineIcon, line, part, path, polygon, transformPath } from '@castalia/dsl';

/** Pin on x 10; the pennant flies right from its top; the hole is a flat ellipse the pin stands in. */
const PIN = { x: 10, top: 2.75 } as const;
const PENNANT = { tip: 19, depth: 7 } as const;
const HOLE = { cx: 10, cy: 19.25, rx: 6.25, ry: 2 } as const;

/** A closed ellipse (UI units): four quarter cubics. */
function ellipseD(cx: number, cy: number, rx: number, ry: number): string {
  const k = 0.5523;
  const a = rx * k;
  const b = ry * k;
  return (
    `M${cx} ${cy - ry}C${cx + a} ${cy - ry} ${cx + rx} ${cy - b} ${cx + rx} ${cy}` +
    `C${cx + rx} ${cy + b} ${cx + a} ${cy + ry} ${cx} ${cy + ry}` +
    `C${cx - a} ${cy + ry} ${cx - rx} ${cy + b} ${cx - rx} ${cy}` +
    `C${cx - rx} ${cy - b} ${cx - a} ${cy - ry} ${cx} ${cy - ry}Z`
  );
}

/**
 * Golf: a golf pin, a straight pole with a small triangular pennant flying from its top, standing on the far rim of
 * the hole, a flat ellipse on the green. The pennant is a triangle, not flag's waving cloth. No solid.
 */
export default defineIcon({
  id: 'golf',
  tier: 'standard',
  tags: ['golf', 'hole', 'green', 'pin', 'course', 'putt'],
  category: 'sports',
  parts: (ctx) => {
    const { p, s } = ctx;
    const mid = PIN.top + PENNANT.depth / 2;
    return {
      pennant: part(
        [
          polygon([
            [...p(PIN.x, PIN.top), s(1.2)],
            [...p(PENNANT.tip, mid), s(1.2)],
            [...p(PIN.x, PIN.top + PENNANT.depth), s(1.2)],
          ]),
        ],
        { origin: p(PIN.x, mid) },
      ),
      pin: part([line(p(PIN.x, PIN.top), p(PIN.x, HOLE.cy - HOLE.ry))]),
      hole: part([path(transformPath(ellipseD(HOLE.cx, HOLE.cy, HOLE.rx, HOLE.ry), { scale: s(1) }))]),
    };
  },
});
