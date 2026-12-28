import type { PetNeeds, PetSpec } from './types';

/**
 * ────────────────────────────────  NEEDS (Tamagotchi mode)  ────────────────────────────────
 * Every pet has three needs from 0 to 100 that slowly change while the habitat runs.
 * Each action pushes the needs up or down per second. Tweak the numbers below to change
 * how hungry / tired / gloomy pets get. Actions not listed use DEFAULT_EFFECT.
 *
 * Custom actions can be tuned too: add their id here, e.g.  'juggle': { energy: -0.6, joy: 0.9 }
 */
export type NeedEffect = Partial<PetNeeds>;

export const DEFAULT_EFFECT: NeedEffect = { fullness: -0.12, energy: -0.06, joy: -0.08 };

export const NEED_EFFECTS: Record<string, NeedEffect> = {
  idle: { fullness: -0.1, energy: 0.05, joy: -0.06 },
  walk: { fullness: -0.18, energy: -0.22, joy: 0.05 },
  run: { fullness: -0.3, energy: -0.6, joy: 0.25 },
  happy: { fullness: -0.15, energy: -0.2, joy: 0.6 },
  love: { fullness: -0.1, energy: 0.02, joy: 1.1 },
  sad: { fullness: -0.1, energy: -0.05, joy: -0.2 },
  working: { fullness: -0.25, energy: -0.45, joy: -0.12 },
  typing: { fullness: -0.2, energy: -0.35, joy: -0.08 },
  sleep: { fullness: -0.08, energy: 2.4, joy: 0.05 },
  eat: { fullness: 3.2, energy: 0.1, joy: 0.3 },
  dance: { fullness: -0.25, energy: -0.45, joy: 0.9 },
  wave: { fullness: -0.1, energy: -0.05, joy: 0.35 },
  play: { fullness: -0.28, energy: -0.5, joy: 1.3 },
  think: { fullness: -0.12, energy: -0.08, joy: 0.02 },
  grumpy: { fullness: -0.1, energy: -0.1, joy: -0.1 },
};

/** Instant bonuses for interactions in the habitat. */
export const BOOP_BONUS: NeedEffect = { joy: 9 };
export const TREAT_BONUS: NeedEffect = { fullness: 28, joy: 4 };

const clamp = (v: number) => Math.max(0, Math.min(100, v));

export function defaultNeeds(pet?: PetSpec): PetNeeds {
  const energy = pet ? 55 + Math.round(pet.stats.energy * 0.3) : 80;
  return { fullness: 82, energy: clamp(energy), joy: 78 };
}

export function applyNeedDelta(n: PetNeeds, effect: NeedEffect, scale = 1): PetNeeds {
  return {
    fullness: clamp(n.fullness + (effect.fullness ?? 0) * scale),
    energy: clamp(n.energy + (effect.energy ?? 0) * scale),
    joy: clamp(n.joy + (effect.joy ?? 0) * scale),
  };
}

export function tickNeeds(n: PetNeeds, actionId: string, dtSeconds: number): PetNeeds {
  return applyNeedDelta(n, NEED_EFFECTS[actionId] ?? DEFAULT_EFFECT, dtSeconds);
}

/** The single most urgent need, or null if everything is fine. */
export function urgentNeed(n: PetNeeds): keyof PetNeeds | null {
  const entries = (Object.entries(n) as [keyof PetNeeds, number][]).sort((a, b) => a[1] - b[1]);
  return entries[0][1] < 25 ? entries[0][0] : null;
}

export function moodLabel(n: PetNeeds): { label: string; emoji: string } {
  const avg = (n.fullness + n.energy + n.joy) / 3;
  const low = urgentNeed(n);
  if (low === 'fullness') return { label: 'Hungry', emoji: '🍙' };
  if (low === 'energy') return { label: 'Sleepy', emoji: '😴' };
  if (low === 'joy') return { label: 'Lonely', emoji: '🥺' };
  if (avg > 75) return { label: 'Joyful', emoji: '✨' };
  if (avg > 50) return { label: 'Content', emoji: '🙂' };
  return { label: 'Meh', emoji: '😐' };
}

export function sanitizeNeeds(raw: unknown, pet?: PetSpec): PetNeeds {
  const d = defaultNeeds(pet);
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  const num = (v: unknown, fb: number) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v) : fb);
  return { fullness: num(r.fullness, d.fullness), energy: num(r.energy, d.energy), joy: num(r.joy, d.joy) };
}
