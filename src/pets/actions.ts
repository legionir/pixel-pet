import type { ActionDef, FrameSpec } from './types';

let frameSeq = 0;
export function fid(prefix = 'f'): string {
  frameSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${frameSeq}`;
}

export function makeFrame(partial: Partial<FrameSpec> = {}): FrameSpec {
  return {
    id: partial.id ?? fid('frame'),
    sprite: partial.sprite ? structuredClone(partial.sprite) : undefined,
    dy: partial.dy ?? 0,
    dx: partial.dx ?? 0,
    earMood: partial.earMood ?? 'normal',
    armL: partial.armL ?? 'down',
    armR: partial.armR ?? 'down',
    leg: partial.leg ?? 'stand',
    eye: partial.eye ?? 'normal',
    mouth: partial.mouth, // undefined lets species default mouth shine
    prop: partial.prop ?? 'none',
    emote: partial.emote ?? 'none',
    overrides: partial.overrides ? { ...partial.overrides } : undefined,
  };
}

export const BUILTIN_ACTIONS: ActionDef[] = [
  {
    id: 'idle',
    name: 'Idle',
    icon: 'sparkles',
    category: 'builtin',
    description: 'Gentle breathing with natural blinks.',
    fps: 2,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'idle-1', dy: 0, eye: 'normal' },
      { id: 'idle-2', dy: -1, eye: 'normal' },
    ],
  },
  {
    id: 'walk',
    name: 'Walking',
    icon: 'footprints',
    category: 'builtin',
    description: 'A bouncy little stroll across the room.',
    fps: 7,
    loop: true,
    moveSpeed: 8,
    frames: [
      { id: 'walk-1', dy: 0, leg: 'left', dx: 0 },
      { id: 'walk-2', dy: -1, leg: 'stand', dx: 0 },
      { id: 'walk-3', dy: 0, leg: 'right', dx: 0 },
      { id: 'walk-4', dy: -1, leg: 'stand', dx: 0 },
    ],
  },
  {
    id: 'run',
    name: 'Zoomies',
    icon: 'zap',
    category: 'builtin',
    description: '3 AM sprint mode. No brakes installed.',
    fps: 13,
    loop: true,
    moveSpeed: 34,
    frames: [
      { id: 'run-1', dy: -1, dx: 1, leg: 'left', eye: 'happy', mouth: 'open', armL: 'out', armR: 'down' },
      { id: 'run-2', dy: -2, dx: 2, leg: 'tuck', eye: 'happy', mouth: 'open', armL: 'up', armR: 'down' },
      { id: 'run-3', dy: -1, dx: 1, leg: 'right', eye: 'happy', mouth: 'open', armL: 'down', armR: 'out' },
      { id: 'run-4', dy: -1, dx: 2, leg: 'tuck', eye: 'happy', mouth: 'open', armL: 'down', armR: 'up' },
    ],
  },
  {
    id: 'happy',
    name: 'Happy',
    icon: 'sparkles',
    category: 'builtin',
    description: 'Jumps for joy with ^^ eyes and sparkles!',
    fps: 6,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'happy-1', dy: 1, leg: 'tuck', armL: 'out', armR: 'out', eye: 'happy', mouth: 'open' },
      { id: 'happy-2', dy: -3, leg: 'tuck', earMood: 'up', armL: 'up', armR: 'up', eye: 'happy', mouth: 'open', emote: 'sparkle' },
      { id: 'happy-3', dy: -1, leg: 'tuck', earMood: 'up', armL: 'up', armR: 'up', eye: 'happy', mouth: 'open', emote: 'sparkle' },
      { id: 'happy-4', dy: 0, leg: 'stand', armL: 'down', armR: 'down', eye: 'happy', mouth: 'smile' },
    ],
  },
  {
    id: 'love',
    name: 'Love',
    icon: 'heart',
    category: 'builtin',
    description: 'Heart eyes, floating hearts and warm fuzzies.',
    fps: 3,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'love-1', dy: 0, dx: 0, eye: 'heart', mouth: 'cat', armL: 'hold', armR: 'hold', emote: 'hearts' },
      { id: 'love-2', dy: -1, dx: 0, eye: 'heart', mouth: 'open', armL: 'out', armR: 'out', emote: 'hearts' },
    ],
  },
  {
    id: 'sad',
    name: 'Sad',
    icon: 'cloudRain',
    category: 'builtin',
    description: 'Droopy ears, big puppy eyes and pixel tears.',
    fps: 2,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'sad-1', dy: 1, dx: 0, earMood: 'droop', leg: 'sit', armL: 'down', armR: 'down', eye: 'sad', mouth: 'sad', emote: 'tear' },
      { id: 'sad-2', dy: 1, dx: 0, earMood: 'droop', leg: 'sit', armL: 'down', armR: 'down', eye: 'sad', mouth: 'sad', emote: 'tear' },
    ],
  },
  {
    id: 'working',
    name: 'Working',
    icon: 'hammer',
    category: 'builtin',
    description: 'Hard hat on! Hammers, sparks and craftsmanship.',
    fps: 6,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'work-1', dy: 0, armR: 'up', armL: 'hold', eye: 'focus', mouth: 'flat', prop: 'hammer' },
      { id: 'work-2', dy: -1, armR: 'up', armL: 'hold', eye: 'focus', mouth: 'smile', prop: 'hammer' },
      { id: 'work-3', dy: 1, armR: 'down', armL: 'down', eye: 'focus', mouth: 'open', prop: 'hammer', emote: 'spark' },
      { id: 'work-4', dy: 0, armR: 'down', armL: 'down', eye: 'happy', mouth: 'smile', prop: 'hammer', emote: 'spark' },
    ],
  },
  {
    id: 'typing',
    name: 'Typing',
    icon: 'laptop',
    category: 'builtin',
    description: 'Rapid-fire paw typing on a laptop with live code.',
    fps: 10,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'type-1', dy: 0, leg: 'sit', eye: 'focus', prop: 'laptop', emote: 'code' },
      { id: 'type-2', dy: 0, leg: 'sit', eye: 'focus', mouth: 'smile', prop: 'laptop', emote: 'code' },
    ],
  },
  {
    id: 'sleep',
    name: 'Sleep',
    icon: 'moon',
    category: 'builtin',
    description: 'Peaceful shut-eye with floating Zzz.',
    fps: 1.5,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'sleep-1', dy: 2, leg: 'sit', earMood: 'droop', eye: 'closed', mouth: 'o', emote: 'zzz' },
      { id: 'sleep-2', dy: 1, leg: 'sit', earMood: 'droop', eye: 'closed', mouth: 'flat', emote: 'zzz' },
    ],
  },
  {
    id: 'eat',
    name: 'Snack',
    icon: 'cookie',
    category: 'builtin',
    description: 'Nibbling onigiri with flying crumbs.',
    fps: 6,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'eat-1', dy: 0, armL: 'hold', armR: 'hold', eye: 'happy', prop: 'onigiri' },
      { id: 'eat-2', dy: 1, armL: 'hold', armR: 'hold', eye: 'happy', mouth: 'yum', prop: 'onigiri' },
    ],
  },
  {
    id: 'dance',
    name: 'Dance',
    icon: 'music',
    category: 'builtin',
    description: 'Wiggles side to side with musical notes.',
    fps: 6,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'dance-1', dx: -2, dy: 0, leg: 'left', armL: 'up', armR: 'out', eye: 'happy', mouth: 'cat', emote: 'note' },
      { id: 'dance-2', dx: 0, dy: -2, leg: 'tuck', armL: 'out', armR: 'out', eye: 'happy', mouth: 'open', emote: 'note' },
      { id: 'dance-3', dx: 2, dy: 0, leg: 'right', armL: 'out', armR: 'up', eye: 'wink', mouth: 'cat', emote: 'note' },
      { id: 'dance-4', dx: 0, dy: -2, leg: 'tuck', armL: 'up', armR: 'out', eye: 'happy', mouth: 'open', emote: 'note' },
    ],
  },
  {
    id: 'wave',
    name: 'Wave',
    icon: 'hand',
    category: 'builtin',
    description: 'Says hello with an enthusiastic paw wave.',
    fps: 5,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'wave-1', dx: 0, dy: 0, armL: 'wave', armR: 'down', eye: 'happy', mouth: 'smile', emote: 'sparkle' },
      { id: 'wave-2', dx: 1, dy: -1, armL: 'up', armR: 'down', eye: 'wink', mouth: 'open', emote: 'none' },
    ],
  },
  {
    id: 'play',
    name: 'Play',
    icon: 'star',
    category: 'builtin',
    description: 'Bounces a beach ball around. Great for joy!',
    fps: 6,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'play-1', dy: 0, leg: 'left', armL: 'down', armR: 'out', eye: 'happy', mouth: 'open', prop: 'ball' },
      { id: 'play-2', dy: -2, leg: 'tuck', armL: 'up', armR: 'up', eye: 'wide', mouth: 'o', prop: 'ball' },
      { id: 'play-3', dy: -1, leg: 'right', armL: 'out', armR: 'down', eye: 'happy', mouth: 'open', prop: 'ball' },
      { id: 'play-4', dy: 0, leg: 'stand', armL: 'down', armR: 'out', eye: 'happy', mouth: 'cat', prop: 'ball' },
    ],
  },
  {
    id: 'think',
    name: 'Think',
    icon: 'sparkles',
    category: 'builtin',
    description: 'Ponders life’s big questions with a floating “?”.',
    fps: 2,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'think-1', dy: 0, dx: -1, armL: 'down', armR: 'hold', eye: 'focus', mouth: 'flat', emote: 'question' },
      { id: 'think-2', dy: 0, dx: 1, armL: 'down', armR: 'hold', eye: 'normal', mouth: 'o', emote: 'question' },
    ],
  },
  {
    id: 'grumpy',
    name: 'Grumpy',
    icon: 'cloudRain',
    category: 'builtin',
    description: 'Huffs and puffs. Happens when needs are ignored!',
    fps: 5,
    loop: true,
    moveSpeed: 0,
    frames: [
      { id: 'grumpy-1', dy: 1, dx: -1, earMood: 'droop', eye: 'focus', mouth: 'flat', emote: 'steam', armL: 'out', armR: 'out' },
      { id: 'grumpy-2', dy: 0, dx: 1, earMood: 'droop', eye: 'focus', mouth: 'sad', emote: 'steam', armL: 'down', armR: 'down' },
    ],
  },
];

export interface ActionTemplate {
  name: string;
  icon: ActionDef['icon'];
  description: string;
  fps: number;
  moveSpeed: number;
  frames: Partial<FrameSpec>[];
}

export const ACTION_TEMPLATES: ActionTemplate[] = [
  {
    name: 'Coffee Break',
    icon: 'cookie',
    description: 'Sips a hot mug of pixel coffee with rising steam.',
    fps: 3,
    moveSpeed: 0,
    frames: [
      { dy: 0, eye: 'normal', mouth: 'smile', prop: 'coffee', armL: 'hold', armR: 'hold', emote: 'none' },
      { dy: 0, eye: 'closed', mouth: 'smile', prop: 'coffee', armL: 'hold', armR: 'hold', emote: 'sparkle' },
    ],
  },
  {
    name: 'Power Gamer',
    icon: 'zap',
    description: 'Locked in on a handheld gamepad, mashing buttons.',
    fps: 8,
    moveSpeed: 0,
    frames: [
      { dy: 0, eye: 'focus', mouth: 'flat', prop: 'gamepad', armL: 'hold', armR: 'hold', emote: 'none' },
      { dy: 1, eye: 'wide', mouth: 'open', prop: 'gamepad', armL: 'hold', armR: 'hold', emote: 'sparkle' },
    ],
  },
  {
    name: 'Bookworm',
    icon: 'sparkles',
    description: 'Reads a cute storybook and learns new tricks.',
    fps: 2,
    moveSpeed: 0,
    frames: [
      { dy: 0, eye: 'normal', mouth: 'smile', prop: 'book', emote: 'none' },
      { dy: -1, eye: 'happy', mouth: 'cat', prop: 'book', emote: 'sparkle' },
    ],
  },
  {
    name: 'Zoom Walk',
    icon: 'footprints',
    description: 'Walks jauntily around the room with happy hops.',
    fps: 8,
    moveSpeed: 12,
    frames: [
      { dy: 0, leg: 'left', armL: 'wave', eye: 'happy', mouth: 'cat' },
      { dy: -1, leg: 'stand', armL: 'up', eye: 'happy', mouth: 'cat' },
      { dy: 0, leg: 'right', armL: 'wave', eye: 'happy', mouth: 'cat' },
      { dy: -1, leg: 'stand', armL: 'up', eye: 'happy', mouth: 'cat' },
    ],
  },
  {
    name: 'Tantrum',
    icon: 'cloudRain',
    description: 'Huffs and puffs steam from both sides of head.',
    fps: 6,
    moveSpeed: 0,
    frames: [
      { dy: 1, dx: -1, earMood: 'droop', eye: 'focus', mouth: 'flat', emote: 'steam', armL: 'out', armR: 'out' },
      { dy: 0, dx: 1, earMood: 'droop', eye: 'sad', mouth: 'sad', emote: 'steam', armL: 'out', armR: 'out' },
    ],
  },
  {
    name: 'Bouquet Hug',
    icon: 'heart',
    description: 'Sways lovingly while holding a flower bouquet.',
    fps: 3,
    moveSpeed: 0,
    frames: [
      { dx: -1, dy: 0, eye: 'heart', mouth: 'smile', prop: 'flower', emote: 'hearts' },
      { dx: 1, dy: -1, eye: 'heart', mouth: 'open', prop: 'flower', emote: 'hearts' },
    ],
  },
];
