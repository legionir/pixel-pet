import zipPackRaw from '../../examples/from-zips-pack.json';
import frogPackRaw from '../../examples/frog-pack.json';
import tenPetsPackRaw from '../../examples/ten-new-pets-pack.json';
import newPetsPackRaw from '../../examples/new-pets-pack.json';
import { makeFrame } from './actions';
import { DEFAULT_PETS } from './pets';
import { defineSpecies } from './sprites';
import type { ActionDef, CustomSpeciesDef, PetPack, PetSpec } from './types';

/** One factory catalog shared by the app, ESM/UMD bundles and web component.
 * Archive copies of existing packs are deliberately included only once.
 * The new-pets pack contains the three loose packs from new/, localized in English.
 */
const packs = [zipPackRaw, frogPackRaw, tenPetsPackRaw, newPetsPackRaw] as unknown as PetPack[];

export const CATALOG_SPECIES: CustomSpeciesDef[] = packs.flatMap((pack) => pack.species ?? []);

export const CATALOG_PETS: PetSpec[] = [
  ...DEFAULT_PETS,
  ...packs.flatMap((pack) => (pack.pets ?? []).map((pet): PetSpec => ({
    ...DEFAULT_PETS[0],
    title: 'The New Friend',
    bio: '',
    traits: ['Curious'],
    quotes: ['Hi there!'],
    petQuotes: ['Hehe!'],
    feedQuotes: ['Yum!'],
    accessory: 'none',
    personalityId: 'sweetheart',
    onPetAction: 'happy',
    onFeedAction: 'eat',
    pixelEdits: undefined,
    actionQuotes: undefined,
    ...pet,
    id: pet.id!,
    name: pet.name ?? pet.id!,
    species: pet.species ?? 'mochi',
    palette: { ...DEFAULT_PETS[0].palette, ...pet.palette },
    stats: { ...DEFAULT_PETS[0].stats, ...pet.stats },
  }))),
];

/** Pack actions remain custom/editable; the engine's built-in actions are unchanged. */
export const CATALOG_ACTIONS: ActionDef[] = packs.flatMap((pack) => (pack.customActions ?? []).map((action): ActionDef => ({
  id: action.id!,
  name: action.name ?? action.id!,
  icon: action.icon ?? 'star',
  category: 'custom',
  description: action.description ?? 'Custom action',
  fps: action.fps ?? 6,
  loop: action.loop ?? true,
  moveSpeed: action.moveSpeed ?? 0,
  frames: (action.frames ?? []).map((frame, index) => makeFrame({
    ...frame,
    id: frame.id ?? `${action.id}-${index + 1}`,
  })),
})));

/** Also called after factory reset, which removes user-defined species. */
export function registerCatalogSpecies(): void {
  for (const species of CATALOG_SPECIES) defineSpecies(structuredClone(species));
}

/** Fresh nested objects keep editing and resetting separate from factory data. */
export function createCatalogPets(): PetSpec[] {
  return structuredClone(CATALOG_PETS);
}

export function createCatalogActions(): ActionDef[] {
  return structuredClone(CATALOG_ACTIONS);
}
