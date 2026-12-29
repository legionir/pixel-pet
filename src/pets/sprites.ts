import type {
  AccessoryId,
  ActionDef,
  PixelArtFrame,
  ArmPose,
  EarMood,
  EmoteType,
  EyeStyle,
  FrameSpec,
  LegPose,
  MouthStyle,
  PetPalette,
  CustomSpeciesDef,
  PetSpecies,
  PixelOverrides,
  PropType,
} from './types';
import { buildTokenMap, resolveColor } from './color';

/**
 * Logical pet canvas: 24 px wide (x = 0..23).
 * Standing feet outlines sit on y=21, crisp pixel shadow on y=22.
 * Extra internal vertical headroom (-12..27) so jumps & hats never clip.
 */
export const GRID_W = 24;
export const GRID_H = 24;
const X_MIN = -10;
const X_MAX = 33;
const Y_MIN = -12;
const Y_MAX = 27;
const BW = X_MAX - X_MIN + 1;

export class PixelBuffer {
  data: (string | null)[];

  constructor() {
    this.data = new Array(BW * (Y_MAX - Y_MIN + 1)).fill(null);
  }

  private idx(x: number, y: number): number {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < X_MIN || xi > X_MAX || yi < Y_MIN || yi > Y_MAX) return -1;
    return (yi - Y_MIN) * BW + (xi - X_MIN);
  }

  get(x: number, y: number): string | null {
    const i = this.idx(x, y);
    return i < 0 ? null : this.data[i];
  }

  set(x: number, y: number, tok: string | null): void {
    const i = this.idx(x, y);
    if (i >= 0) this.data[i] = tok;
  }

  onBody(x: number, y: number, tok: string): void {
    const cur = this.get(x, y);
    if (cur === 'B' || cur === 'D' || cur === 'H' || cur === 'L') this.set(x, y, tok);
  }

  onFill(x: number, y: number, tok: string): void {
    const cur = this.get(x, y);
    if (cur !== null && cur !== 'O') this.set(x, y, tok);
  }

  symSet(x: number, y: number, tok: string | null): void {
    this.set(x, y, tok);
    this.set(23 - x, y, tok);
  }

  symBody(x: number, y: number, tok: string): void {
    this.onBody(x, y, tok);
    this.onBody(23 - x, y, tok);
  }

  rect(x0: number, y0: number, x1: number, y1: number, tok: string | null): void {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) {
      for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) this.set(x, y, tok);
    }
  }

  symRect(x0: number, y0: number, x1: number, y1: number, tok: string | null): void {
    this.rect(x0, y0, x1, y1, tok);
    this.rect(23 - x1, y0, 23 - x0, y1, tok);
  }

  superellipse(cx: number, cy: number, rx: number, ry: number, p: number, tok: string): void {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = Math.abs(x - cx) / rx;
        const ny = Math.abs(y - cy) / ry;
        if (Math.pow(nx, p) + Math.pow(ny, p) <= 1) this.set(x, y, tok);
      }
    }
  }

  bodyOval(cx: number, cy: number, rx: number, ry: number, tok: string): void {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) this.onBody(x, y, tok);
      }
    }
  }

  circle(cx: number, cy: number, r: number, tok: string): void {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) this.set(x, y, tok);
      }
    }
  }

  drawArt(art: string[], ox: number, oy: number, map: Record<string, string>): void {
    art.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ') continue;
        const tok = map[ch];
        if (tok) this.set(ox + c, oy + r, tok);
      }
    });
  }

  outline(color = 'O'): void {
    const toAdd: number[] = [];
    for (let y = Y_MIN; y <= Y_MAX; y++) {
      for (let x = -3; x < GRID_W + 3; x++) {
        if (this.get(x, y) !== null) continue;
        if (
          this.get(x - 1, y) !== null ||
          this.get(x + 1, y) !== null ||
          this.get(x, y - 1) !== null ||
          this.get(x, y + 1) !== null
        ) {
          const i = this.idx(x, y);
          if (i >= 0) toAdd.push(i);
        }
      }
    }
    for (const i of toAdd) this.data[i] = color;
  }

  stampAt(layer: PixelBuffer, dx = 0, dy = 0): void {
    for (let y = Y_MIN; y <= Y_MAX; y++) {
      for (let x = X_MIN; x <= X_MAX; x++) {
        const t = layer.get(x, y);
        if (t !== null) this.set(x + dx, y + dy, t);
      }
    }
  }

  shifted(dx: number, dy: number): PixelBuffer {
    const dst = new PixelBuffer();
    for (let y = Y_MIN; y <= Y_MAX; y++) {
      for (let x = X_MIN; x <= X_MAX; x++) {
        const t = this.get(x, y);
        if (t !== null) dst.set(x + dx, y + dy, t);
      }
    }
    return dst;
  }

  applyOverrides(ov?: PixelOverrides): void {
    if (!ov) return;
    for (const key of Object.keys(ov)) {
      const [xs, ys] = key.split(',');
      const x = Number(xs);
      const y = Number(ys);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      const v = ov[key];
      this.set(x, y, v === '' ? null : v);
    }
  }

  toMatrix(yStart = 0, yEnd = 23): (string | null)[][] {
    const rows: (string | null)[][] = [];
    for (let y = yStart; y <= yEnd; y++) {
      const row: (string | null)[] = [];
      for (let x = 0; x < GRID_W; x++) row.push(this.get(x, y));
      rows.push(row);
    }
    return rows;
  }
}

export interface SpeciesMeta {
  label: string;
  visor: boolean;
  floating: boolean;
  beak: boolean;
  defaultMouth: MouthStyle;
  eyeC0: number;
  eyeY: number;
  hoverBase: number;
}

export const SPECIES_META: Record<string, SpeciesMeta> = {
  mochi: { label: 'Mochi-Bunny Bot', visor: false, floating: false, beak: false, defaultMouth: 'smile', eyeC0: 8, eyeY: 11, hoverBase: 0 },
  neko: { label: 'Cyber Neko-Bot', visor: false, floating: false, beak: false, defaultMouth: 'cat', eyeC0: 8, eyeY: 11, hoverBase: 0 },
  chick: { label: 'Chick Micro-Drone', visor: false, floating: false, beak: true, defaultMouth: 'beak', eyeC0: 7, eyeY: 10, hoverBase: 0 },
  bloop: { label: 'Cloud Ghost-Bot', visor: false, floating: true, beak: false, defaultMouth: 'smile', eyeC0: 8, eyeY: 11, hoverBase: -1 },
  mecha: { label: 'Office Mecha-Bot', visor: true, floating: false, beak: false, defaultMouth: 'smile', eyeC0: 8, eyeY: 11, hoverBase: 0 },
  tabby: { label: 'Tabby Cat', visor: false, floating: false, beak: false, defaultMouth: 'cat', eyeC0: 8, eyeY: 11, hoverBase: 0 },
  kitty: { label: 'Meadow Kitty', visor: false, floating: false, beak: false, defaultMouth: 'cat', eyeC0: 8, eyeY: 11, hoverBase: 0 },
  pup: { label: 'Golden Pup', visor: false, floating: false, beak: false, defaultMouth: 'smile', eyeC0: 8, eyeY: 11, hoverBase: 0 },
  lop: { label: 'Lop Bunny', visor: false, floating: false, beak: false, defaultMouth: 'smile', eyeC0: 8, eyeY: 11, hoverBase: 0 },
  panda: { label: 'Baby Panda', visor: false, floating: false, beak: false, defaultMouth: 'smile', eyeC0: 8, eyeY: 11, hoverBase: 0 },
};

export const ACCESSORY_LIST: { id: AccessoryId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'bow', label: 'Ribbon Bow' },
  { id: 'crown', label: 'Tiny Crown' },
  { id: 'halo', label: 'Angel Halo' },
  { id: 'glasses', label: 'Specs' },
  { id: 'flower', label: 'Daisy' },
];

export const VIEWBOX_Y_MIN = -4;
export const VIEWBOX_HEIGHT = 27;
export const VIEWBOX_Y_MAX = VIEWBOX_Y_MIN + VIEWBOX_HEIGHT - 1; // 22

function miniLayer(fn: (b: PixelBuffer) => void, outlined = true): PixelBuffer {
  const b = new PixelBuffer();
  fn(b);
  if (outlined) b.outline('O');
  return b;
}

const HEART_LAYER = miniLayer((b) => {
  b.drawArt(['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'], 0, 0, { R: 'R' });
});

/* ------------------------------ FEET / ARMS ------------------------------- */

function drawFeetRaw(buf: PixelBuffer, leg: LegPose, tok = 'B') {
  switch (leg) {
    case 'stand':
      buf.rect(6, 20, 9, 20, tok);
      buf.rect(14, 20, 17, 20, tok);
      break;
    case 'left':
      buf.rect(5, 19, 8, 19, tok);
      buf.rect(14, 20, 17, 20, tok);
      break;
    case 'right':
      buf.rect(6, 20, 9, 20, tok);
      buf.rect(15, 19, 18, 19, tok);
      break;
    case 'tuck':
      buf.rect(7, 19, 9, 19, tok);
      buf.rect(14, 19, 16, 19, tok);
      break;
    case 'sit':
      buf.rect(5, 20, 9, 20, tok);
      buf.rect(14, 20, 18, 20, tok);
      break;
  }
}

function drawArmRaw(buf: PixelBuffer, side: 'L' | 'R', pose: ArmPose, tok = 'B') {
  const put = (x: number, y: number) => buf.set(side === 'L' ? x : 23 - x, y, tok);
  const block = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y);
  };
  switch (pose) {
    case 'down':
      block(3, 15, 4, 16);
      break;
    case 'up':
      block(3, 10, 4, 13);
      block(4, 12, 5, 13);
      break;
    case 'out':
      block(2, 13, 4, 14);
      block(4, 14, 5, 14);
      break;
    case 'wave':
      block(4, 12, 5, 13);
      block(3, 10, 4, 11);
      block(2, 8, 3, 9);
      break;
    case 'hold':
      block(4, 15, 5, 17);
      break;
  }
}

function drawWingRaw(b: PixelBuffer, side: 'L' | 'R', pose: ArmPose) {
  const put = (x: number, y: number) => b.set(side === 'L' ? x : 23 - x, y, 'L');
  const box = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y);
  };
  switch (pose) {
    case 'down':
      box(3, 14, 4, 16);
      break;
    case 'up':
      box(2, 9, 4, 11);
      box(4, 10, 5, 11);
      break;
    case 'out':
      box(2, 12, 4, 13);
      break;
    case 'wave':
      box(2, 10, 3, 11);
      box(4, 11, 5, 12);
      break;
    case 'hold':
      box(4, 15, 5, 16);
      break;
  }
}

function applyBottomShade(b: PixelBuffer) {
  for (let x = 5; x <= 18; x++) {
    for (let y = 20; y >= 17; y--) {
      if (b.get(x, y) === 'B' && (b.get(x, y + 1) === 'O' || b.get(x, y + 1) === 'D')) {
        b.set(x, y, 'D');
        break;
      }
    }
  }
}


/* --------------------------- CUSTOM SPECIES ------------------------------- */

const CUSTOM_SPECIES = new Map<string, CustomSpeciesDef>();
export const BUILTIN_SPECIES = Object.keys(SPECIES_META);

const ART_TOKENS = new Set('BDHLACOWSGgYyRrTPFNE'.split(''));

/** Validate a custom species. Returns a list of problems (empty = valid). */
export function validateSpecies(def: Partial<CustomSpeciesDef>): string[] {
  if (!def || typeof def !== 'object') return ['species must be an object'];
  const errs: string[] = [];
  if (def.nativeFacing !== undefined && def.nativeFacing !== 1 && def.nativeFacing !== -1) errs.push('nativeFacing must be 1 or -1');
  if (def.groundRow !== undefined && (!Number.isInteger(def.groundRow) || def.groundRow < -4 || def.groundRow > 23)) errs.push('groundRow must be an integer from -4 to 23');
  if (!def.id || typeof def.id !== 'string' || !/^[a-z0-9_-]{2,32}$/.test(def.id)) errs.push('id must be 2-32 chars of a-z 0-9 _ -');
  if (def.id && BUILTIN_SPECIES.includes(def.id)) errs.push(`id "${def.id}" is a built-in species`);
  const check = (rows: unknown, name: string) => {
    if (rows === undefined) return;
    if (!Array.isArray(rows) || rows.length === 0 || rows.length > 24) {
      errs.push(`${name} must be 1-24 rows`);
      return;
    }
    rows.forEach((r, i) => {
      if (typeof r !== 'string' || r.length > 24) errs.push(`${name}[${i}] must be a string of at most 24 chars`);
      else for (const ch of r) if (ch !== '.' && ch !== ' ' && !ART_TOKENS.has(ch)) errs.push(`${name}[${i}] has unknown token "${ch}"`);
    });
  };
  if (!def.art) errs.push('art is required');
  check(def.art, 'art');
  check(def.artUp, 'artUp');
  check(def.artDroop, 'artDroop');
  if (def.pixelArt !== undefined) {
    const art = def.pixelArt;
    if (!art || typeof art !== 'object' || !art.palette || typeof art.palette !== 'object' || Array.isArray(art.palette)) {
      errs.push('pixelArt.palette must be a token-to-hex-colour object');
    } else {
      for (const [token, color] of Object.entries(art.palette)) {
        if (token.length !== 1 || token === '.' || token === ' ' || !/^#[0-9a-f]{6}$/i.test(color))
          errs.push('pixelArt.palette needs single-character tokens and six-digit hex colours');
      }
      if (art.paletteSlots !== undefined) {
        if (!art.paletteSlots || typeof art.paletteSlots !== 'object' || Array.isArray(art.paletteSlots))
          errs.push('pixelArt.paletteSlots must map source tokens to pet palette slots');
        else for (const [token, slot] of Object.entries(art.paletteSlots)) {
          if (!Object.prototype.hasOwnProperty.call(art.palette, token) || !['body', 'belly', 'accent', 'cheek'].includes(slot))
            errs.push('pixelArt.paletteSlots has an unknown token or palette slot');
        }
      }
      if (!art.animations || typeof art.animations !== 'object' || Array.isArray(art.animations) || !art.animations.idle)
        errs.push('pixelArt.animations must include idle');
      else for (const [id, animation] of Object.entries(art.animations)) {
        if (!animation || !Number.isFinite(animation.fps) || animation.fps < 1 || animation.fps > 16 || typeof animation.loop !== 'boolean')
          errs.push(`pixelArt.animations.${id} needs fps (1-16) and loop`);
        if (!Array.isArray(animation?.frames) || !animation.frames.length || animation.frames.length > 64) {
          errs.push(`pixelArt.animations.${id} needs 1-64 frames`);
          continue;
        }
        for (const rows of animation.frames) {
          if (!Array.isArray(rows) || !rows.length || rows.length > 24) {
            errs.push(`pixelArt.animations.${id} frames need 1-24 rows`);
            continue;
          }
          for (const row of rows) {
            if (typeof row !== 'string' || row.length > 24 || [...row].some((token) => token !== '.' && token !== ' ' && !Object.prototype.hasOwnProperty.call(art.palette, token)))
              errs.push(`pixelArt.animations.${id} has an invalid row or undefined colour token`);
          }
        }
      }
    }
  }
  return errs;
}

/** Semantic body fallbacks. Effects/props remain those of the selected action. */
const BODY_FALLBACKS: Record<string, string[]> = {
  run: ['walk'], love: ['happy'], wave: ['happy'], dance: ['happy'],
  jump: ['happy'], sad: ['sleep'], grumpy: ['idle'],
  working: ['idle'], typing: ['idle'], think: ['idle'],
  eat: ['idle'], play: ['happy'],
};

export function getSpeciesAnimationIds(species: PetSpecies): string[] {
  return Object.keys(CUSTOM_SPECIES.get(species)?.pixelArt?.animations ?? {});
}

/** Pick real authored art rather than an unsupported personality pose in roster previews. */
export function getSpeciesPreviewAction(species: PetSpecies, preferred = 'idle'): string {
  const ids = getSpeciesAnimationIds(species);
  if (!ids.length || ids.includes(preferred)) return preferred;
  return BODY_FALLBACKS[preferred]?.find((id) => ids.includes(id)) ?? 'idle';
}

export function getSpeciesActionInfo(species: PetSpecies, action: ActionDef): {
  kind: 'authored' | 'adapted' | 'procedural' | 'custom'; actionId: string;
} {
  if (action.animationSource) return action.animationSource;
  // Explicit frame art belongs to the action, not to the preview model's species.
  if (action.frames.some((frame) => frame.sprite)) return { kind: 'custom', actionId: action.id };
  const ids = getSpeciesAnimationIds(species);
  if (!ids.length) return { kind: action.category === 'custom' ? 'custom' : 'procedural', actionId: action.id };
  return { kind: ids.includes(action.id) ? 'authored' : 'adapted', actionId: getSpeciesPreviewAction(species, action.id) };
}

/** Keep authored bodies alive during generic moves too. Native actions use their exact
 * frames/timing; adapted actions combine a semantic body cycle with original effects,
 * props, paint and movement. Explicit sprite remixes are never replaced. */
export function resolveSpeciesAction(species: PetSpecies, action: ActionDef): ActionDef {
  if (action.frames.some((frame) => frame.sprite)) return action;
  const art = CUSTOM_SPECIES.get(species)?.pixelArt;
  if (!art) return action;
  const info = getSpeciesActionInfo(species, action);
  const animation = art.animations[info.actionId];
  if (!animation) return action;
  const native = info.kind === 'authored';
  const effects = action.frames.length ? action.frames : [{ id: 'fallback' }];
  // A common-multiple cycle preserves every authored and effect frame (bounded to 64).
  const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
  const count = native ? animation.frames.length : Math.min(64,
    animation.frames.length * effects.length / gcd(animation.frames.length, effects.length));
  return {
    ...action,
    animationSource: { kind: native ? 'authored' : 'adapted', actionId: info.actionId },
    fps: native ? animation.fps : action.id === 'run'
      ? Math.min(16, animation.fps * 1.5)
      : Math.min(8, Math.max(animation.fps, Math.min(action.fps, 6))),
    loop: native ? animation.loop : action.loop,
    frames: Array.from({ length: count }, (_, index) => ({
      ...(native ? {} : effects[index % effects.length]),
      id: `${action.id}-${index + 1}`,
      sprite: { rows: animation.frames[index % animation.frames.length], palette: art.palette, paletteSlots: art.paletteSlots },
    })),
  };
}

function buildPixelArtLocal(art: PixelArtFrame): PixelBuffer {
  const buffer = new PixelBuffer();
  if (!art || !Array.isArray(art.rows) || !art.palette || typeof art.palette !== 'object') return buffer;
  art.rows.slice(0, 24).forEach((row, y) => {
    if (typeof row !== 'string') return;
    for (let x = 0; x < Math.min(row.length, GRID_W); x++) {
      const color = art.palette[row[x]];
      if (color && /^#[0-9a-f]{6}$/i.test(color)) {
        const slot = art.paletteSlots?.[row[x]];
        const token = slot && ({ body: 'B', belly: 'L', accent: 'A', cheek: 'C' } as const)[slot];
        buffer.set(x, y, token ?? color);
      }
    }
  });
  return buffer;
}

/** Register (or replace) a custom species so pets can use it as `species`. Throws if invalid. */
export function defineSpecies(def: CustomSpeciesDef): CustomSpeciesDef {
  const errs = validateSpecies(def);
  if (errs.length) throw new Error(`Invalid species: ${errs.join('; ')}`);
  geometryCache.delete(def.id);
  const clean: CustomSpeciesDef = { ...def, label: def.label || def.id };
  CUSTOM_SPECIES.set(def.id, clean);
  SPECIES_META[def.id] = {
    label: clean.label,
    visor: false,
    floating: !!def.floating,
    beak: false,
    defaultMouth: def.defaultMouth ?? 'smile',
    eyeC0: def.eyeC0 ?? 8,
    eyeY: def.eyeY ?? 11,
    hoverBase: def.floating ? -1 : 0,
  };
  return clean;
}

export function getCustomSpecies(): CustomSpeciesDef[] {
  return Array.from(CUSTOM_SPECIES.values());
}

export function removeSpecies(id: string) {
  geometryCache.delete(id);
  if (CUSTOM_SPECIES.delete(id)) delete SPECIES_META[id];
}

/** Unknown species fall back to 'mochi' so a pet never fails to render. */
export function resolveSpecies(species: string): PetSpecies {
  return SPECIES_META[species] ? species : 'mochi';
}

function buildCustomLocal(def: CustomSpeciesDef, earMood: EarMood, leg: LegPose, armL: ArmPose, armR: ArmPose): PixelBuffer {
  if (def.pixelArt) return buildPixelArtLocal({
    rows: def.pixelArt.animations.idle.frames[0],
    palette: def.pixelArt.palette,
    paletteSlots: def.pixelArt.paletteSlots,
  });
  const b = new PixelBuffer();
  const rows = (earMood === 'up' && def.artUp) || (earMood === 'droop' && def.artDroop) || def.art;
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length && x < GRID_W; x++) {
      const ch = row[x];
      if (ch !== '.' && ch !== ' ') b.set(x, y, ch);
    }
  });
  const limbs = def.limbs ?? 'arms+legs';
  if (limbs === 'arms+legs' || limbs === 'legs') drawFeetRaw(b, leg, 'B');
  if (limbs === 'arms+legs' || limbs === 'arms') {
    drawArmRaw(b, 'L', armL, 'B');
    drawArmRaw(b, 'R', armR, 'B');
  }
  if (def.autoOutline !== false) b.outline('O');
  applyBottomShade(b);
  return b;
}

/* ------------------------------- SPECIES ---------------------------------- */

function buildSpeciesLocal(
  species: PetSpecies,
  earMood: EarMood,
  leg: LegPose,
  armL: ArmPose,
  armR: ArmPose,
  tick: number,
): PixelBuffer {
  const custom = CUSTOM_SPECIES.get(species);
  if (custom) return buildCustomLocal(custom, earMood, leg, armL, armR);
  const b = new PixelBuffer();

  if (species === 'mochi') {
    b.circle(18.5, 16.5, 1.7, 'B');

    if (earMood === 'droop') {
      // Sad sleepy lop ears hanging down along cheeks
      b.symRect(3, 8, 8, 11, 'B');
      b.symRect(2, 10, 4, 15, 'B');
    } else {
      const dyEar = earMood === 'up' ? -1 : 0;
      b.symRect(5, 4 + dyEar, 8, 10, 'B');
      b.symRect(6, 3 + dyEar, 7, 4 + dyEar, 'B');
    }

    b.superellipse(11.5, 14.5, 7.2, 5.3, 2.5, 'B');
    drawFeetRaw(b, leg, 'B');
    drawArmRaw(b, 'L', armL, 'B');
    drawArmRaw(b, 'R', armR, 'B');
    b.outline('O');
    applyBottomShade(b);

    if (earMood === 'droop') {
      for (let y = 11; y <= 14; y++) b.symBody(3, y, 'A');
    } else {
      const dyEar = earMood === 'up' ? -1 : 0;
      for (let y = 5 + dyEar; y <= 8 + dyEar; y++) {
        b.symBody(6, y, 'A');
        b.symBody(7, y, 'A');
      }
    }

    b.bodyOval(11.5, 18.0, 3.8, 2.0, 'L');
    return b;
  }

  if (species === 'neko') {
    // Cute curled kitty tail rising on right hip
    const tw = tick % 2 === 0 ? 0 : 1;
    b.rect(17, 15, 20, 18, 'B');
    b.rect(19, 10, 21, 16, 'B');
    b.rect(18, 9, 20, 11, 'B');

    if (earMood === 'droop') {
      b.symRect(4, 8, 8, 11, 'B');
      b.symRect(2, 9, 5, 10, 'B');
    } else {
      const dyEar = earMood === 'up' ? -1 : 0;
      const rows: [number, number, number][] = [
        [4, 5, 6], [5, 5, 7], [6, 5, 8], [7, 5, 9], [8, 5, 10], [9, 5, 11],
      ];
      for (const [y, x0, x1] of rows) b.symRect(x0, y + dyEar, x1, y + dyEar, 'B');
    }

    b.superellipse(11.5, 14.5, 6.8, 5.3, 2.6, 'B');
    drawFeetRaw(b, leg, 'B');
    drawArmRaw(b, 'L', armL, 'B');
    drawArmRaw(b, 'R', armR, 'B');
    b.outline('O');
    applyBottomShade(b);

    if (earMood === 'droop') {
      for (const x of [4, 5, 6]) b.symBody(x, 9, 'A');
    } else {
      const dyEar = earMood === 'up' ? -1 : 0;
      for (const [x, y] of [[6, 6], [6, 7], [7, 7], [6, 8], [7, 8]]) {
        b.symBody(x, y + dyEar, 'A');
      }
    }

    // Pink tail tip at top of tail (above down-arm height)
    for (const [tx, ty] of [[19, 10], [20, 10], [19, 11], [20, 11], [18, 10]]) {
      b.onBody(tx, ty, 'A');
    }
    void tw;

    b.bodyOval(11.5, 18.6, 3.5, 2.0, 'L');
    for (let x = 7; x <= 16; x++) b.onFill(x, 16, 'A');
    b.set(11, 17, 'Y');
    b.set(12, 17, 'Y');
    return b;
  }

  if (species === 'chick') {
    b.superellipse(11.5, 14, 6.9, 5.2, 2.1, 'B');
    b.rect(17, 13, 19, 15, 'B');

    drawWingRaw(b, 'L', armL);
    drawWingRaw(b, 'R', armR);

    b.outline('O');
    applyBottomShade(b);

    const spr = new PixelBuffer();
    spr.symSet(11, 6, 'F');
    spr.symSet(11, 7, 'F');
    spr.symSet(11, 8, 'F');
    spr.symSet(9, 5, 'F');
    spr.symSet(10, 5, 'F');
    spr.symSet(8, 6, 'F');
    spr.symSet(9, 6, 'F');
    spr.symSet(10, 6, 'F');
    spr.outline('O');
    b.stampAt(spr, 0, 0);

    const feet = miniLayer((fb) => {
      if (leg === 'left') {
        fb.rect(6, 20, 9, 20, 'A');
        fb.rect(14, 19, 17, 19, 'A');
      } else if (leg === 'right') {
        fb.rect(6, 19, 9, 19, 'A');
        fb.rect(14, 20, 17, 20, 'A');
      } else if (leg === 'tuck') {
        fb.rect(7, 19, 9, 19, 'A');
        fb.rect(14, 19, 16, 19, 'A');
      } else {
        fb.rect(6, 20, 9, 20, 'A');
        fb.rect(14, 20, 17, 20, 'A');
      }
    }, true);
    b.stampAt(feet, 0, 0);

    b.bodyOval(11.5, 17.4, 3.0, 1.4, 'L');
    return b;
  }

  if (species === 'bloop') {
    b.superellipse(11.5, 13.6, 6.6, 4.8, 2.4, 'B');
    b.rect(6, 14, 17, 17, 'B');
    b.symRect(6, 18, 8, 18, 'B');
    b.rect(11, 18, 12, 18, 'B');

    drawArmRaw(b, 'L', armL, 'B');
    drawArmRaw(b, 'R', armR, 'B');

    b.outline('O');
    applyBottomShade(b);

    // Soft icy belly sheen (drawn before face & before droplet)
    b.bodyOval(11.5, 15.8, 3.6, 1.5, 'L');

    // Small cute water droplet curl on forehead (compact, 3 tall!)
    const drop = new PixelBuffer();
    drop.symSet(11, 4, 'A');
    drop.rect(10, 5, 13, 6, 'A');
    drop.symRect(11, 7, 12, 7, 'A');
    drop.outline('O');
    b.stampAt(drop, 0, 0);
    return b;
  }

  if (species === 'tabby') {
    // Striped tail curling up on the right
    b.rect(17, 15, 20, 17, 'B');
    b.rect(19, 10, 20, 15, 'B');
    if (earMood === 'droop') {
      b.symRect(4, 8, 8, 11, 'B');
      b.symRect(2, 9, 5, 10, 'B');
    } else {
      const dyEar = earMood === 'up' ? -1 : 0;
      const rows: [number, number, number][] = [[4, 5, 5], [5, 5, 6], [6, 5, 7], [7, 5, 8], [8, 5, 9], [9, 5, 10]];
      for (const [y, x0, x1] of rows) b.symRect(x0, y + dyEar, x1, y + dyEar, 'B');
    }
    b.superellipse(11.5, 14.5, 7.0, 5.3, 2.6, 'B');
    drawFeetRaw(b, leg, 'B');
    drawArmRaw(b, 'L', armL, 'B');
    drawArmRaw(b, 'R', armR, 'B');
    b.outline('O');
    applyBottomShade(b);
    if (earMood !== 'droop') {
      const dyEar = earMood === 'up' ? -1 : 0;
      for (const [x, y] of [[6, 7], [6, 8], [7, 8]]) b.symBody(x, y + dyEar, 'A');
    }
    // Forehead tabby stripes + tail rings
    for (const [x, y] of [[11, 9], [12, 9], [11, 10], [12, 10], [9, 10], [14, 10]]) b.onBody(x, y, 'D');
    for (const [x, y] of [[19, 11], [20, 11], [19, 13], [20, 13], [17, 16], [18, 16]]) b.onBody(x, y, 'D');
    b.bodyOval(11.5, 18.4, 3.6, 2.0, 'L');
    return b;
  }

  if (species === 'kitty') {
    // Chubby meadow kitty with a fluffy tail puff
    b.circle(19, 17, 1.9, 'B');
    if (earMood === 'droop') {
      b.symRect(4, 8, 8, 10, 'B');
      b.symRect(3, 9, 4, 11, 'B');
    } else {
      const dyEar = earMood === 'up' ? -1 : 0;
      const rows: [number, number, number][] = [[5, 5, 6], [6, 5, 7], [7, 5, 8], [8, 4, 9], [9, 4, 10]];
      for (const [y, x0, x1] of rows) b.symRect(x0, y + dyEar, x1, y + dyEar, 'B');
    }
    b.superellipse(11.5, 14.8, 7.4, 5.4, 2.3, 'B');
    // cheek fluff
    b.symSet(3, 15, 'B');
    b.symSet(3, 13, 'B');
    drawFeetRaw(b, leg, 'B');
    drawArmRaw(b, 'L', armL, 'B');
    drawArmRaw(b, 'R', armR, 'B');
    b.outline('O');
    applyBottomShade(b);
    if (earMood !== 'droop') {
      const dyEar = earMood === 'up' ? -1 : 0;
      for (const [x, y] of [[6, 7], [6, 8], [7, 8], [6, 9]]) b.symBody(x, y + dyEar, 'A');
    }
    // single forehead mark
    for (const [x, y] of [[11, 9], [12, 9], [11, 10]]) b.onBody(x, y, 'D');
    // cream muzzle + belly
    b.bodyOval(11.5, 15.4, 2.4, 1.0, 'L');
    b.bodyOval(11.5, 18.6, 3.4, 1.8, 'L');
    return b;
  }

  if (species === 'pup') {
    // Wagging tail
    const wag = tick % 2;
    b.rect(18, 15 - wag, 20, 16 - wag, 'B');
    b.superellipse(11.5, 14.4, 7.0, 5.4, 2.5, 'B');
    // Floppy ears hanging down the sides (lift a little when happy)
    const lift = earMood === 'up' ? -1 : earMood === 'droop' ? 1 : 0;
    b.symRect(2, 8 + lift, 5, 14 + lift, 'B');
    b.symRect(3, 7 + lift, 6, 8 + lift, 'B');
    drawFeetRaw(b, leg, 'B');
    drawArmRaw(b, 'L', armL, 'B');
    drawArmRaw(b, 'R', armR, 'B');
    b.outline('O');
    applyBottomShade(b);
    for (let y = 8 + lift; y <= 14 + lift; y++) {
      for (const x of [2, 3, 4, 5]) b.symBody(x, y, 'A');
    }
    for (const x of [3, 4, 5, 6]) b.symBody(x, 7 + lift, 'A');
    // eye spot
    for (const [x, y] of [[14, 9], [15, 9], [16, 9], [15, 10], [16, 10]]) b.onBody(x, y, 'A');
    // snout + belly
    b.bodyOval(11.5, 15.2, 2.8, 1.2, 'L');
    b.bodyOval(11.5, 18.4, 3.5, 1.9, 'L');
    return b;
  }

  if (species === 'lop') {
    // Fluffy cotton tail
    b.circle(18.8, 17, 1.6, 'B');
    if (earMood === 'droop') {
      // Long ears flop down beside the face
      b.symRect(4, 7, 7, 9, 'B');
      b.symRect(2, 9, 4, 17, 'B');
    } else {
      const dyEar = earMood === 'up' ? -1 : 0;
      b.symRect(6, 1 + dyEar, 8, 10, 'B');
      b.symRect(7, 0 + dyEar, 7, 0 + dyEar, 'B');
    }
    b.superellipse(11.5, 14.6, 6.9, 5.2, 2.5, 'B');
    drawFeetRaw(b, leg, 'B');
    drawArmRaw(b, 'L', armL, 'B');
    drawArmRaw(b, 'R', armR, 'B');
    b.outline('O');
    applyBottomShade(b);
    if (earMood === 'droop') {
      for (let y = 10; y <= 16; y++) b.symBody(3, y, 'A');
    } else {
      const dyEar = earMood === 'up' ? -1 : 0;
      for (let y = 2 + dyEar; y <= 8 + dyEar; y++) b.symBody(7, y, 'A');
    }
    b.bodyOval(11.5, 18.2, 3.4, 1.9, 'L');
    return b;
  }

  if (species === 'panda') {
    // Round ears
    const dyEar = earMood === 'up' ? -1 : earMood === 'droop' ? 1 : 0;
    b.symRect(4, 6 + dyEar, 7, 9 + dyEar, 'B');
    b.symRect(5, 5 + dyEar, 6, 5 + dyEar, 'B');
    b.superellipse(11.5, 14.5, 7.2, 5.4, 2.4, 'B');
    drawFeetRaw(b, leg, 'B');
    drawArmRaw(b, 'L', armL, 'B');
    drawArmRaw(b, 'R', armR, 'B');
    b.outline('O');
    applyBottomShade(b);
    // Dark ears, limbs and eye patches use the accent color
    for (let y = 3; y <= 8 + dyEar; y++) for (let x = 3; x <= 8; x++) b.symBody(x, y, 'A');
    const limbs = new PixelBuffer();
    drawFeetRaw(limbs, leg, 'B');
    drawArmRaw(limbs, 'L', armL, 'B');
    drawArmRaw(limbs, 'R', armR, 'B');
    for (let y = 0; y <= 22; y++) for (let x = 0; x <= 23; x++) if (limbs.get(x, y)) b.onBody(x, y, 'A');
    for (let y = 10; y <= 14; y++) {
      for (let x = 7; x <= 10; x++) {
        if ((x === 7 || x === 10) && (y === 10 || y === 14)) continue;
        b.symBody(x, y, 'A');
      }
    }
    b.bodyOval(11.5, 18.0, 3.4, 1.8, 'L');
    return b;
  }

  // mecha (Dot)
  b.superellipse(11.5, 13.5, 7, 6, 4.5, 'B');
  b.rect(11, 5, 12, 9, 'g');
  b.symRect(3, 12, 4, 15, 'G');

  drawFeetRaw(b, leg, 'g');
  drawArmRaw(b, 'L', armL, 'B');
  drawArmRaw(b, 'R', armR, 'B');

  b.outline('O');
  applyBottomShade(b);

  for (let y = 14; y <= 15; y++) {
    for (const x of [3, 4, 19, 20]) if (b.get(x, y) === 'G') b.set(x, y, 'g');
  }

  const bulb = miniLayer((bb) => {
    bb.drawArt(['.LL.', 'LLLL', '.LL.'], 0, 0, { L: 'L' });
  }, true);
  b.stampAt(bulb, 10, 1);

  for (let y = 10; y <= 17; y++) {
    for (let x = 7; x <= 16; x++) {
      if ((x === 7 || x === 16) && (y === 10 || y === 17)) continue;
      b.set(x, y, 'S');
    }
  }

  const tie = miniLayer((tb) => {
    tb.rect(0, 0, 1, 1, 'A');
  }, true);
  b.stampAt(tie, 11, 18);
  return b;
}

/* --------------------------------- FACE ----------------------------------- */

function drawFace(
  local: PixelBuffer,
  species: PetSpecies,
  eyeStyle: EyeStyle,
  mouthStyle: MouthStyle,
  blink: boolean,
  look?: { dx: number; dy: number },
) {
  const meta = SPECIES_META[species];
  const visor = meta.visor;
  const darkEyes = species === 'panda';
  const fg = visor ? 'L' : darkEyes ? 'W' : 'E';
  const notch = visor ? 'S' : darkEyes ? 'E' : 'W';
  const c0 = meta.eyeC0 + (look?.dx ?? 0);
  const c1 = c0 + 1;
  const ey = meta.eyeY + (look?.dy ?? 0);
  const sym = (x: number, y: number, tok: string) => local.symSet(x, y, tok);

  const effEye = blink && (eyeStyle === 'normal' || eyeStyle === 'wide') ? 'closed' : eyeStyle;

  if (!visor) {
    for (let y = ey + 2; y <= ey + 3; y++) {
      for (let x = c0 - 2; x <= c0 - 1; x++) local.symBody(x, y, 'C');
    }
  } else {
    local.set(7, 14, 'A');
    local.set(16, 14, 'A');
    local.set(7, 15, 'A');
    local.set(16, 15, 'A');
  }

  const drawEyeNormalPair = (wStyle: 'normal' | 'wide') => {
    local.rect(c0, ey, c1, ey + 2, fg);
    local.rect(23 - c1, ey, 23 - c0, ey + 2, fg);
    local.set(c0, ey, notch);
    local.set(23 - c0, ey, notch);
    if (wStyle === 'wide') {
      local.set(c1, ey + 2, notch);
      local.set(23 - c1, ey + 2, notch);
    }
  };

  if (effEye === 'heart') {
    local.stampAt(HEART_LAYER, c0 - 2, ey - 1);
    local.stampAt(HEART_LAYER, 23 - (c0 - 2) - 5 + 1, ey - 1);
  } else if (effEye === 'wink') {
    local.rect(c0, ey, c1, ey + 2, fg);
    local.set(c0, ey, notch);
    local.set(23 - (c0 - 1), ey + 1, fg);
    local.set(23 - c0, ey, fg);
    local.set(23 - c1, ey + 1, fg);
  } else {
    switch (effEye) {
      case 'normal':
        drawEyeNormalPair('normal');
        break;
      case 'wide':
        drawEyeNormalPair('wide');
        break;
      case 'happy':
        sym(c0 - 1, ey + 1, fg);
        sym(c0, ey, fg);
        sym(c1, ey + 1, fg);
        break;
      case 'closed':
        sym(c0 - 1, ey + 1, fg);
        sym(c0, ey + 1, fg);
        sym(c1, ey + 1, fg);
        break;
      case 'sad':
        drawEyeNormalPair('wide');
        local.set(c0, ey + 3, 'T');
        local.set(23 - c0, ey + 3, 'T');
        break;
      case 'focus':
        local.rect(c0, ey + 1, c1, ey + 2, fg);
        local.rect(23 - c1, ey + 1, 23 - c0, ey + 2, fg);
        break;
    }
  }

  if (meta.beak) {
    drawBeak(local, mouthStyle);
  } else {
    const my = 14;
    // eslint-disable-next-line @typescript-eslint/no-shadow
    const fg = visor ? 'L' : 'E';
    switch (mouthStyle) {
      case 'smile':
        sym(10, my, fg);
        sym(11, my + 1, fg);
        break;
      case 'cat':
        sym(9, my, fg);
        sym(10, my + 1, fg);
        sym(11, my, fg);
        break;
      case 'open':
        if (visor) {
          for (let y = my; y <= my + 2; y++) {
            for (let x = 10; x <= 13; x++) {
              local.set(x, y, x === 10 || x === 13 || y === my || y === my + 2 ? 'L' : 'S');
            }
          }
        } else {
          for (let y = my; y <= my + 2; y++) {
            sym(10, y, 'E');
            sym(11, y, 'E');
          }
          local.set(11, my + 2, 'C');
          local.set(12, my + 2, 'C');
        }
        break;
      case 'o':
        sym(11, my, fg);
        sym(11, my + 1, fg);
        break;
      case 'sad':
        sym(10, my + 1, fg);
        sym(11, my, fg);
        break;
      case 'flat':
        sym(11, my, fg);
        break;
      case 'yum':
        if (visor) {
          for (let x = 10; x <= 13; x++) local.set(x, my, 'L');
          local.set(11, my + 1, 'L');
          local.set(12, my + 1, 'L');
        } else {
          sym(10, my, 'E');
          sym(11, my, 'E');
          local.set(11, my + 1, 'C');
          local.set(12, my + 1, 'C');
        }
        break;
      case 'beak':
        sym(11, my, 'R');
        break;
    }
  }
}

function drawBeak(local: PixelBuffer, mouth: MouthStyle) {
  if (mouth === 'open' || mouth === 'yum' || mouth === 'o') {
    const openLayer = miniLayer((b) => {
      b.rect(0, 0, 3, 0, 'A');
      b.rect(1, 1, 2, 1, 'E');
      b.rect(1, 2, 2, 2, 'A');
    }, true);
    local.stampAt(openLayer, 10, 13);
  } else if (mouth === 'sad' || mouth === 'flat') {
    const sadLayer = miniLayer((b) => {
      b.rect(0, 0, 1, 1, 'A');
    }, true);
    local.stampAt(sadLayer, 11, 14);
  } else {
    const closedLayer = miniLayer((b) => {
      b.rect(1, 0, 2, 0, 'A');
      b.rect(0, 1, 3, 1, 'A');
    }, true);
    local.stampAt(closedLayer, 10, 13);
  }
}

/* --------------------------- HAT & ACCESSORIES ---------------------------- */

function drawHardHat(local: PixelBuffer) {
  const hat = miniLayer((b) => {
    b.rect(9, 5, 14, 8, 'Y');
    b.rect(7, 7, 16, 8, 'Y');
    b.rect(8, 6, 15, 6, 'Y');
    b.rect(4, 9, 19, 9, 'Y');
  }, true);
  local.stampAt(hat, 0, 0);
  for (let y = 5; y <= 8; y++) {
    for (const x of [11, 12]) {
      if (local.get(x, y) === 'Y') local.set(x, y, 'y');
    }
  }
}

const BOW_ART = ['AA.K.AA', 'AAAKAAA', 'AA.K.AA', '.A...A.'];
const BOW_MAP: Record<string, string> = { A: 'A', K: 'L' };

function drawAccessory(local: PixelBuffer, accessory: AccessoryId, species: PetSpecies) {
  if (accessory === 'none' || accessory === 'glasses') return;
  const isMecha = species === 'mecha';
  const isMochi = species === 'mochi';

  switch (accessory) {
    case 'bow': {
      const bow = miniLayer((b) => {
        b.drawArt(BOW_ART, 0, 0, BOW_MAP);
      }, true);
      const oy = isMochi ? 5 : isMecha ? 7 : species === 'bloop' ? 5 : species === 'chick' ? 6 : 6;
      const ox = isMochi ? 13 : 12;
      local.stampAt(bow, ox, oy);
      break;
    }
    case 'crown': {
      const crown = miniLayer((b) => {
        b.drawArt(['Y..Y..Y', 'YY.Y.YY', 'YYYYYYY', 'YYYRYYY'], 0, 0, { Y: 'Y', R: 'R' });
      }, true);
      const oy = isMochi ? 5 : species === 'chick' ? 3 : isMecha ? 5 : 3;
      local.stampAt(crown, 8, oy);
      break;
    }
    case 'halo': {
      // Clean glowing gold halo ring without heavy outline (floats above ears/sprout!)
      const hy = isMochi ? -3 : isMecha ? -1 : species === 'chick' ? -1 : 0;
      // Top arc
      local.rect(8, hy, 15, hy, 'Y');
      // Sides
      local.set(7, hy + 1, 'Y');
      local.set(16, hy + 1, 'Y');
      // Bottom arc (only drawn on background or below head so it sits cleanly on head)
      local.rect(8, hy + 2, 15, hy + 2, 'Y');
      local.set(7, hy + 2, 'Y');
      local.set(16, hy + 2, 'Y');
      break;
    }
    case 'flower': {
      const fl = miniLayer((b) => {
        b.drawArt(['..W..', '.WWW.', 'WWYWW', '.WWW.', '..W..'], 0, 0, { W: 'W', Y: 'Y' });
      }, true);
      const ox = species === 'chick' ? 16 : 2;
      const oy = isMochi ? 5 : species === 'chick' ? 8 : 7;
      local.stampAt(fl, ox, oy);
      break;
    }
  }
}

function drawGlassesInto(target: PixelBuffer, species: PetSpecies) {
  const meta = SPECIES_META[species];
  const tok = meta.visor ? 'W' : 'N';
  const c0 = meta.eyeC0;
  const ey = meta.eyeY;

  for (let y = ey - 1; y <= ey + 3; y++) {
    target.set(c0 - 1, y, tok);
    target.set(c0 + 2, y, tok);
    target.set(23 - (c0 - 1), y, tok);
    target.set(23 - (c0 + 2), y, tok);
  }
  for (let x = c0 - 1; x <= c0 + 2; x++) {
    target.set(x, ey - 1, tok);
    target.set(x, ey + 3, tok);
    target.set(23 - x, ey - 1, tok);
    target.set(23 - x, ey + 3, tok);
  }
  for (let x = c0 + 3; x <= 23 - (c0 + 3); x++) target.set(x, ey + 1, tok);
}

/* -------------------------------- PROPS ----------------------------------- */

const gripPawLayer = miniLayer((b) => {
  b.rect(0, 0, 1, 1, 'B');
}, true);

function drawHeldProp(out: PixelBuffer, prop: PropType, dx: number, dy: number, tick: number, frame: FrameSpec) {
  if (prop === 'none') return;

  const stampProp = (drawFn: (b: PixelBuffer) => void) => {
    out.stampAt(miniLayer(drawFn, true), dx, dy);
  };
  const drawPaws = (leftX: number, rightX: number, y: number) => {
    out.stampAt(gripPawLayer, leftX + dx, y + dy);
    out.stampAt(gripPawLayer, rightX + dx, y + dy);
  };

  switch (prop) {
    case 'laptop': {
      stampProp((b) => {
        b.rect(7, 18, 16, 22, 'G');
      });
      for (let x = 7; x <= 16; x++) {
        if (out.get(x + dx, 18 + dy) === 'G') out.set(x + dx, 18 + dy, 'A');
      }
      for (let y = 19; y <= 21; y++) {
        for (let x = 8; x <= 15; x++) {
          if (out.get(x + dx, y + dy) !== 'O') out.set(x + dx, y + dy, 'S');
        }
      }
      const shift = tick % 3;
      for (const cx of [8 + shift, 10 + shift, 12]) {
        if (cx >= 9 && cx <= 15) out.set(cx + dx, 19 + dy, 'F');
      }
      out.set(8 + dx, 19 + dy, 'Y');
      const shift2 = tick % 2;
      for (const cx of [9 + shift2, 12 + shift2]) {
        if (cx >= 8 && cx <= 15) out.set(cx + dx, 20 + dy, 'F');
      }
      const tap = tick % 2;
      out.stampAt(gripPawLayer, 5 + dx, 19 + tap + dy);
      out.stampAt(gripPawLayer, 16 + dx, 20 - tap + dy);
      break;
    }

    case 'hammer': {
      const raised = frame.armR === 'up';
      if (raised) {
        // Hammer handle aligned directly with raised right arm (x=19,20)
        stampProp((b) => {
          b.rect(19, 6, 20, 13, 'N');
          b.rect(17, 3, 22, 5, 'G');
        });
        for (let x = 18; x <= 21; x++) {
          if (out.get(x + dx, 5 + dy) === 'G') out.set(x + dx, 5 + dy, 'g');
        }
        drawPaws(19, 19, 11); // paw grips handle (draw left & right? Draw single right paw below)
      } else {
        stampProp((b) => {
          b.rect(18, 13, 20, 15, 'N');
          b.rect(20, 11, 22, 16, 'G');
        });
        drawPaws(18, 18, 14);
      }
      break;
    }

    case 'coffee': {
      stampProp((b) => {
        // Chunky cute white mug with little handle on right
        b.rect(9, 16, 15, 21, 'W');
        b.rect(16, 17, 17, 20, 'W');
      });
      // Coffee surface (brown top row)
      for (let x = 10; x <= 14; x++) {
        if (out.get(x + dx, 16 + dy) !== 'O') out.set(x + dx, 16 + dy, 'N');
      }
      // Tiny pink heart print on mug front!
      const mugHeart: [number, number][] = [[11, 18], [13, 18], [11, 19], [12, 19], [13, 19]];
      for (const [hx, hy] of mugHeart) {
        if (out.get(hx + dx, hy + dy) === 'W') out.set(hx + dx, hy + dy, 'A');
      }
      drawPaws(6, 14, 18);
      // Steam puffs (white outlined mini puffs so visible on every background)
      const steamLayer = miniLayer((sb) => {
        sb.rect(0, 0, 1, 1, 'W');
      }, true);
      const rise = tick % 3;
      out.stampAt(steamLayer, 10 + dx, 10 - rise + dy);
      out.stampAt(steamLayer, 13 + dx, 8 - ((rise + 2) % 3) + dy);
      break;
    }

    case 'onigiri': {
      const biteUp = frame.mouth === 'yum' || frame.mouth === 'open';
      const oy = biteUp ? 16 : 17;
      stampProp((b) => {
        b.drawArt(['..WW..', '.WWWW.', 'WWWWWW', 'WSSSSW', 'WSSSSW'], 9, oy, { W: 'W', S: 'S' });
      });
      drawPaws(7, 14, 19);
      if (biteUp) {
        out.set(7 + dx, 14 + dy, 'W');
        out.set(16 + dx, 15 + (tick % 2) + dy, 'Y');
        out.set(6 + dx, 16 + dy, 'W');
      }
      break;
    }

    case 'book': {
      const book = miniLayer((b) => {
        b.rect(6, 0, 17, 4, 'A');
        b.rect(7, 1, 11, 3, 'W');
        b.rect(12, 1, 16, 3, 'W');
      }, true);
      out.stampAt(book, dx, 17 + dy);
      const textPix: [number, number][] = [
        [8, 18], [9, 18], [10, 18], [13, 18], [14, 18], [15, 18],
        [8, 19], [9, 19], [13, 19], [14, 19],
      ];
      for (const [tx, ty] of textPix) {
        if (out.get(tx + dx, ty + dy) === 'W') out.set(tx + dx, ty + dy, 'G');
      }
      break;
    }

    case 'gamepad': {
      stampProp((b) => {
        b.rect(8, 17, 15, 20, 'S');
        b.rect(7, 18, 16, 19, 'S');
      });
      out.set(9 + dx, 18 + dy, 'W');
      out.set(9 + dx, 19 + dy, 'W');
      out.set(8 + dx, 19 + dy, 'W');
      out.set(10 + dx, 19 + dy, 'W');
      const blink = tick % 2 === 0;
      out.set(13 + dx, 18 + dy, blink ? 'R' : 'Y');
      out.set(14 + dx, 19 + dy, blink ? 'Y' : 'R');
      drawPaws(7, 14, 18);
      break;
    }

    case 'ball': {
      // A bouncy beach ball next to the pet (bounces with the animation tick)
      const hop = [0, 3, 5, 3][tick % 4];
      // tossed up and down beside the head
      out.drawArt(['.OOO.', 'ORRWO', 'ORWRO', 'OWRRO', '.OOO.'], 19, 10 - hop + dy, { O: 'O', R: 'R', W: 'W' });
      break;
    }

    case 'flower': {
      stampProp((b) => {
        b.rect(11, 15, 12, 20, 'F');
        b.drawArt(['AAAAAA', '.AAAA.', '..AA..'], 9, 18, { A: 'A' });
      });
      const blossoms: [number, number, string][] = [
        [9, 13, 'W'], [14, 13, 'R'], [11, 11, 'Y'],
      ];
      for (const [bx, by, col] of blossoms) {
        const fl = miniLayer((b) => {
          b.drawArt(['.P.', 'PCP', '.P.'], 0, 0, { P: col, C: 'Y' });
        }, true);
        out.stampAt(fl, bx - 1 + dx, by - 1 + dy);
      }
      drawPaws(7, 14, 19);
      break;
    }
  }
}

/* -------------------------------- EMOTES ---------------------------------- */

function drawEmote(out: PixelBuffer, emote: EmoteType, dx: number, dy: number, tick: number, eyeC0: number, eyeY: number) {
  if (emote === 'none') return;
  const bob = tick % 2;

  switch (emote) {
    case 'hearts':
      // Inset by 1px so the outlined heart layer never spills outside the frame.
      out.stampAt(HEART_LAYER, Math.max(1, 1 + dx), 3 - bob);
      out.stampAt(HEART_LAYER, Math.min(18, 18 + dx), 2 + bob);
      break;
    case 'tear': {
      // Tears streaming straight down from the eyes along cheeks!
      const p1 = tick % 4;
      const p2 = (tick + 2) % 4;
      const lx = eyeC0 - 1;
      const rx = 23 - lx;
      for (const [tx, ph] of [[lx, p1], [rx, p2]] as [number, number][]) {
        const yy = eyeY + 4 + ph * 2 + dy;
        out.set(tx, yy, 'T');
        out.set(tx, yy + 1, 'T');
        out.set(tx, yy, 'W'); // sparkle top of droplet
      }
      break;
    }
    case 'zzz':
      out.drawArt(['PPPPP', '...P.', '..P..', '.P...', 'PPPPP'], 15, 4 - bob, { P: 'P' });
      out.drawArt(['PPP', '.P.', 'PPP'], 20, 0 + (1 - bob), { P: 'P' });
      break;
    case 'note': {
      const quaver = ['.NNN', '.N.N', '.N..', '.N..', 'NNN.', '.NN.'];
      out.drawArt(quaver, 0, 3 - bob, { N: 'P' });
      out.drawArt(quaver, 20, 2 - (1 - bob), { N: 'R' });
      break;
    }
    case 'spark': {
      const s = tick % 2;
      const pts: [number, number][] = s === 0 ? [[21, 9], [22, 13], [19, 7]] : [[22, 10], [20, 6]];
      for (const [x, y] of pts) {
        out.set(x, y, 'Y');
        out.set(x - 1, y, 'Y');
        out.set(x, y - 1, 'Y');
      }
      out.set(1, 10 - s, 'Y');
      out.set(2, 8, 'y');
      break;
    }
    case 'sparkle': {
      const star = ['..Y..', '..Y..', 'YYYYY', '..Y..', '..Y..'];
      out.drawArt(star, 0, 4 + bob, { Y: 'Y' });
      out.drawArt(star, 19, 2 - bob, { Y: 'Y' });
      out.set(18, 0 + bob, 'W');
      break;
    }
    case 'code':
      out.drawArt(['.FF', '.F.', 'FF.', '.F.', '.FF'], 1, 4 - (tick % 3), { F: 'F' });
      out.drawArt(['FF.', '.F.', '.FF', '.F.', 'FF.'], 20, 4 - ((tick + 1) % 3), { F: 'F' });
      out.set(4, 1 + bob, 'F');
      out.set(19, 1 + (1 - bob), 'F');
      break;
    case 'steam': {
      const puff = miniLayer((b) => {
        b.drawArt(['.WW.', 'WWWW', 'WWWW'], 0, 0, { W: 'W' });
      }, true);
      const spread = tick % 2;
      out.stampAt(puff, 1, 8);
      out.stampAt(puff, 18 + spread, 8);
      break;
    }
    case 'question': {
      // Thinking: a bobbing question mark plus little thought dots
      out.drawArt(['.PPP.', 'P...P', '...P.', '..P..', '.....', '..P..'], 18, 1 - bob, { P: 'P' });
      out.set(16, 8, 'G');
      out.set(17, 7 - bob, 'G');
      break;
    }
  }
}

/* ------------------------------ MAIN API ---------------------------------- */

export interface RenderOptions {
  blink?: boolean;
  skipPixelEdits?: boolean;
  skipFrameOverrides?: boolean;
  /** Shift the eyes (and blush) by these pixels — used for Codex v2 look-direction frames. */
  eyeLook?: { dx: number; dy: number };
}

/** Bounds of all non-empty pixels (over the buffer's full internal range). */
function pixelBounds(b: PixelBuffer): { minX: number; minY: number; maxX: number; maxY: number } | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let y = Y_MIN; y <= Y_MAX; y++) {
    for (let x = X_MIN; x <= X_MAX; x++) {
      if (b.get(x, y) !== null) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return maxX === -Infinity ? null : { minX, minY, maxX, maxY };
}

/** Clamp a frame shift so [min..max] shifted by it fits inside [lo..hi].
 *  If the sprite is wider/taller than the frame itself, centre it instead. */
function clampFrameShift(want: number, min: number, max: number, lo: number, hi: number): number {
  const a = lo - min;
  const b = hi - max;
  if (a <= b) return Math.min(b, Math.max(a, want));
  return Math.round((a + b) / 2);
}

/** Minimal correction to bring [min..max] back inside [lo..hi] (0 if already inside). */
function frameCorrection(min: number, max: number, lo: number, hi: number): number {
  const left = lo - min; // >0 when overflowing the low edge
  const right = hi - max; // <0 when overflowing the high edge
  if (left > 0 && right < 0) return Math.round((left + right) / 2);
  if (left > 0) return left;
  if (right < 0) return right;
  return 0;
}

/** Last-resort fit: if the composed sprite is still wider/taller than the
 *  viewbox (e.g. full-bleed art plus outline), resample it down per-axis so
 *  every pixel lands inside the frame. Normal sprites pass through untouched. */
function fitInsideFrame(b: PixelBuffer): PixelBuffer {
  const bounds = pixelBounds(b);
  if (!bounds) return b;
  const w = bounds.maxX - bounds.minX + 1;
  const h = bounds.maxY - bounds.minY + 1;
  if (w <= GRID_W && h <= VIEWBOX_HEIGHT) return b;
  const sx = Math.min(1, GRID_W / w);
  const sy = Math.min(1, VIEWBOX_HEIGHT / h);
  const tw = Math.max(1, Math.round(w * sx));
  const th = Math.max(1, Math.round(h * sy));
  const ox = Math.round((GRID_W - tw) / 2);
  const oy = VIEWBOX_Y_MIN + Math.round((VIEWBOX_HEIGHT - th) / 2);
  const dst = new PixelBuffer();
  for (let dy = 0; dy < th; dy++) {
    const srcY = bounds.minY + Math.min(h - 1, Math.floor((dy + 0.5) / sy));
    for (let dx = 0; dx < tw; dx++) {
      const srcX = bounds.minX + Math.min(w - 1, Math.floor((dx + 0.5) / sx));
      const t = b.get(srcX, srcY);
      if (t !== null) dst.set(ox + dx, oy + dy, t);
    }
  }
  return dst;
}

export function renderPetBuffer(
  species: PetSpecies,
  accessory: AccessoryId,
  pixelEdits: PixelOverrides | undefined,
  frame: FrameSpec,
  _frameIndex: number,
  tick: number,
  opts: RenderOptions = {},
): PixelBuffer {
  species = resolveSpecies(species);
  const meta = SPECIES_META[species];
  const earMood: EarMood = frame.earMood ?? 'normal';
  const leg: LegPose = frame.leg ?? 'stand';
  const armL: ArmPose = frame.armL ?? 'down';
  const armR: ArmPose = frame.armR ?? 'down';

  const local = frame.sprite
    ? buildPixelArtLocal(frame.sprite)
    : buildSpeciesLocal(species, earMood, leg, armL, armR, tick);
  if (!frame.sprite && CUSTOM_SPECIES.get(species)?.face !== false) {
    drawFace(local, species, frame.eye ?? 'normal', frame.mouth ?? meta.defaultMouth, opts.blink ?? false, opts.eyeLook);
  }

  if (frame.prop === 'hammer') drawHardHat(local);
  drawAccessory(local, accessory, species);
  if (accessory === 'glasses') {
    const gb = new PixelBuffer();
    drawGlassesInto(gb, species);
    local.stampAt(gb, 0, 0);
  }

  if (!opts.skipPixelEdits && pixelEdits) local.applyOverrides(pixelEdits);

  const hover = meta.hoverBase + (species === 'bloop' ? (tick % 2 === 0 ? -1 : 0) : 0);
  let dx = Math.round(frame.dx ?? 0);
  let dy = Math.round(frame.dy ?? 0) + hover;
  // Keep the whole sprite inside the viewbox: clamp this frame's shift to its actual bounds,
  // so wide/tall pets and big dx/dy actions never spill outside the display frame.
  const localBounds = pixelBounds(local);
  if (localBounds) {
    dx = clampFrameShift(dx, localBounds.minX, localBounds.maxX, 0, GRID_W - 1);
    dy = clampFrameShift(dy, localBounds.minY, localBounds.maxY, VIEWBOX_Y_MIN, VIEWBOX_Y_MAX);
  }
  let out = local.shifted(dx, dy);

  drawHeldProp(out, frame.prop ?? 'none', dx, dy, tick, frame);
  // Held props can stick out past an edge — nudge the whole picture back inside.
  const propBounds = pixelBounds(out);
  if (propBounds) {
    const cx = frameCorrection(propBounds.minX, propBounds.maxX, 0, GRID_W - 1);
    const cy = frameCorrection(propBounds.minY, propBounds.maxY, VIEWBOX_Y_MIN, VIEWBOX_Y_MAX);
    if (cx !== 0 || cy !== 0) {
      out = out.shifted(cx, cy);
      dx += cx;
      dy += cy;
    }
  }
  out = fitInsideFrame(out);
  drawEmote(out, frame.emote ?? 'none', dx, dy, tick, meta.eyeC0, meta.eyeY);

  if (!opts.skipFrameOverrides && frame.overrides) out.applyOverrides(frame.overrides);
  return out;
}

/** Direction audit: these source bodies face left; all other catalog bodies face right
 * or front. Imported definitions can override nativeFacing without changing their art. */
const LEFT_FACING = new Set(['mochi', 'neko', 'tabby', 'kitty', 'lop', 'fox', 'foxette',
  'critter-snail', 'critter-kiwi', 'critter-seahorse']);
const geometryCache = new Map<string, { groundOffsetY: number; nativeFacing: 1 | -1; groundRow: number }>();
/** Presentation metadata; raw authored matrices and editor/export source art stay unchanged. */
export function getSpriteGeometry(species: PetSpecies) {
  species = resolveSpecies(species);
  let geometry = geometryCache.get(species);
  if (!geometry) {
    const definition = CUSTOM_SPECIES.get(species);
    const idle = definition?.pixelArt;
    // Measure the same fitted, outlined resting body that the renderer actually draws.
    // Raw local art can exceed the viewBox and be nudged/resampled during composition.
    const reference = renderPetBuffer(species, 'none', undefined, { id: 'geometry-reference',
      eye: 'normal', leg: 'stand', ...(idle ? { sprite: { rows: idle.animations.idle.frames[0], palette: idle.palette, paletteSlots: idle.paletteSlots } } : {}) }, 0, 0);
    const hover = SPECIES_META[species].hoverBase + (species === 'bloop' ? -1 : 0);
    const groundRow = definition?.groundRow ?? (pixelBounds(reference)?.maxY ?? 21) - hover;
    geometry = { groundRow, groundOffsetY: 21 - groundRow,
      nativeFacing: definition?.nativeFacing ?? (LEFT_FACING.has(species) ? -1 : 1) };
    geometryCache.set(species, geometry);
  }
  return { ...geometry };
}
/** facing is a world direction, not an instruction to blindly mirror every species. */
export function spritePresentation(species: PetSpecies, facing: 1 | -1 = 1) {
  const geometry = getSpriteGeometry(species);
  return { ...geometry, flip: facing !== geometry.nativeFacing };
}

export function renderPetMatrix(
  species: PetSpecies,
  accessory: AccessoryId,
  pixelEdits: PixelOverrides | undefined,
  frame: FrameSpec,
  frameIndex: number,
  tick: number,
  opts?: RenderOptions,
): (string | null)[][] {
  return renderPetBuffer(species, accessory, pixelEdits, frame, frameIndex, tick, opts).toMatrix(
    VIEWBOX_Y_MIN,
    VIEWBOX_Y_MAX,
  );
}

export function matrixToPaths(matrix: (string | null)[][], palette: PetPalette, yStart = VIEWBOX_Y_MIN) {
  const map = buildTokenMap(palette);
  const byColor = new Map<string, string[]>();
  for (let r = 0; r < matrix.length; r++) {
    const y = yStart + r;
    const row = matrix[r];
    let x = 0;
    while (x < row.length) {
      const col = resolveColor(row[x], map);
      if (!col) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && resolveColor(row[end], map) === col) end++;
      const w = end - x;
      const arr = byColor.get(col) ?? [];
      arr.push(`M${x} ${y}h${w}v1h${-w}z`);
      byColor.set(col, arr);
      x = end;
    }
  }
  return Array.from(byColor.entries()).map(([color, parts]) => ({ color, d: parts.join('') }));
}

/** 24x24 slice (y = 0..23) of a rendered frame WITHOUT its overrides, for the paint editor. */
export function getFrameMatrixForEditor(
  pet: { species: PetSpecies; accessory: AccessoryId; pixelEdits?: PixelOverrides },
  frame: FrameSpec,
  tick = 0,
) {
  return renderPetBuffer(pet.species, pet.accessory, pet.pixelEdits, frame, 0, tick, {
    blink: false,
    skipFrameOverrides: true,
  }).toMatrix(0, 23);
}

export function getPetLocalBaseMatrix(
  species: PetSpecies,
  accessory: AccessoryId,
  pixelEdits?: PixelOverrides,
  skipEdits = false,
) {
  species = resolveSpecies(species);
  const local = buildSpeciesLocal(species, 'normal', 'stand', 'down', 'down', 0);
  if (CUSTOM_SPECIES.get(species)?.face !== false) drawFace(local, species, 'normal', SPECIES_META[species].defaultMouth, false);
  drawAccessory(local, accessory, species);
  if (accessory === 'glasses') {
    const gb = new PixelBuffer();
    drawGlassesInto(gb, species);
    local.stampAt(gb, 0, 0);
  }
  if (!skipEdits && pixelEdits) local.applyOverrides(pixelEdits);
  return local.toMatrix(0, 23);
}
