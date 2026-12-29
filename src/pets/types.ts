export type BuiltinSpecies = 'mochi' | 'neko' | 'chick' | 'bloop' | 'mecha' | 'tabby' | 'kitty' | 'pup' | 'lop' | 'panda';
/** A built-in species id, or the id of a species registered with defineSpecies(). */
export type PetSpecies = BuiltinSpecies | (string & {});

export type AccessoryId = 'none' | 'bow' | 'crown' | 'halo' | 'glasses' | 'flower';

export type EyeStyle =
  | 'normal'
  | 'wide'
  | 'happy'
  | 'closed'
  | 'sad'
  | 'heart'
  | 'wink'
  | 'focus';

export type MouthStyle =
  | 'smile'
  | 'cat'
  | 'open'
  | 'o'
  | 'sad'
  | 'flat'
  | 'yum'
  | 'beak';

export type EarMood = 'normal' | 'up' | 'droop';
export type ArmPose = 'down' | 'up' | 'out' | 'wave' | 'hold';
export type LegPose = 'stand' | 'left' | 'right' | 'tuck' | 'sit';

export type PropType =
  | 'none'
  | 'laptop'
  | 'hammer'
  | 'coffee'
  | 'onigiri'
  | 'book'
  | 'gamepad'
  | 'flower'
  | 'ball';

export type EmoteType =
  | 'none'
  | 'hearts'
  | 'tear'
  | 'zzz'
  | 'note'
  | 'spark'
  | 'sparkle'
  | 'code'
  | 'steam'
  | 'question';

/** Maps "x,y" -> token (e.g. 'B', 'A', 'O') or hex color. Empty string "" erases the pixel. */
export type PixelOverrides = Record<string, string>;

export interface PetPalette {
  body: string; // 'B' (shade 'D' and highlight 'H' derived automatically)
  belly: string; // 'L' (also visor glow for robot pets)
  accent: string; // 'A' (inner ears, antenna, beak/feet for chick, details)
  cheek: string; // 'C' blush
}

/** A complete hand-drawn body in local 24-column coordinates. Dot/space is transparent. */
export interface PixelArtFrame {
  rows: string[];
  palette: Record<string, string>;
  /** Map selected source colours to editable pet palette slots. Unbound colours stay exact. */
  paletteSlots?: Record<string, keyof PetPalette>;
}

export interface PixelAnimation {
  fps: number;
  loop: boolean;
  frames: string[][];
}

export interface FrameSpec {
  id: string;
  /** Optional complete body, before accessories, permanent paint and frame overrides. */
  sprite?: PixelArtFrame;
  dy?: number; // vertical bounce (-5..4)
  dx?: number; // horizontal lean (-3..3)
  earMood?: EarMood;
  armL?: ArmPose;
  armR?: ArmPose;
  leg?: LegPose;
  eye?: EyeStyle;
  mouth?: MouthStyle;
  prop?: PropType;
  emote?: EmoteType;
  /** Freehand pixel edits applied at the very end of frame rendering. */
  overrides?: PixelOverrides;
}

export type ActionIcon =
  | 'sparkles'
  | 'footprints'
  | 'zap'
  | 'heart'
  | 'cloudRain'
  | 'hammer'
  | 'laptop'
  | 'moon'
  | 'cookie'
  | 'music'
  | 'hand'
  | 'star';

export interface AnimationSource {
  kind: 'authored' | 'adapted';
  /** The body animation being used; the selected action ID remains unchanged. */
  actionId: string;
}

export interface ActionDef {
  id: string;
  name: string;
  icon: ActionIcon;
  category: 'builtin' | 'custom';
  description: string;
  fps: number;
  loop: boolean;
  /** Horizontal movement speed in habitat (% of stage width per second). 0 = stationary. */
  moveSpeed: number;
  frames: FrameSpec[];
  createdAt?: number;
  /** Playback-only metadata supplied by resolveSpeciesAction. Not required in packs. */
  animationSource?: AnimationSource;
}

export interface PetStats {
  energy: number; // 0..100 -> walking, running, bouncing
  focus: number; // 0..100 -> working, typing, reading
  chaos: number; // 0..100 -> silly random antics, dancing, sprints
  charm: number; // 0..100 -> hugs, love, waving, happiness
}

export interface PetSpec {
  id: string;
  species: PetSpecies;
  name: string;
  title: string; // e.g. "The Sweetheart"
  bio: string;
  traits: string[];
  stats: PetStats;
  palette: PetPalette;
  accessory: AccessoryId;
  pixelEdits?: PixelOverrides; // permanent body markings in local base coords
  personalityId: string;
  quotes: string[];
  petQuotes: string[];
  feedQuotes: string[];
  onPetAction: string;
  onFeedAction: string;
  /** Optional per-action speech lines, e.g. { sleep: ['zzz...'], eat: ['nom!'] }. Falls back to `quotes`. */
  actionQuotes?: Record<string, string[]>;
}

/** Tamagotchi-style needs that change over time (0..100). */
export interface PetNeeds {
  fullness: number;
  energy: number;
  joy: number;
}

export type SceneId = 'lab' | 'night' | 'meadow' | 'arcade';

/**
 * A brand-new body shape drawn as pixel art. Register it with defineSpecies().
 * Art rows are 24 characters wide; row 0 is y = 0 (the top of the 24x24 pet grid).
 * Leave the face area plain body color: eyes, mouth and blush are drawn on top automatically
 * (unless face: false). Feet stand on y = 20, so the body usually spans y = 4..19.
 */
export interface CustomSpeciesDef {
  /** Direction of the unmirrored art. 1 = right/front (default), -1 = left. */
  nativeFacing?: 1 | -1;
  /** Optional standing contact row (inclusive). Auto-detected from resting body otherwise. */
  groundRow?: number;
  id: string;
  label: string;
  /** Pixel art rows (24 chars). Tokens: B body, D shade, H highlight, L belly, A accent, C cheek,
   *  O outline, W white, S screen, G/g grey, Y/y yellow, R/r red, T blue, P purple, F green, N brown, '.' empty. */
  art: string[];
  /** Optional authored animations. Rows use this palette, not the engine colour tokens.
   * Idle provides the resting body and animated fallback for other actions. */
  pixelArt?: {
    palette: Record<string, string>;
    paletteSlots?: Record<string, keyof PetPalette>;
    animations: Record<string, PixelAnimation>;
  };
  /** Optional art used when earMood is 'up' (excited) or 'droop' (sad/sleepy). */
  artUp?: string[];
  artDroop?: string[];
  /** Which animated limbs to add on top of the art. Default 'arms+legs'. */
  limbs?: 'arms+legs' | 'legs' | 'arms' | 'none';
  /** Draw a 1px outline around everything automatically. Default true. */
  autoOutline?: boolean;
  /** Draw eyes/mouth/blush automatically. Default true. */
  face?: boolean;
  defaultMouth?: MouthStyle;
  /** Left eye's left column (right eye mirrors it) and top row. Defaults 8 and 11. */
  eyeC0?: number;
  eyeY?: number;
  /** Hover 1px above the floor and bob. */
  floating?: boolean;
}

/** A shareable pack: what Code / Export writes and imports, and what agents should produce. */
export interface PetPack {
  app?: 'bitbuddy';
  version?: number;
  species?: CustomSpeciesDef[];
  pets?: Partial<PetSpec>[];
  customActions?: Partial<ActionDef>[];
}
