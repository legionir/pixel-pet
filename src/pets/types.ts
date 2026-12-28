export type PetSpecies = 'mochi' | 'neko' | 'chick' | 'bloop' | 'mecha' | 'tabby' | 'kitty' | 'pup' | 'lop' | 'panda';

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

export interface FrameSpec {
  id: string;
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
