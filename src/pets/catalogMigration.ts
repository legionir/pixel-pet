import legacyAnimations from './legacyCritterAnimations.json';
import type { CustomSpeciesDef, PetSpec, PetStats } from './types';

export const CATALOG_REVISION = 1;
const oldStats: PetStats = { energy: 65, focus: 55, chaos: 45, charm: 85 };

/** One-time, field-wise upgrade of untouched factory defaults. Never reset a save.
 * Explicit imports bypass this migration; revisioned saves are never reinterpreted. */
export function migrateCatalogSave(
  data: { catalogRevision?: number; pets?: unknown; species?: unknown },
  factoryPets: PetSpec[],
  factorySpecies: CustomSpeciesDef[],
) {
  if ((data.catalogRevision ?? 0) >= CATALOG_REVISION) return data;
  const pets = Array.isArray(data.pets) ? data.pets.map((value: unknown) => {
    if (!value || typeof value !== 'object') return value;
    const saved = value as Partial<PetSpec>;
    const factory = factoryPets.find((pet) => pet.id === saved.id && pet.species.startsWith('critter-'));
    if (!factory || saved.species !== factory.species) return saved;
    const stats = { ...saved.stats };
    for (const key of Object.keys(oldStats) as (keyof PetStats)[]) {
      if (stats[key] === oldStats[key]) stats[key] = factory.stats[key];
    }
    return { ...saved, stats,
      personalityId: saved.personalityId === 'sweetheart' ? factory.personalityId : saved.personalityId,
    };
  }) : data.pets;
  const species = Array.isArray(data.species) ? data.species.map((value: unknown) => {
    if (!value || typeof value !== 'object') return value;
    const saved = value as CustomSpeciesDef;
    const legacy = legacyAnimations[saved.id as keyof typeof legacyAnimations];
    const factory = factorySpecies.find((definition) => definition.id === saved.id);
    if (!legacy || !saved.pixelArt?.animations || !factory?.pixelArt) return saved;
    const animations = { ...saved.pixelArt.animations };
    for (const [id, oldAnimation] of Object.entries(legacy)) {
      if (JSON.stringify(animations[id]) === JSON.stringify(oldAnimation))
        animations[id] = structuredClone(factory.pixelArt.animations[id]);
    }
    return { ...saved, pixelArt: { ...saved.pixelArt, animations } };
  }) : data.species;
  return { ...data, catalogRevision: CATALOG_REVISION, pets, species };
}
