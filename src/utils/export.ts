import type { ActionDef, PetPack, PetSpec } from '../pets/types';
import { getCustomSpecies, getSpeciesAnimationIds, resolveSpeciesAction, renderPetBuffer, spritePresentation } from '../pets/sprites';
import { buildTokenMap, resolveColor } from '../pets/color';

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Exports a crisp transparent-background PNG sprite strip (all frames side-by-side). */
export function exportSpriteSheetPNG(pet: PetSpec, action: ActionDef, scale = 8) {
  action = resolveSpeciesAction(pet.species, action);
  const frames = action.frames.length > 0 ? action.frames : [{ id: 'f', eye: 'normal' as const }];
  const cellW = 24 * scale;
  const cellH = 27 * scale; // y from -4 to 22 inclusive
  const canvas = document.createElement('canvas');
  canvas.width = cellW * frames.length;
  canvas.height = cellH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  const tokenMap = buildTokenMap(pet.palette);
  const presentation = spritePresentation(pet.species, 1);

  frames.forEach((f, i) => {
    const buf = renderPetBuffer(pet.species, pet.accessory, pet.pixelEdits, f, i, i * 2, { blink: false });
    for (let y = -4; y <= 22; y++) {
      for (let x = 0; x < 24; x++) {
        const t = buf.get(x, y);
        if (!t) continue;
        const col = resolveColor(t, tokenMap);
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect((i * 24 + (presentation.flip ? 23 - x : x)) * scale, (y + 4 + presentation.groundOffsetY) * scale, scale, scale);
      }
    }
  });

  canvas.toBlob((blob) => {
    if (blob)
      downloadBlob(
        blob,
        `${pet.name.toLowerCase()}-${action.name.toLowerCase().replace(/\s+/g, '-')}-sheet.png`,
      );
  }, 'image/png');
}

/** Single high-res portrait PNG of a pet on transparent background. */
export function exportPortraitPNG(pet: PetSpec, action: ActionDef, scale = 12) {
  action = resolveSpeciesAction(pet.species, action);
  const f = action.frames[0] ?? { id: 'f', eye: 'normal' as const };
  const canvas = document.createElement('canvas');
  canvas.width = 24 * scale;
  canvas.height = 27 * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const tokenMap = buildTokenMap(pet.palette);
  const presentation = spritePresentation(pet.species, 1);
  const buf = renderPetBuffer(pet.species, pet.accessory, pet.pixelEdits, f, 0, 0, { blink: false });
  for (let y = -4; y <= 22; y++) {
    for (let x = 0; x < 24; x++) {
      const t = buf.get(x, y);
      if (!t) continue;
      const col = resolveColor(t, tokenMap);
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect((presentation.flip ? 23 - x : x) * scale, (y + 4 + presentation.groundOffsetY) * scale, scale, scale);
    }
  }
  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, `${pet.name.toLowerCase()}-portrait.png`);
  }, 'image/png');
}

export function downloadJSON(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  downloadBlob(blob, filename);
}

/** A portable, self-contained pack with just this pet and its referenced custom moves. */
export function petPackFor(pet: PetSpec, actions: ActionDef[]): PetPack {
  const used = new Set([pet.onPetAction, pet.onFeedAction, ...Object.keys(pet.actionQuotes ?? {}), ...getSpeciesAnimationIds(pet.species)]);
  return {
    app: 'bitbuddy',
    version: 2,
    species: getCustomSpecies().filter((species) => species.id === pet.species),
    pets: [pet],
    customActions: actions.filter((action) => action.category === 'custom' && used.has(action.id)),
  };
}
