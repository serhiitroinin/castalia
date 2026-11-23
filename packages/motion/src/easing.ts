import { durations, easings, springs, type EasingToken, type DurationToken, type SpringPreset } from '@castalia/rulebook';

export function durationMs(token: DurationToken): number {
  return durations[token];
}

export function isSpring(token: EasingToken): token is keyof typeof springs {
  return token in springs;
}

/**
 * Simulate a unit spring (0 → 1) and return samples of its displacement over its settle time.
 * Used to approximate springs in environments that only take curves (CSS `linear()`).
 */
export function sampleSpring(preset: SpringPreset, samples = 32): number[] {
  const { stiffness: k, damping: c, mass: m } = preset;
  const dt = 1 / 2000;
  let x = 0;
  let v = 0;
  const trace: number[] = [0];
  let t = 0;
  let settled = 0;
  // Integrate until settled for 50ms, max 3s.
  while (t < 3) {
    const a = (-k * (x - 1) - c * v) / m;
    v += a * dt;
    x += v * dt;
    t += dt;
    trace.push(x);
    if (Math.abs(x - 1) < 0.001 && Math.abs(v) < 0.01) {
      settled += dt;
      if (settled > 0.05) break;
    } else settled = 0;
  }
  const out: number[] = [];
  for (let i = 0; i <= samples; i++) {
    const idx = Math.round((i / samples) * (trace.length - 1));
    out.push(trace[idx] ?? 1);
  }
  out[out.length - 1] = 1;
  return out;
}

const round3 = (n: number): number => Math.round(n * 1000) / 1000;

/** CSS timing function for an easing token (springs become `linear()` approximations). */
export function cssEasing(token: EasingToken): string {
  if (isSpring(token)) {
    return `linear(${sampleSpring(springs[token]).map(round3).join(', ')})`;
  }
  return easings[token];
}
