/** Local CSS-pixel samples with monotonic timestamps in milliseconds. */
export interface MotionSample { x: number; y: number; time: number }
export interface ThrowOptions { enabled: boolean; strength: number; maxSpeed: number; sampleWindow: number }
export const DEFAULT_THROW: ThrowOptions = { enabled: true, strength: 1, maxSpeed: 2200, sampleWindow: 100 };
export function validateThrow(options: Partial<ThrowOptions>): ThrowOptions {
  const value = { ...DEFAULT_THROW, ...options };
  if (typeof value.enabled !== 'boolean' || !Number.isFinite(value.strength) || value.strength < 0
    || !Number.isFinite(value.maxSpeed) || value.maxSpeed <= 0 || !Number.isFinite(value.sampleWindow) || value.sampleWindow < 16 || value.sampleWindow > 250)
    throw new Error('Invalid throw settings (strength >= 0, maxSpeed > 0, sampleWindow 16–250 ms)');
  return value;
}
/** Recent release velocity, capped by vector magnitude. Holding still cancels a throw. */
export function estimateReleaseVelocity(samples: readonly MotionSample[], releaseTime: number, options: Partial<ThrowOptions> = {}) {
  const config = validateThrow(options);
  if (!Number.isFinite(releaseTime) || samples.some((p) => ![p.x, p.y, p.time].every(Number.isFinite))) throw new Error('Motion samples must be finite');
  const recent = samples.filter((p) => p.time <= releaseTime && releaseTime - p.time <= config.sampleWindow);
  if (!config.enabled || recent.length < 2) return { vx: 0, vy: 0 };
  const first = recent[0], last = recent[recent.length - 1];
  const elapsed = Math.max(releaseTime, last.time) - first.time;
  if (elapsed < 8 || releaseTime - last.time > 60) return { vx: 0, vy: 0 };
  let vx = (last.x - first.x) * 1000 / elapsed * config.strength;
  let vy = (last.y - first.y) * 1000 / elapsed * config.strength;
  const speed = Math.hypot(vx, vy);
  if (speed < 30) return { vx: 0, vy: 0 };
  if (speed > config.maxSpeed) { vx *= config.maxSpeed / speed; vy *= config.maxSpeed / speed; }
  return { vx, vy };
}
