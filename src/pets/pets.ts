import { getSpeciesPreviewAction } from './sprites';
import type { ActionDef, PetNeeds, PetSpec, PetStats } from './types';

export const DEFAULT_PETS: PetSpec[] = [
  {
    id: 'mochi',
    species: 'mochi',
    name: 'Mochi',
    title: 'The Sweetheart',
    bio: 'Steamed at 100°C from pure affection firmware. Believes every problem on earth can be solved with a hug and warm milk.',
    traits: ['Affectionate', 'Loyal', 'Cuddlebug'],
    stats: { energy: 68, focus: 44, chaos: 22, charm: 99 },
    palette: { body: '#FFB3C7', belly: '#FFF6F0', accent: '#FF5D8F', cheek: '#FF5D8F' },
    accessory: 'none',
    personalityId: 'sweetheart',
    quotes: ['did you drink water?', 'you + me = besties', 'i saved you a hug!', 'mochi roll~~', 'you are doing great!'],
    petQuotes: ['hehe that tickles!', 'best day ever!!', 'more pets please~', 'love you 3000 bits!'],
    feedQuotes: ['yum yum! thank you!', 'so tasty!!', '*happy munching*'],
    onPetAction: 'love',
    onFeedAction: 'happy',
    actionQuotes: { sleep: ['dreaming of you~', 'zzz... hugs...'], eat: ['mochi loves snacks!'], play: ['catch!! hehe'], think: ['how to give more hugs?'], grumpy: ['hmph... no hugs today?'] },
  },
  {
    id: 'byte',
    species: 'neko',
    name: 'Byte',
    title: 'The Chaos Gremlin',
    bio: 'Compiled at 3:00 AM with zero error handling. Knocks coffee off desks for science and purrs at 56,000 baud.',
    traits: ['Chaotic', 'Zoomies', 'Mischievous'],
    stats: { energy: 98, focus: 22, chaos: 96, charm: 78 },
    palette: { body: '#7CE8C4', belly: '#F2FFF9', accent: '#FF6B9D', cheek: '#FF94B8' },
    accessory: 'none',
    personalityId: 'chaotic',
    quotes: ['i pushed a cup off', 'ZOOM ZOOM ZOOM', 'meow.exe', '3am is MY hour', '*chews ethernet cable*'],
    petQuotes: ['p-purr... i mean MEOW', 'enough boops!! ...purrr', '*purrs like a modem*', 'bold move, human'],
    feedQuotes: ['CHOMP CHOMP!', 'sugar rush!! BRB!', 'MORE!! MORE!!'],
    onPetAction: 'happy',
    onFeedAction: 'run',
    actionQuotes: { run: ['ZOOOOM', 'can’t stop won’t stop'], play: ['BALL! BALL! BALL!'], think: ['plotting chaos...'], grumpy: ['*hisses in binary*'], sleep: ['*twitches mid-dream*'] },
  },
  {
    id: 'pip',
    species: 'chick',
    name: 'Pip',
    title: 'The Sleepy Snacker',
    bio: 'Runs on crumbs, warm sunbeams, and sixteen-hour naps. Recharges via photosynthesis and tiny pancakes.',
    traits: ['Sleepy', 'Snack-driven', 'Chill'],
    stats: { energy: 22, focus: 30, chaos: 16, charm: 90 },
    palette: { body: '#FFE066', belly: '#FFF6CC', accent: '#FF8A3D', cheek: '#FF9E7D' },
    accessory: 'none',
    personalityId: 'sleepy',
    quotes: ['five more minutes...', 'is it snack o’clock?', 'zzz... pancake... zzz', '*tiny yawn*', 'sunbeams are nice'],
    petQuotes: ['*sleepy chirp*', 'too cozy to wake...', 'mm... warm hands...'],
    feedQuotes: ['PANCAKE?!', '*instant awake!* OM NOM', 'tasty... nap time...'],
    onPetAction: 'sleep',
    onFeedAction: 'sleep',
    actionQuotes: { sleep: ['zzz... pancake...', 'five more hours...'], eat: ['OM NOM NOM'], think: ['is it snack time?'], grumpy: ['too early for this'], play: ['*sleepy bounce*'] },
  },
  {
    id: 'bloop',
    species: 'bloop',
    name: 'Bloop',
    title: 'The Shy Dreamer',
    bio: 'A little raincloud spirit running on empathy firmware. Floats slightly off the ground because kindness lifts it up.',
    traits: ['Shy', 'Empathetic', 'Poetic'],
    stats: { energy: 38, focus: 62, chaos: 12, charm: 95 },
    palette: { body: '#A8D8FF', belly: '#EAF7FF', accent: '#8B7CF6', cheek: '#FF9EBB' },
    accessory: 'none',
    personalityId: 'shy',
    quotes: ['um... hi there...', '*blushes in hex*', 'clouds look soft today', 'wrote a 1px poem...', 'hope you are okay'],
    petQuotes: ['*happy sniffle* thanks...', 'd-did you mean it?', 'heart.exe is racing!'],
    feedQuotes: ['f-for me?', '*one happy tear*', 'so yummy...'],
    onPetAction: 'love',
    onFeedAction: 'happy',
    actionQuotes: { sad: ['*drizzles softly*'], think: ['what do clouds dream of?'], play: ['w-wanna play?'], grumpy: ['i’m... a little upset'], love: ['you’re so kind...'] },
  },
  {
    id: 'dot',
    species: 'mecha',
    name: 'Dot',
    title: 'The Workaholic',
    bio: 'Vintage office hardware with 64MB of RAM and infinite ambition. Allergic to the phrase "let’s circle back".',
    traits: ['Diligent', 'Caffeinated', 'Precise'],
    stats: { energy: 56, focus: 100, chaos: 38, charm: 74 },
    palette: { body: '#C4B5FD', belly: '#8EF9D2', accent: '#FF6B6B', cheek: '#FF8FA3' },
    accessory: 'none',
    personalityId: 'workaholic',
    quotes: ['compiling feelings...', 'ship it!!', 'just one more commit', '404 sleep not found', 'fuel: 12% (need coffee)'],
    petQuotes: ['Pat logged. Nice.', 'Purr protocol v2.4 on', 'Focus meter rising!'],
    feedQuotes: ['Battery +40%!', 'Coffee? COFFEE?', 'Nom. Efficiency +10%.'],
    onPetAction: 'wave',
    onFeedAction: 'working',
    actionQuotes: { typing: ['shipping v2.0!', 'merge conflict resolved'], working: ['building... 87%'], think: ['refactoring thoughts...'], grumpy: ['ERROR: patience overflow'], sleep: ['entering low-power mode'] },
  },
  // ── Pets merged from Pixel Pals & Mochi ──
  {
    id: 'tora',
    species: 'tabby',
    name: 'Tora',
    title: "The Sassy Napper",
    bio: "A tabby who treats every sunbeam as a personal throne. Pretends not to care, secretly purrs at 120 decibels.",
    traits: ["Lazy", "Sassy", "Nap Pro"],
    stats: { energy: 30, focus: 24, chaos: 45, charm: 82 },
    palette: { body: '#FFB766', belly: '#FFE6C4', accent: '#FF9FB2', cheek: '#FF9FB2' },
    accessory: 'none',
    personalityId: 'sassy',
    quotes: ["I'm busy. Being cute.", "...yeah.", "what if... nap?"],
    petQuotes: ["you may pet me.", "purr purr purr", "mrrp! (tell no one)"],
    feedQuotes: ["fish. now.", "nom. acceptable."],
    onPetAction: 'love',
    onFeedAction: 'eat',
    actionQuotes: {"idle": ["...yeah.", "I'm busy. Being cute."], "walk": ["fine, I'll walk.", "stretching. barely."], "run": ["3am zoomies!", "catch me. you can't."], "happy": ["ok that's... nice.", "mrrp! (tell no one)"], "sad": ["no treats today...", "meow... 💧"], "typing": ["asdfjkl; sorry.", "I live here now."], "working": ["working. kinda.", "knocked it off the table."], "sleep": ["zzz... 5 more minutes", "nap #7 of the day"], "eat": ["fish. now.", "nom. acceptable."], "dance": ["don't look at me.", "my moves are purrfect"], "grumpy": ["HISSSS!", "you moved my box."], "love": ["you may pet me.", "purr purr purr"], "wave": ["oh. it is you.", "hi. bye."], "think": ["what if... nap?", "plotting world domination"]},
  },
  {
    id: 'biscuit',
    species: 'pup',
    name: 'Biscuit',
    title: "The Golden Goofball",
    bio: "Zoomies, snacks and unlimited love. Has never met a stranger, only best friends it hasn’t licked yet.",
    traits: ["Energetic", "Loyal", "Goofy"],
    stats: { energy: 97, focus: 40, chaos: 70, charm: 98 },
    palette: { body: '#F4C780', belly: '#FFF1D8', accent: '#B9773F', cheek: '#D9906A' },
    accessory: 'none',
    personalityId: 'chaotic',
    quotes: ["Is it walk time?!", "I'm a good boy!", "BALL!!!"],
    petQuotes: ["I LOVE YOU!!", "best friend!!", "tail go brrr"],
    feedQuotes: ["BONE!!! BONE!!!", "om nom nom!"],
    onPetAction: 'happy',
    onFeedAction: 'run',
    actionQuotes: {"idle": ["Is it walk time?!", "I'm a good boy!"], "walk": ["Walkies!!", "sniff sniff sniff"], "run": ["ZOOOOM!", "FETCH FETCH FETCH"], "happy": ["BEST DAY EVER!", "you're home!!"], "sad": ["did I do bad...?", "whimper..."], "typing": ["w00f.exe running", "typing with paws!"], "working": ["I dig this job!", "good boy overtime!"], "sleep": ["zzz... squirrel...", "chasing dreams..."], "eat": ["BONE!!! BONE!!!", "om nom nom!"], "dance": ["wiggle wiggle!", "tail go brrr"], "grumpy": ["GRRR... the mailman!", "bad vacuum!"], "love": ["I LOVE YOU!!", "best friend!!"], "wave": ["HI HI HI!", "hello friend!!"], "think": ["...ball?", "BALL!!!"]},
  },
  {
    id: 'clover',
    species: 'lop',
    name: 'Clover',
    title: "The Gentle Dreamer",
    bio: "A shy bunny who writes tiny poems in a pocket diary and hops away from loud noises.",
    traits: ["Shy", "Gentle", "Dreamer"],
    stats: { energy: 45, focus: 60, chaos: 10, charm: 93 },
    palette: { body: '#FBE3EF', belly: '#FFFFFF', accent: '#FF9CC4', cheek: '#FF9CC4' },
    accessory: 'none',
    personalityId: 'shy',
    quotes: ["um... hi...", "is anyone looking?", "dear diary..."],
    petQuotes: ["you're so kind...", "♡ thank you ♡"],
    feedQuotes: ["carrot!! crunch!", "nibble nibble"],
    onPetAction: 'love',
    onFeedAction: 'eat',
    actionQuotes: {"idle": ["um... hi...", "is anyone looking?"], "walk": ["hop... hop...", "tiptoe..."], "run": ["eep! run!", "the shadows!"], "happy": ["yay! (quietly)", "I did it!"], "sad": ["sniff... it's ok...", "I'm fine... 💧"], "typing": ["writing a diary...", "dear diary..."], "working": ["careful... careful...", "I'll do my best..."], "sleep": ["zzz... carrots...", "so cozy..."], "eat": ["carrot!! crunch!", "nibble nibble"], "dance": ["nobody's watching... right?", "hop hop hop!"], "grumpy": ["I'm... a little mad.", "rawr?? (softly)"], "love": ["you're so kind...", "♡ thank you ♡"], "wave": ["h-hello...", "hi... *tiny wave*"], "think": ["what if they hate it...", "oh! I got it!"]},
  },
  {
    id: 'bamboo',
    species: 'panda',
    name: 'Bamboo',
    title: "The Chill Foodie",
    bio: "Slow, snacky and always chill. Measures time in bamboo shoots and naps.",
    traits: ["Chill", "Foodie", "Cuddly"],
    stats: { energy: 35, focus: 38, chaos: 18, charm: 90 },
    palette: { body: '#FBFAF4', belly: '#FFFFFF', accent: '#3E3A4F', cheek: '#FFB3C7' },
    accessory: 'none',
    personalityId: 'sleepy',
    quotes: ["just vibing~", "life is good.", "what's for lunch?"],
    petQuotes: ["aww, hugs?", "I love snacks... and you"],
    feedQuotes: ["crunch crunch~", "best. day. ever."],
    onPetAction: 'love',
    onFeedAction: 'eat',
    actionQuotes: {"idle": ["just vibing~", "life is good."], "walk": ["slow & steady.", "waddle waddle"], "run": ["rolling away!", "I'm not built for this"], "happy": ["yay yay~", "snacks soon?"], "sad": ["out of bamboo...", "it's ok. tea?"], "typing": ["typing... slowly.", "one key per snack"], "working": ["break time soon?", "bamboo-powered!"], "sleep": ["zzz... bamboo...", "naptime again~"], "eat": ["crunch crunch~", "best. day. ever."], "dance": ["rolling groove~", "belly wiggle!"], "grumpy": ["who ate my bamboo?!", "grr... hungry."], "love": ["aww, hugs?", "I love snacks... and you"], "wave": ["hi hi~", "hello, friend"], "think": ["what's for lunch?", "BAMBOO. of course."]},
  },
  {
    id: 'momo',
    species: 'kitty',
    name: 'Momo',
    title: "The Meadow Kitty",
    bio: "Your tiny pixel pet from the meadow. Keep it fed, rested and happy, and it will bounce with joy.",
    traits: ["Playful", "Cuddly", "Curious"],
    stats: { energy: 72, focus: 35, chaos: 40, charm: 95 },
    palette: { body: '#FFD7A8', belly: '#FFF1DC', accent: '#FF9DB8', cheek: '#FF8FA8' },
    accessory: 'none',
    personalityId: 'sweetheart',
    quotes: ["Momo is just vibing...", "Pitter-patter! Off to explore.", "Best snack ever."],
    petQuotes: ["Momo loves cuddles so much!", "*happy purr*"],
    feedQuotes: ["Nom nom nom!", "Best snack ever!"],
    onPetAction: 'love',
    onFeedAction: 'happy',
    actionQuotes: {"idle": ["just vibing and looking around..."], "walk": ["Pitter-patter! Off to explore the meadow."], "happy": ["Wheee!"], "sad": ["feeling blue... maybe a cuddle?"], "typing": ["Typing very important things."], "sleep": ["Zzz... fluffy rice balls."], "eat": ["Nom nom nom! Best snack ever."], "play": ["Chasing the ball! Boing boing!"], "love": ["Momo loves cuddles so much!"]},
  },
  {
    id: 'peep',
    species: 'chick',
    name: 'Peep',
    title: 'The Tiny Boss',
    bio: 'Little chick, huge to-do list. Originally “Pip” in Pixel Pals — renamed so it doesn’t clash with sleepy Pip.',
    traits: ['Driven', 'Bossy', 'Hyper'],
    stats: { energy: 85, focus: 96, chaos: 40, charm: 80 },
    palette: { body: '#FFE35C', belly: '#FFF3A6', accent: '#FFB84D', cheek: '#FF9E7D' },
    accessory: 'crown',
    personalityId: 'workaholic',
    quotes: ["Productivity time!", "what's next on the list?"],
    petQuotes: ["you're my favorite dev", "teamwork ♡"],
    feedQuotes: ["lunch break! (5 min)", "berry good snack"],
    onPetAction: 'happy',
    onFeedAction: 'working',
    actionQuotes: {"idle": ["Productivity time!", "what's next on the list?"], "walk": ["brisk walk! meetings!", "tip-tap-tip-tap"], "run": ["running late!!", "DEADLINE!"], "happy": ["Task done! ✅", "promotion!!"], "sad": ["missed the deadline...", "bug in prod... 💧"], "typing": ["shipping code!", "git push --force 😬"], "working": ["building stuff!", "hard hat. hard work."], "sleep": ["power nap (5 min)", "zzz... sprint planning..."], "eat": ["lunch break! (5 min)", "berry good snack"], "dance": ["standup? dance-up!", "Friday vibes!"], "grumpy": ["WHO BROKE THE BUILD", "cheep! cheep! CHEEEP!"], "love": ["you're my favorite dev", "teamwork ♡"], "wave": ["good morning team!", "hello! quick sync?"], "think": ["brainstorming...", "IDEA! ship it!"]},
  },
];

export interface PersonalityPreset {
  id: string;
  name: string;
  tagline: string;
  description: string;
  stats: PetStats;
  title: string;
  onPetAction: string;
  onFeedAction: string;
  quotes: string[];
  petQuotes: string[];
  feedQuotes: string[];
}

export const PERSONALITIES: Record<string, PersonalityPreset> = {
  sweetheart: {
    id: 'sweetheart',
    name: 'Sweetheart',
    tagline: 'Loves hugs & cheering you on',
    description: 'Craves affection, hops with joy when petted and showers the room with hearts.',
    stats: { energy: 68, focus: 44, chaos: 22, charm: 99 },
    title: 'The Sweetheart',
    onPetAction: 'love',
    onFeedAction: 'happy',
    quotes: ['hug time?', 'you are my favorite!', 'sending warm fuzzies', 'best human ever!'],
    petQuotes: ['yay!! hugs!!', 'never let go~', 'purrr-fect!'],
    feedQuotes: ['thank you!!', 'yummy for my tummy!'],
  },
  chaotic: {
    id: 'chaotic',
    name: 'Chaos Gremlin',
    tagline: 'Zoomies, sprints & silly antics',
    description: 'Infinite battery, zero impulse control. Sprints across the habitat and dances on keyboards.',
    stats: { energy: 98, focus: 20, chaos: 96, charm: 76 },
    title: 'The Chaos Gremlin',
    onPetAction: 'happy',
    onFeedAction: 'run',
    quotes: ['CHAOS!!', 'catch me if you can', '*screams in binary*', 'i am speed'],
    petQuotes: ['TOO SLOW!!', '*scurries away*', 'hehe that was nice'],
    feedQuotes: ['FUEL FOR ZOOMIES!', 'CHOMP!!'],
  },
  sleepy: {
    id: 'sleepy',
    name: 'Sleepyhead',
    tagline: 'Naps, snacks & cozy dreams',
    description: 'Perpetually drowsy. Prefers snoozing on the floor and waking up only for snacks.',
    stats: { energy: 20, focus: 26, chaos: 14, charm: 88 },
    title: 'The Sleepyhead',
    onPetAction: 'sleep',
    onFeedAction: 'sleep',
    quotes: ['so... sleepy...', 'nap o’clock', 'zzz...', 'pillow... where...'],
    petQuotes: ['mm... don’t stop...', '*dozes off mid-boop*'],
    feedQuotes: ['food coma incoming...', 'nom... zzz'],
  },
  shy: {
    id: 'shy',
    name: 'Shy Dreamer',
    tagline: 'Soft, poetic & tender-hearted',
    description: 'Blushes easily, floats a little and occasionally sheds a dramatic 1px tear.',
    stats: { energy: 36, focus: 60, chaos: 12, charm: 95 },
    title: 'The Shy Dreamer',
    onPetAction: 'love',
    onFeedAction: 'happy',
    quotes: ['h-hello...', 'do you like clouds?', '*peeks shyly*', 'small steps...'],
    petQuotes: ['!! ♥', '*very happy*', 'thank you kindly...'],
    feedQuotes: ['oh! for me?', 'yum...'],
  },
  workaholic: {
    id: 'workaholic',
    name: 'Workaholic',
    tagline: 'Types 900 WPM & builds things',
    description: 'Lives at their laptop and with hammer in paw. Ships code and birdhouses before breakfast.',
    stats: { energy: 56, focus: 100, chaos: 35, charm: 72 },
    title: 'The Workaholic',
    onPetAction: 'wave',
    onFeedAction: 'working',
    quotes: ['status: compiling', 'back in 5 (never)', 'agile! synergy!', 'build succeeded!'],
    petQuotes: ['Break time? 0.5s logged.', 'Acknowledged!'],
    feedQuotes: ['Calories loaded. Back to work.', 'Fuel acquired!'],
  },
  sassy: {
    id: 'sassy',
    name: 'Sassy Star',
    tagline: 'Dramatic, confident & fabulous',
    description: 'Walks like it owns the runway. Dramatic when ignored, fabulous when admired.',
    stats: { energy: 74, focus: 48, chaos: 70, charm: 92 },
    title: 'The Sassy Star',
    onPetAction: 'wave',
    onFeedAction: 'dance',
    quotes: ['obviously the cutest', 'look at me~', '*flips hair*', 'yes, worship me'],
    petQuotes: ['finally, someone has taste!', 'yes, right there~'],
    feedQuotes: ['gourmet! as expected', '*chef kiss*'],
  },
};

/** Weighted autonomous action selector driven by personality & stats. */
export function chooseAutonomousAction(pet: PetSpec, allActions: ActionDef[], currentId?: string, needs?: PetNeeds): string {
  const s = pet.stats;
  const w: Record<string, number> = {
    idle: 8 + Math.max(0, 50 - s.energy) * 0.1,
    walk: 10 + s.energy * 0.14,
    run: Math.max(0.5, (s.energy - 40) * 0.3 + s.chaos * 0.22),
    happy: 4 + s.charm * 0.1,
    love: s.charm * 0.07,
    sad: pet.personalityId === 'shy' ? 9 : pet.personalityId === 'sassy' ? 5 : 0.5,
    working: s.focus * 0.28,
    typing: s.focus * 0.34,
    sleep: Math.max(1, (100 - s.energy) * 0.45),
    eat: 7 + (pet.personalityId === 'sleepy' ? 15 : 0),
    dance: 3 + s.charm * 0.06 + s.chaos * 0.08,
    wave: 2 + s.charm * 0.04,
    play: 3 + s.energy * 0.05 + s.chaos * 0.05,
    think: 2 + s.focus * 0.05,
    grumpy: 0.3,
  };

  // Needs drive behaviour: hungry pets eat, tired pets nap, lonely pets get sad or grumpy.
  if (needs) {
    const hunger = Math.max(0, 45 - needs.fullness);
    const tired = Math.max(0, 40 - needs.energy);
    const lonely = Math.max(0, 40 - needs.joy);
    w.eat += hunger * 1.6;
    w.sleep += tired * 2.2;
    w.sad += lonely * 0.9;
    w.grumpy += (hunger + lonely) * 0.35;
    if (tired > 0) {
      w.run *= 0.2;
      w.dance *= 0.3;
      w.play *= 0.3;
    }
    if (needs.fullness > 92) w.eat *= 0.15;
    if (needs.energy > 92) w.sleep *= 0.15;
  }

  const ids = Object.keys(w);
  // Include custom actions so user-created moves show up in autonomous play!
  for (const a of allActions) {
    if (a.category === 'custom') {
      w[a.id] = (Date.now() - (a.createdAt ?? 0) < 90000 ? 45 : 16);
      ids.push(a.id);
    }
  }

  let total = 0;
  const entries = ids.map((id) => {
    let weight = w[id] ?? 0;
    if (id === currentId && id !== 'sleep') weight *= 0.35; // variety!
    total += weight;
    return { id, weight };
  });

  let r = Math.random() * total;
  for (const e of entries) {
    r -= e.weight;
    if (r <= 0) return e.id;
  }
  return 'idle';
}

export function describeCurrentAction(actionId: string): string {
  switch (actionId) {
    case 'idle': return 'Chilling out';
    case 'walk': return 'Strolling around';
    case 'run': return 'Zoomies mode!';
    case 'happy': return 'Jumping for joy';
    case 'love': return 'Feeling extra loved';
    case 'sad': return 'Needs a little boop';
    case 'working': return 'Hard at work';
    case 'typing': return 'Typing 900 WPM';
    case 'sleep': return 'Fast asleep';
    case 'eat': return 'Munching snacks';
    case 'dance': return 'Busting a move';
    case 'wave': return 'Saying hello!';
    case 'play': return 'Playing with a ball';
    case 'think': return 'Deep in thought';
    case 'grumpy': return 'Feeling grumpy';
    default: return 'Doing its own thing';
  }
}

export const ROSTER_IDLE_ACTIONS: Record<string, string> = {
  mochi: 'love',
  neko: 'run',
  chick: 'sleep',
  bloop: 'idle',
  mecha: 'typing',
  tabby: 'sleep',
  pup: 'run',
  lop: 'idle',
  panda: 'eat',
  kitty: 'happy',
};

export function getRosterIdleAction(pet: PetSpec): string {
  const preferred = ({ chaotic: 'run', sleepy: 'sleep', workaholic: 'typing', sweetheart: 'love' } as Record<string, string>)[pet.personalityId]
    ?? ROSTER_IDLE_ACTIONS[pet.species] ?? 'idle';
  return getSpeciesPreviewAction(pet.species, preferred);
}

/** Speech line for an action: per-action lines first, then general quotes. */
export function quoteFor(pet: PetSpec, actionId: string): string {
  const pool = pet.actionQuotes?.[actionId]?.length ? pet.actionQuotes[actionId] : pet.quotes;
  return pool[Math.floor(Math.random() * pool.length)] ?? '...';
}
