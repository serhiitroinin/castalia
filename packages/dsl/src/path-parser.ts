import { EPS, type Segment, type Subpath, type Vec } from './geometry.js';

/**
 * Parse an SVG path `d` (escape hatch) into subpaths.
 * Supports M L H V C S Q T A Z (absolute + relative). Arcs must be circular (rx == ry).
 */
export function parsePath(d: string): Subpath[] {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
  const out: Subpath[] = [];
  let segs: Segment[] = [];
  let cur: Vec = [0, 0];
  let start: Vec = [0, 0];
  let lastCtrl: Vec | null = null;
  let lastQuad: Vec | null = null;
  let i = 0;
  let cmd = '';

  const num = (): number => {
    const t = tokens[i++];
    if (t === undefined || /[a-zA-Z]/.test(t)) throw new Error(`parsePath: expected number in "${d}"`);
    return Number(t);
  };
  const flush = (closed: boolean): void => {
    if (segs.length) out.push({ segments: segs, closed });
    segs = [];
  };
  const line = (p: Vec): void => {
    segs.push({ type: 'line', p0: cur, p1: p });
    cur = p;
  };
  const cubic = (p1: Vec, p2: Vec, p3: Vec): void => {
    segs.push({ type: 'cubic', p0: cur, p1, p2, p3 });
    lastCtrl = p2;
    cur = p3;
  };

  while (i < tokens.length) {
    const t = tokens[i] ?? '';
    if (/[a-zA-Z]/.test(t)) {
      cmd = t;
      i++;
    } else if (!cmd) throw new Error(`parsePath: path must start with a command: "${d}"`);
    const rel = cmd === cmd.toLowerCase();
    const base: Vec = rel ? cur : [0, 0];
    const pt = (): Vec => {
      const x = num();
      const y = num();
      return [base[0] + x, base[1] + y];
    };
    const C = cmd.toUpperCase();
    if (C !== 'C' && C !== 'S') lastCtrl = null;
    if (C !== 'Q' && C !== 'T') lastQuad = null;
    switch (C) {
      case 'M': {
        flush(false);
        cur = pt();
        start = cur;
        cmd = rel ? 'l' : 'L';
        break;
      }
      case 'L':
        line(pt());
        break;
      case 'H':
        line([(rel ? cur[0] : 0) + num(), cur[1]]);
        break;
      case 'V':
        line([cur[0], (rel ? cur[1] : 0) + num()]);
        break;
      case 'C': {
        const p1 = pt();
        const p2 = pt();
        const p3 = pt();
        cubic(p1, p2, p3);
        break;
      }
      case 'S': {
        const p1: Vec = lastCtrl ? [2 * cur[0] - lastCtrl[0], 2 * cur[1] - lastCtrl[1]] : cur;
        const p2 = pt();
        const p3 = pt();
        cubic(p1, p2, p3);
        break;
      }
      case 'Q':
      case 'T': {
        const q: Vec =
          C === 'Q' ? pt() : lastQuad ? [2 * cur[0] - lastQuad[0], 2 * cur[1] - lastQuad[1]] : cur;
        const p3 = pt();
        const p0 = cur;
        cubic(
          [p0[0] + (2 / 3) * (q[0] - p0[0]), p0[1] + (2 / 3) * (q[1] - p0[1])],
          [p3[0] + (2 / 3) * (q[0] - p3[0]), p3[1] + (2 / 3) * (q[1] - p3[1])],
          p3,
        );
        lastQuad = q;
        break;
      }
      case 'A': {
        const rx = num();
        const ry = num();
        num(); // x-axis rotation: irrelevant for circles
        const large = num() !== 0;
        const sweep = num() !== 0;
        const p = pt();
        if (Math.abs(rx - ry) > EPS) throw new Error('parsePath: only circular arcs (rx == ry) are supported');
        segs.push(endpointArc(cur, p, rx, large, sweep));
        cur = p;
        break;
      }
      case 'Z': {
        if (Math.hypot(cur[0] - start[0], cur[1] - start[1]) > EPS) line(start);
        flush(true);
        cur = start;
        break;
      }
      default:
        throw new Error(`parsePath: unsupported command "${cmd}"`);
    }
  }
  flush(false);
  return out;
}

/** SVG endpoint arc (circular) → centre parameterisation. */
function endpointArc(p0: Vec, p1: Vec, rIn: number, large: boolean, sweep: boolean): Segment {
  const mx = (p1[0] - p0[0]) / 2;
  const my = (p1[1] - p0[1]) / 2;
  const half = Math.hypot(mx, my);
  const r = Math.max(rIn, half);
  const h = Math.sqrt(Math.max(0, r * r - half * half));
  // Unit normal to the chord.
  const nx = half < EPS ? 0 : -my / half;
  const ny = half < EPS ? 0 : mx / half;
  const sign = large === sweep ? -1 : 1;
  const c: Vec = [p0[0] + mx + sign * h * nx, p0[1] + my + sign * h * ny];
  const a0 = Math.atan2(p0[1] - c[1], p0[0] - c[0]);
  let a1 = Math.atan2(p1[1] - c[1], p1[0] - c[0]);
  if (sweep && a1 < a0) a1 += 2 * Math.PI;
  if (!sweep && a1 > a0) a1 -= 2 * Math.PI;
  return { type: 'arc', c, r, a0, a1 };
}
