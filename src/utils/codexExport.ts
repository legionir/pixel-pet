import type { ActionDef, PetSpec } from '../pets/types';
import { renderPetBuffer } from '../pets/sprites';
import { buildTokenMap, resolveColor } from '../pets/color';
import { downloadBlob } from './export';

/**
 * Codex desktop pet pack export.
 *
 * Codex (desktop app / CLI) loads custom pets from `<CODEX_HOME>/pets/<id>/`
 * containing `pet.json` + a transparent sprite atlas. Atlas v1 is
 * 1536×1872 = 8 columns × 9 rows of 192×208 cells; the nine rows are the
 * standard states: idle, running-right, running-left, waving, jumping,
 * failed, waiting, running (active task), review. Unused cells stay transparent.
 * (v2 adds 16 look-direction rows — our engine has no gaze frames yet, so we export v1.)
 */

const CELL_W = 192;
const CELL_H = 208;
const COLS = 8;
const ROWS = 9;
const SCALE = 7; // 24×7=168 wide, 27×7=189 tall inside the 192×208 cell

interface CodexRow {
  state: string;
  /** our action ids to try, in order */
  candidates: string[];
  cols: number;
  facing: 1 | -1;
}

const CODEX_ROWS: CodexRow[] = [
  { state: 'idle', candidates: ['idle'], cols: 6, facing: 1 },
  { state: 'running-right', candidates: ['run', 'walk'], cols: 8, facing: 1 },
  { state: 'running-left', candidates: ['run', 'walk'], cols: 8, facing: -1 },
  { state: 'waving', candidates: ['wave', 'happy'], cols: 4, facing: 1 },
  { state: 'jumping', candidates: ['happy', 'wave'], cols: 5, facing: 1 },
  { state: 'failed', candidates: ['sad', 'grumpy'], cols: 8, facing: 1 },
  { state: 'waiting', candidates: ['sleep', 'think'], cols: 6, facing: 1 },
  { state: 'running', candidates: ['typing', 'working', 'think'], cols: 6, facing: 1 },
  { state: 'review', candidates: ['think', 'working', 'typing'], cols: 6, facing: 1 },
];

function pickAction(allActions: ActionDef[], candidates: string[]): ActionDef {
  for (const id of candidates) {
    const found = allActions.find((a) => a.id === id);
    if (found) return found;
  }
  return allActions.find((a) => a.id === 'idle') ?? allActions[0];
}

export function codexPetId(pet: PetSpec): string {
  const slug = pet.id.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug.length >= 2 ? slug.slice(0, 48) : 'pixel-pet';
}

/** Render the v1 Codex atlas (1536×1872 transparent WebP) for a pet. */
export async function buildCodexAtlas(pet: PetSpec, allActions: ActionDef[]): Promise<{ blob: Blob; filename: string }> {
  const canvas = document.createElement('canvas');
  canvas.width = CELL_W * COLS;
  canvas.height = CELL_H * ROWS;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.imageSmoothingEnabled = false;
  const tokenMap = buildTokenMap(pet.palette);
  const offX = Math.round((CELL_W - 24 * SCALE) / 2);
  const offY = CELL_H - 27 * SCALE; // feet on the cell floor

  CODEX_ROWS.forEach((row, r) => {
    const action = pickAction(allActions, row.candidates);
    const frames = action.frames.length > 0 ? action.frames : [{ id: 'f', eye: 'normal' as const }];
    for (let c = 0; c < row.cols; c++) {
      const fi = c % frames.length;
      const buf = renderPetBuffer(pet.species, pet.accessory, pet.pixelEdits, frames[fi], fi, c * 2, { blink: false });
      const ox = c * CELL_W + offX;
      const oy = r * CELL_H + offY;
      for (let y = -4; y <= 22; y++) {
        for (let x = 0; x < 24; x++) {
          const t = buf.get(row.facing === 1 ? x : 23 - x, y);
          if (!t) continue;
          const col = resolveColor(t, tokenMap);
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(ox + x * SCALE, oy + (y + 4) * SCALE, SCALE, SCALE);
        }
      }
    }
  });

  const webp = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', 1));
  if (webp && webp.type === 'image/webp') return { blob: webp, filename: 'spritesheet.webp' };
  const png = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
  if (!png) throw new Error('Could not encode sprite atlas');
  return { blob: png, filename: 'spritesheet.png' };
}

/* ---------------- minimal ZIP writer (store, no compression) ---------------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

/** Build a valid .zip archive with stored (uncompressed) entries. */
export function zipStore(files: ZipEntry[]): Uint8Array {
  const enc = new TextEncoder();
  const dosTime = 0;
  const dosDate = ((2026 - 1980) << 9) | (1 << 5) | 1;
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = enc.encode(file.name);
    const crc = crc32(file.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true);
    local.setUint16(8, 0, true);
    local.setUint16(10, dosTime, true);
    local.setUint16(12, dosDate, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, file.data.length, true);
    local.setUint32(22, file.data.length, true);
    local.setUint16(26, nameBytes.length, true);
    const localBytes = new Uint8Array(local.buffer);
    parts.push(localBytes, nameBytes, file.data);

    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint16(8, 0x0800, true);
    cen.setUint16(10, 0, true);
    cen.setUint16(12, dosTime, true);
    cen.setUint16(14, dosDate, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, file.data.length, true);
    cen.setUint32(24, file.data.length, true);
    cen.setUint16(28, nameBytes.length, true);
    cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), nameBytes);

    offset += localBytes.length + nameBytes.length + file.data.length;
  }

  const cdSize = central.reduce((sum, b) => sum + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true);
  end.setUint32(16, offset, true);

  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const total = all.reduce((sum, b) => sum + b.length, 0);
  const out = new Uint8Array(total);
  let p = 0;
  for (const b of all) {
    out.set(b, p);
    p += b.length;
  }
  return out;
}

/* ---------------- one-click Codex pack download ---------------- */

/** Download `<id>-codex-pet.zip` containing `<id>/pet.json`, the atlas and install notes. */
export async function downloadCodexPetPack(pet: PetSpec, allActions: ActionDef[]): Promise<string> {
  const id = codexPetId(pet);
  const atlas = await buildCodexAtlas(pet, allActions);
  const atlasBytes = new Uint8Array(await atlas.blob.arrayBuffer());

  const manifest = {
    id,
    displayName: pet.name,
    description: (pet.bio || pet.title || '').trim(),
    spriteVersionNumber: 1,
    spritesheetPath: atlas.filename,
  };

  const readme = [
    `${pet.name} — Codex desktop pet`,
    '='.repeat(Math.min(48, pet.name.length + 24)),
    '',
    'Install:',
    `  1. Unzip this file anywhere.`,
    `  2. Copy the folder "${id}" into your Codex pets directory:`,
    '       macOS / Linux : ~/.codex/pets/',
    '       Windows       : %USERPROFILE%\\.codex\\pets\\',
    '     (honours $CODEX_HOME if you set one: $CODEX_HOME/pets/)',
    `  3. Make sure pet.json and ${atlas.filename} sit directly inside`,
    `     the "${id}" folder (not nested deeper).`,
    '  4. In Codex open Settings → Pets, press Refresh if needed, select',
    `     "${pet.name}", and wake the pet with /pet.`,
    '',
    'Atlas: v1, 1536×1872 (8×9 cells of 192×208), transparent background.',
    'Rows: idle · running-right · running-left · waving · jumping · failed · waiting · running · review.',
    '',
    'Exported from Pixel Pet (bitbuddy).',
    '',
  ].join('\n');

  const enc = new TextEncoder();
  const zip = zipStore([
    { name: `${id}/pet.json`, data: enc.encode(JSON.stringify(manifest, null, 2) + '\n') },
    { name: `${id}/${atlas.filename}`, data: atlasBytes },
    { name: `${id}/README-install.txt`, data: enc.encode(readme) },
  ]);
  downloadBlob(new Blob([zip.buffer as ArrayBuffer], { type: 'application/zip' }), `${id}-codex-pet.zip`);
  return id;
}
