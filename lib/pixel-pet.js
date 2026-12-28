let U = 0;
function ae(e = "f") {
  return U += 1, `${e}-${Date.now().toString(36)}-${U}`;
}
function q(e = {}) {
  return {
    id: e.id ?? ae("frame"),
    dy: e.dy ?? 0,
    dx: e.dx ?? 0,
    earMood: e.earMood ?? "normal",
    armL: e.armL ?? "down",
    armR: e.armR ?? "down",
    leg: e.leg ?? "stand",
    eye: e.eye ?? "normal",
    mouth: e.mouth,
    // undefined lets species default mouth shine
    prop: e.prop ?? "none",
    emote: e.emote ?? "none",
    overrides: e.overrides ? { ...e.overrides } : void 0
  };
}
const G = [
  {
    id: "idle",
    name: "Idle",
    icon: "sparkles",
    category: "builtin",
    description: "Gentle breathing with natural blinks.",
    fps: 2,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "idle-1", dy: 0, eye: "normal" },
      { id: "idle-2", dy: -1, eye: "normal" }
    ]
  },
  {
    id: "walk",
    name: "Walking",
    icon: "footprints",
    category: "builtin",
    description: "A bouncy little stroll across the room.",
    fps: 7,
    loop: !0,
    moveSpeed: 8,
    frames: [
      { id: "walk-1", dy: 0, leg: "left", dx: 0 },
      { id: "walk-2", dy: -1, leg: "stand", dx: 0 },
      { id: "walk-3", dy: 0, leg: "right", dx: 0 },
      { id: "walk-4", dy: -1, leg: "stand", dx: 0 }
    ]
  },
  {
    id: "run",
    name: "Zoomies",
    icon: "zap",
    category: "builtin",
    description: "3 AM sprint mode. No brakes installed.",
    fps: 13,
    loop: !0,
    moveSpeed: 34,
    frames: [
      { id: "run-1", dy: -1, dx: 1, leg: "left", eye: "happy", mouth: "open", armL: "out", armR: "down" },
      { id: "run-2", dy: -2, dx: 2, leg: "tuck", eye: "happy", mouth: "open", armL: "up", armR: "down" },
      { id: "run-3", dy: -1, dx: 1, leg: "right", eye: "happy", mouth: "open", armL: "down", armR: "out" },
      { id: "run-4", dy: -1, dx: 2, leg: "tuck", eye: "happy", mouth: "open", armL: "down", armR: "up" }
    ]
  },
  {
    id: "happy",
    name: "Happy",
    icon: "sparkles",
    category: "builtin",
    description: "Jumps for joy with ^^ eyes and sparkles!",
    fps: 6,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "happy-1", dy: 1, leg: "tuck", armL: "out", armR: "out", eye: "happy", mouth: "open" },
      { id: "happy-2", dy: -3, leg: "tuck", earMood: "up", armL: "up", armR: "up", eye: "happy", mouth: "open", emote: "sparkle" },
      { id: "happy-3", dy: -1, leg: "tuck", earMood: "up", armL: "up", armR: "up", eye: "happy", mouth: "open", emote: "sparkle" },
      { id: "happy-4", dy: 0, leg: "stand", armL: "down", armR: "down", eye: "happy", mouth: "smile" }
    ]
  },
  {
    id: "love",
    name: "Love",
    icon: "heart",
    category: "builtin",
    description: "Heart eyes, floating hearts and warm fuzzies.",
    fps: 3,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "love-1", dy: 0, dx: 0, eye: "heart", mouth: "cat", armL: "hold", armR: "hold", emote: "hearts" },
      { id: "love-2", dy: -1, dx: 0, eye: "heart", mouth: "open", armL: "out", armR: "out", emote: "hearts" }
    ]
  },
  {
    id: "sad",
    name: "Sad",
    icon: "cloudRain",
    category: "builtin",
    description: "Droopy ears, big puppy eyes and pixel tears.",
    fps: 2,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "sad-1", dy: 1, dx: 0, earMood: "droop", leg: "sit", armL: "down", armR: "down", eye: "sad", mouth: "sad", emote: "tear" },
      { id: "sad-2", dy: 1, dx: 0, earMood: "droop", leg: "sit", armL: "down", armR: "down", eye: "sad", mouth: "sad", emote: "tear" }
    ]
  },
  {
    id: "working",
    name: "Working",
    icon: "hammer",
    category: "builtin",
    description: "Hard hat on! Hammers, sparks and craftsmanship.",
    fps: 6,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "work-1", dy: 0, armR: "up", armL: "hold", eye: "focus", mouth: "flat", prop: "hammer" },
      { id: "work-2", dy: -1, armR: "up", armL: "hold", eye: "focus", mouth: "smile", prop: "hammer" },
      { id: "work-3", dy: 1, armR: "down", armL: "down", eye: "focus", mouth: "open", prop: "hammer", emote: "spark" },
      { id: "work-4", dy: 0, armR: "down", armL: "down", eye: "happy", mouth: "smile", prop: "hammer", emote: "spark" }
    ]
  },
  {
    id: "typing",
    name: "Typing",
    icon: "laptop",
    category: "builtin",
    description: "Rapid-fire paw typing on a laptop with live code.",
    fps: 10,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "type-1", dy: 0, leg: "sit", eye: "focus", prop: "laptop", emote: "code" },
      { id: "type-2", dy: 0, leg: "sit", eye: "focus", mouth: "smile", prop: "laptop", emote: "code" }
    ]
  },
  {
    id: "sleep",
    name: "Sleep",
    icon: "moon",
    category: "builtin",
    description: "Peaceful shut-eye with floating Zzz.",
    fps: 1.5,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "sleep-1", dy: 2, leg: "sit", earMood: "droop", eye: "closed", mouth: "o", emote: "zzz" },
      { id: "sleep-2", dy: 1, leg: "sit", earMood: "droop", eye: "closed", mouth: "flat", emote: "zzz" }
    ]
  },
  {
    id: "eat",
    name: "Snack",
    icon: "cookie",
    category: "builtin",
    description: "Nibbling onigiri with flying crumbs.",
    fps: 6,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "eat-1", dy: 0, armL: "hold", armR: "hold", eye: "happy", prop: "onigiri" },
      { id: "eat-2", dy: 1, armL: "hold", armR: "hold", eye: "happy", mouth: "yum", prop: "onigiri" }
    ]
  },
  {
    id: "dance",
    name: "Dance",
    icon: "music",
    category: "builtin",
    description: "Wiggles side to side with musical notes.",
    fps: 6,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "dance-1", dx: -2, dy: 0, leg: "left", armL: "up", armR: "out", eye: "happy", mouth: "cat", emote: "note" },
      { id: "dance-2", dx: 0, dy: -2, leg: "tuck", armL: "out", armR: "out", eye: "happy", mouth: "open", emote: "note" },
      { id: "dance-3", dx: 2, dy: 0, leg: "right", armL: "out", armR: "up", eye: "wink", mouth: "cat", emote: "note" },
      { id: "dance-4", dx: 0, dy: -2, leg: "tuck", armL: "up", armR: "out", eye: "happy", mouth: "open", emote: "note" }
    ]
  },
  {
    id: "wave",
    name: "Wave",
    icon: "hand",
    category: "builtin",
    description: "Says hello with an enthusiastic paw wave.",
    fps: 5,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "wave-1", dx: 0, dy: 0, armL: "wave", armR: "down", eye: "happy", mouth: "smile", emote: "sparkle" },
      { id: "wave-2", dx: 1, dy: -1, armL: "up", armR: "down", eye: "wink", mouth: "open", emote: "none" }
    ]
  },
  {
    id: "play",
    name: "Play",
    icon: "star",
    category: "builtin",
    description: "Bounces a beach ball around. Great for joy!",
    fps: 6,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "play-1", dy: 0, leg: "left", armL: "down", armR: "out", eye: "happy", mouth: "open", prop: "ball" },
      { id: "play-2", dy: -2, leg: "tuck", armL: "up", armR: "up", eye: "wide", mouth: "o", prop: "ball" },
      { id: "play-3", dy: -1, leg: "right", armL: "out", armR: "down", eye: "happy", mouth: "open", prop: "ball" },
      { id: "play-4", dy: 0, leg: "stand", armL: "down", armR: "out", eye: "happy", mouth: "cat", prop: "ball" }
    ]
  },
  {
    id: "think",
    name: "Think",
    icon: "sparkles",
    category: "builtin",
    description: "Ponders life’s big questions with a floating “?”.",
    fps: 2,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "think-1", dy: 0, dx: -1, armL: "down", armR: "hold", eye: "focus", mouth: "flat", emote: "question" },
      { id: "think-2", dy: 0, dx: 1, armL: "down", armR: "hold", eye: "normal", mouth: "o", emote: "question" }
    ]
  },
  {
    id: "grumpy",
    name: "Grumpy",
    icon: "cloudRain",
    category: "builtin",
    description: "Huffs and puffs. Happens when needs are ignored!",
    fps: 5,
    loop: !0,
    moveSpeed: 0,
    frames: [
      { id: "grumpy-1", dy: 1, dx: -1, earMood: "droop", eye: "focus", mouth: "flat", emote: "steam", armL: "out", armR: "out" },
      { id: "grumpy-2", dy: 0, dx: 1, earMood: "droop", eye: "focus", mouth: "sad", emote: "steam", armL: "down", armR: "down" }
    ]
  }
], $e = [
  {
    name: "Coffee Break",
    icon: "cookie",
    description: "Sips a hot mug of pixel coffee with rising steam.",
    fps: 3,
    moveSpeed: 0,
    frames: [
      { dy: 0, eye: "normal", mouth: "smile", prop: "coffee", armL: "hold", armR: "hold", emote: "none" },
      { dy: 0, eye: "closed", mouth: "smile", prop: "coffee", armL: "hold", armR: "hold", emote: "sparkle" }
    ]
  },
  {
    name: "Power Gamer",
    icon: "zap",
    description: "Locked in on a handheld gamepad, mashing buttons.",
    fps: 8,
    moveSpeed: 0,
    frames: [
      { dy: 0, eye: "focus", mouth: "flat", prop: "gamepad", armL: "hold", armR: "hold", emote: "none" },
      { dy: 1, eye: "wide", mouth: "open", prop: "gamepad", armL: "hold", armR: "hold", emote: "sparkle" }
    ]
  },
  {
    name: "Bookworm",
    icon: "sparkles",
    description: "Reads a cute storybook and learns new tricks.",
    fps: 2,
    moveSpeed: 0,
    frames: [
      { dy: 0, eye: "normal", mouth: "smile", prop: "book", emote: "none" },
      { dy: -1, eye: "happy", mouth: "cat", prop: "book", emote: "sparkle" }
    ]
  },
  {
    name: "Zoom Walk",
    icon: "footprints",
    description: "Walks jauntily around the room with happy hops.",
    fps: 8,
    moveSpeed: 12,
    frames: [
      { dy: 0, leg: "left", armL: "wave", eye: "happy", mouth: "cat" },
      { dy: -1, leg: "stand", armL: "up", eye: "happy", mouth: "cat" },
      { dy: 0, leg: "right", armL: "wave", eye: "happy", mouth: "cat" },
      { dy: -1, leg: "stand", armL: "up", eye: "happy", mouth: "cat" }
    ]
  },
  {
    name: "Tantrum",
    icon: "cloudRain",
    description: "Huffs and puffs steam from both sides of head.",
    fps: 6,
    moveSpeed: 0,
    frames: [
      { dy: 1, dx: -1, earMood: "droop", eye: "focus", mouth: "flat", emote: "steam", armL: "out", armR: "out" },
      { dy: 0, dx: 1, earMood: "droop", eye: "sad", mouth: "sad", emote: "steam", armL: "out", armR: "out" }
    ]
  },
  {
    name: "Bouquet Hug",
    icon: "heart",
    description: "Sways lovingly while holding a flower bouquet.",
    fps: 3,
    moveSpeed: 0,
    frames: [
      { dx: -1, dy: 0, eye: "heart", mouth: "smile", prop: "flower", emote: "hearts" },
      { dx: 1, dy: -1, eye: "heart", mouth: "open", prop: "flower", emote: "hearts" }
    ]
  }
], _ = [
  {
    id: "mochi",
    species: "mochi",
    name: "Mochi",
    title: "The Sweetheart",
    bio: "Steamed at 100°C from pure affection firmware. Believes every problem on earth can be solved with a hug and warm milk.",
    traits: ["Affectionate", "Loyal", "Cuddlebug"],
    stats: { energy: 68, focus: 44, chaos: 22, charm: 99 },
    palette: { body: "#FFB3C7", belly: "#FFF6F0", accent: "#FF5D8F", cheek: "#FF5D8F" },
    accessory: "none",
    personalityId: "sweetheart",
    quotes: ["did you drink water?", "you + me = besties", "i saved you a hug!", "mochi roll~~", "you are doing great!"],
    petQuotes: ["hehe that tickles!", "best day ever!!", "more pets please~", "love you 3000 bits!"],
    feedQuotes: ["yum yum! thank you!", "so tasty!!", "*happy munching*"],
    onPetAction: "love",
    onFeedAction: "happy",
    actionQuotes: { sleep: ["dreaming of you~", "zzz... hugs..."], eat: ["mochi loves snacks!"], play: ["catch!! hehe"], think: ["how to give more hugs?"], grumpy: ["hmph... no hugs today?"] }
  },
  {
    id: "byte",
    species: "neko",
    name: "Byte",
    title: "The Chaos Gremlin",
    bio: "Compiled at 3:00 AM with zero error handling. Knocks coffee off desks for science and purrs at 56,000 baud.",
    traits: ["Chaotic", "Zoomies", "Mischievous"],
    stats: { energy: 98, focus: 22, chaos: 96, charm: 78 },
    palette: { body: "#7CE8C4", belly: "#F2FFF9", accent: "#FF6B9D", cheek: "#FF94B8" },
    accessory: "none",
    personalityId: "chaotic",
    quotes: ["i pushed a cup off", "ZOOM ZOOM ZOOM", "meow.exe", "3am is MY hour", "*chews ethernet cable*"],
    petQuotes: ["p-purr... i mean MEOW", "enough boops!! ...purrr", "*purrs like a modem*", "bold move, human"],
    feedQuotes: ["CHOMP CHOMP!", "sugar rush!! BRB!", "MORE!! MORE!!"],
    onPetAction: "happy",
    onFeedAction: "run",
    actionQuotes: { run: ["ZOOOOM", "can’t stop won’t stop"], play: ["BALL! BALL! BALL!"], think: ["plotting chaos..."], grumpy: ["*hisses in binary*"], sleep: ["*twitches mid-dream*"] }
  },
  {
    id: "pip",
    species: "chick",
    name: "Pip",
    title: "The Sleepy Snacker",
    bio: "Runs on crumbs, warm sunbeams, and sixteen-hour naps. Recharges via photosynthesis and tiny pancakes.",
    traits: ["Sleepy", "Snack-driven", "Chill"],
    stats: { energy: 22, focus: 30, chaos: 16, charm: 90 },
    palette: { body: "#FFE066", belly: "#FFF6CC", accent: "#FF8A3D", cheek: "#FF9E7D" },
    accessory: "none",
    personalityId: "sleepy",
    quotes: ["five more minutes...", "is it snack o’clock?", "zzz... pancake... zzz", "*tiny yawn*", "sunbeams are nice"],
    petQuotes: ["*sleepy chirp*", "too cozy to wake...", "mm... warm hands..."],
    feedQuotes: ["PANCAKE?!", "*instant awake!* OM NOM", "tasty... nap time..."],
    onPetAction: "sleep",
    onFeedAction: "sleep",
    actionQuotes: { sleep: ["zzz... pancake...", "five more hours..."], eat: ["OM NOM NOM"], think: ["is it snack time?"], grumpy: ["too early for this"], play: ["*sleepy bounce*"] }
  },
  {
    id: "bloop",
    species: "bloop",
    name: "Bloop",
    title: "The Shy Dreamer",
    bio: "A little raincloud spirit running on empathy firmware. Floats slightly off the ground because kindness lifts it up.",
    traits: ["Shy", "Empathetic", "Poetic"],
    stats: { energy: 38, focus: 62, chaos: 12, charm: 95 },
    palette: { body: "#A8D8FF", belly: "#EAF7FF", accent: "#8B7CF6", cheek: "#FF9EBB" },
    accessory: "none",
    personalityId: "shy",
    quotes: ["um... hi there...", "*blushes in hex*", "clouds look soft today", "wrote a 1px poem...", "hope you are okay"],
    petQuotes: ["*happy sniffle* thanks...", "d-did you mean it?", "heart.exe is racing!"],
    feedQuotes: ["f-for me?", "*one happy tear*", "so yummy..."],
    onPetAction: "love",
    onFeedAction: "happy",
    actionQuotes: { sad: ["*drizzles softly*"], think: ["what do clouds dream of?"], play: ["w-wanna play?"], grumpy: ["i’m... a little upset"], love: ["you’re so kind..."] }
  },
  {
    id: "dot",
    species: "mecha",
    name: "Dot",
    title: "The Workaholic",
    bio: 'Vintage office hardware with 64MB of RAM and infinite ambition. Allergic to the phrase "let’s circle back".',
    traits: ["Diligent", "Caffeinated", "Precise"],
    stats: { energy: 56, focus: 100, chaos: 38, charm: 74 },
    palette: { body: "#C4B5FD", belly: "#8EF9D2", accent: "#FF6B6B", cheek: "#FF8FA3" },
    accessory: "none",
    personalityId: "workaholic",
    quotes: ["compiling feelings...", "ship it!!", "just one more commit", "404 sleep not found", "fuel: 12% (need coffee)"],
    petQuotes: ["Pat logged. Nice.", "Purr protocol v2.4 on", "Focus meter rising!"],
    feedQuotes: ["Battery +40%!", "Coffee? COFFEE?", "Nom. Efficiency +10%."],
    onPetAction: "wave",
    onFeedAction: "working",
    actionQuotes: { typing: ["shipping v2.0!", "merge conflict resolved"], working: ["building... 87%"], think: ["refactoring thoughts..."], grumpy: ["ERROR: patience overflow"], sleep: ["entering low-power mode"] }
  },
  // ── Pets merged from Pixel Pals & Mochi ──
  {
    id: "tora",
    species: "tabby",
    name: "Tora",
    title: "The Sassy Napper",
    bio: "A tabby who treats every sunbeam as a personal throne. Pretends not to care, secretly purrs at 120 decibels.",
    traits: ["Lazy", "Sassy", "Nap Pro"],
    stats: { energy: 30, focus: 24, chaos: 45, charm: 82 },
    palette: { body: "#FFB766", belly: "#FFE6C4", accent: "#FF9FB2", cheek: "#FF9FB2" },
    accessory: "none",
    personalityId: "sassy",
    quotes: ["I'm busy. Being cute.", "...yeah.", "what if... nap?"],
    petQuotes: ["you may pet me.", "purr purr purr", "mrrp! (tell no one)"],
    feedQuotes: ["fish. now.", "nom. acceptable."],
    onPetAction: "love",
    onFeedAction: "eat",
    actionQuotes: { idle: ["...yeah.", "I'm busy. Being cute."], walk: ["fine, I'll walk.", "stretching. barely."], run: ["3am zoomies!", "catch me. you can't."], happy: ["ok that's... nice.", "mrrp! (tell no one)"], sad: ["no treats today...", "meow... 💧"], typing: ["asdfjkl; sorry.", "I live here now."], working: ["working. kinda.", "knocked it off the table."], sleep: ["zzz... 5 more minutes", "nap #7 of the day"], eat: ["fish. now.", "nom. acceptable."], dance: ["don't look at me.", "my moves are purrfect"], grumpy: ["HISSSS!", "you moved my box."], love: ["you may pet me.", "purr purr purr"], wave: ["oh. it is you.", "hi. bye."], think: ["what if... nap?", "plotting world domination"] }
  },
  {
    id: "biscuit",
    species: "pup",
    name: "Biscuit",
    title: "The Golden Goofball",
    bio: "Zoomies, snacks and unlimited love. Has never met a stranger, only best friends it hasn’t licked yet.",
    traits: ["Energetic", "Loyal", "Goofy"],
    stats: { energy: 97, focus: 40, chaos: 70, charm: 98 },
    palette: { body: "#F4C780", belly: "#FFF1D8", accent: "#B9773F", cheek: "#D9906A" },
    accessory: "none",
    personalityId: "chaotic",
    quotes: ["Is it walk time?!", "I'm a good boy!", "BALL!!!"],
    petQuotes: ["I LOVE YOU!!", "best friend!!", "tail go brrr"],
    feedQuotes: ["BONE!!! BONE!!!", "om nom nom!"],
    onPetAction: "happy",
    onFeedAction: "run",
    actionQuotes: { idle: ["Is it walk time?!", "I'm a good boy!"], walk: ["Walkies!!", "sniff sniff sniff"], run: ["ZOOOOM!", "FETCH FETCH FETCH"], happy: ["BEST DAY EVER!", "you're home!!"], sad: ["did I do bad...?", "whimper..."], typing: ["w00f.exe running", "typing with paws!"], working: ["I dig this job!", "good boy overtime!"], sleep: ["zzz... squirrel...", "chasing dreams..."], eat: ["BONE!!! BONE!!!", "om nom nom!"], dance: ["wiggle wiggle!", "tail go brrr"], grumpy: ["GRRR... the mailman!", "bad vacuum!"], love: ["I LOVE YOU!!", "best friend!!"], wave: ["HI HI HI!", "hello friend!!"], think: ["...ball?", "BALL!!!"] }
  },
  {
    id: "clover",
    species: "lop",
    name: "Clover",
    title: "The Gentle Dreamer",
    bio: "A shy bunny who writes tiny poems in a pocket diary and hops away from loud noises.",
    traits: ["Shy", "Gentle", "Dreamer"],
    stats: { energy: 45, focus: 60, chaos: 10, charm: 93 },
    palette: { body: "#FBE3EF", belly: "#FFFFFF", accent: "#FF9CC4", cheek: "#FF9CC4" },
    accessory: "none",
    personalityId: "shy",
    quotes: ["um... hi...", "is anyone looking?", "dear diary..."],
    petQuotes: ["you're so kind...", "♡ thank you ♡"],
    feedQuotes: ["carrot!! crunch!", "nibble nibble"],
    onPetAction: "love",
    onFeedAction: "eat",
    actionQuotes: { idle: ["um... hi...", "is anyone looking?"], walk: ["hop... hop...", "tiptoe..."], run: ["eep! run!", "the shadows!"], happy: ["yay! (quietly)", "I did it!"], sad: ["sniff... it's ok...", "I'm fine... 💧"], typing: ["writing a diary...", "dear diary..."], working: ["careful... careful...", "I'll do my best..."], sleep: ["zzz... carrots...", "so cozy..."], eat: ["carrot!! crunch!", "nibble nibble"], dance: ["nobody's watching... right?", "hop hop hop!"], grumpy: ["I'm... a little mad.", "rawr?? (softly)"], love: ["you're so kind...", "♡ thank you ♡"], wave: ["h-hello...", "hi... *tiny wave*"], think: ["what if they hate it...", "oh! I got it!"] }
  },
  {
    id: "bamboo",
    species: "panda",
    name: "Bamboo",
    title: "The Chill Foodie",
    bio: "Slow, snacky and always chill. Measures time in bamboo shoots and naps.",
    traits: ["Chill", "Foodie", "Cuddly"],
    stats: { energy: 35, focus: 38, chaos: 18, charm: 90 },
    palette: { body: "#FBFAF4", belly: "#FFFFFF", accent: "#3E3A4F", cheek: "#FFB3C7" },
    accessory: "none",
    personalityId: "sleepy",
    quotes: ["just vibing~", "life is good.", "what's for lunch?"],
    petQuotes: ["aww, hugs?", "I love snacks... and you"],
    feedQuotes: ["crunch crunch~", "best. day. ever."],
    onPetAction: "love",
    onFeedAction: "eat",
    actionQuotes: { idle: ["just vibing~", "life is good."], walk: ["slow & steady.", "waddle waddle"], run: ["rolling away!", "I'm not built for this"], happy: ["yay yay~", "snacks soon?"], sad: ["out of bamboo...", "it's ok. tea?"], typing: ["typing... slowly.", "one key per snack"], working: ["break time soon?", "bamboo-powered!"], sleep: ["zzz... bamboo...", "naptime again~"], eat: ["crunch crunch~", "best. day. ever."], dance: ["rolling groove~", "belly wiggle!"], grumpy: ["who ate my bamboo?!", "grr... hungry."], love: ["aww, hugs?", "I love snacks... and you"], wave: ["hi hi~", "hello, friend"], think: ["what's for lunch?", "BAMBOO. of course."] }
  },
  {
    id: "momo",
    species: "kitty",
    name: "Momo",
    title: "The Meadow Kitty",
    bio: "Your tiny pixel pet from the meadow. Keep it fed, rested and happy, and it will bounce with joy.",
    traits: ["Playful", "Cuddly", "Curious"],
    stats: { energy: 72, focus: 35, chaos: 40, charm: 95 },
    palette: { body: "#FFD7A8", belly: "#FFF1DC", accent: "#FF9DB8", cheek: "#FF8FA8" },
    accessory: "none",
    personalityId: "sweetheart",
    quotes: ["Momo is just vibing...", "Pitter-patter! Off to explore.", "Best snack ever."],
    petQuotes: ["Momo loves cuddles so much!", "*happy purr*"],
    feedQuotes: ["Nom nom nom!", "Best snack ever!"],
    onPetAction: "love",
    onFeedAction: "happy",
    actionQuotes: { idle: ["just vibing and looking around..."], walk: ["Pitter-patter! Off to explore the meadow."], happy: ["Wheee!"], sad: ["feeling blue... maybe a cuddle?"], typing: ["Typing very important things."], sleep: ["Zzz... fluffy rice balls."], eat: ["Nom nom nom! Best snack ever."], play: ["Chasing the ball! Boing boing!"], love: ["Momo loves cuddles so much!"] }
  },
  {
    id: "peep",
    species: "chick",
    name: "Peep",
    title: "The Tiny Boss",
    bio: "Little chick, huge to-do list. Originally “Pip” in Pixel Pals — renamed so it doesn’t clash with sleepy Pip.",
    traits: ["Driven", "Bossy", "Hyper"],
    stats: { energy: 85, focus: 96, chaos: 40, charm: 80 },
    palette: { body: "#FFE35C", belly: "#FFF3A6", accent: "#FFB84D", cheek: "#FF9E7D" },
    accessory: "crown",
    personalityId: "workaholic",
    quotes: ["Productivity time!", "what's next on the list?"],
    petQuotes: ["you're my favorite dev", "teamwork ♡"],
    feedQuotes: ["lunch break! (5 min)", "berry good snack"],
    onPetAction: "happy",
    onFeedAction: "working",
    actionQuotes: { idle: ["Productivity time!", "what's next on the list?"], walk: ["brisk walk! meetings!", "tip-tap-tip-tap"], run: ["running late!!", "DEADLINE!"], happy: ["Task done! ✅", "promotion!!"], sad: ["missed the deadline...", "bug in prod... 💧"], typing: ["shipping code!", "git push --force 😬"], working: ["building stuff!", "hard hat. hard work."], sleep: ["power nap (5 min)", "zzz... sprint planning..."], eat: ["lunch break! (5 min)", "berry good snack"], dance: ["standup? dance-up!", "Friday vibes!"], grumpy: ["WHO BROKE THE BUILD", "cheep! cheep! CHEEEP!"], love: ["you're my favorite dev", "teamwork ♡"], wave: ["good morning team!", "hello! quick sync?"], think: ["brainstorming...", "IDEA! ship it!"] }
  }
], qe = {
  sweetheart: {
    id: "sweetheart",
    name: "Sweetheart",
    tagline: "Loves hugs & cheering you on",
    description: "Craves affection, hops with joy when petted and showers the room with hearts.",
    stats: { energy: 68, focus: 44, chaos: 22, charm: 99 },
    title: "The Sweetheart",
    onPetAction: "love",
    onFeedAction: "happy",
    quotes: ["hug time?", "you are my favorite!", "sending warm fuzzies", "best human ever!"],
    petQuotes: ["yay!! hugs!!", "never let go~", "purrr-fect!"],
    feedQuotes: ["thank you!!", "yummy for my tummy!"]
  },
  chaotic: {
    id: "chaotic",
    name: "Chaos Gremlin",
    tagline: "Zoomies, sprints & silly antics",
    description: "Infinite battery, zero impulse control. Sprints across the habitat and dances on keyboards.",
    stats: { energy: 98, focus: 20, chaos: 96, charm: 76 },
    title: "The Chaos Gremlin",
    onPetAction: "happy",
    onFeedAction: "run",
    quotes: ["CHAOS!!", "catch me if you can", "*screams in binary*", "i am speed"],
    petQuotes: ["TOO SLOW!!", "*scurries away*", "hehe that was nice"],
    feedQuotes: ["FUEL FOR ZOOMIES!", "CHOMP!!"]
  },
  sleepy: {
    id: "sleepy",
    name: "Sleepyhead",
    tagline: "Naps, snacks & cozy dreams",
    description: "Perpetually drowsy. Prefers snoozing on the floor and waking up only for snacks.",
    stats: { energy: 20, focus: 26, chaos: 14, charm: 88 },
    title: "The Sleepyhead",
    onPetAction: "sleep",
    onFeedAction: "sleep",
    quotes: ["so... sleepy...", "nap o’clock", "zzz...", "pillow... where..."],
    petQuotes: ["mm... don’t stop...", "*dozes off mid-boop*"],
    feedQuotes: ["food coma incoming...", "nom... zzz"]
  },
  shy: {
    id: "shy",
    name: "Shy Dreamer",
    tagline: "Soft, poetic & tender-hearted",
    description: "Blushes easily, floats a little and occasionally sheds a dramatic 1px tear.",
    stats: { energy: 36, focus: 60, chaos: 12, charm: 95 },
    title: "The Shy Dreamer",
    onPetAction: "love",
    onFeedAction: "happy",
    quotes: ["h-hello...", "do you like clouds?", "*peeks shyly*", "small steps..."],
    petQuotes: ["!! ♥", "*very happy*", "thank you kindly..."],
    feedQuotes: ["oh! for me?", "yum..."]
  },
  workaholic: {
    id: "workaholic",
    name: "Workaholic",
    tagline: "Types 900 WPM & builds things",
    description: "Lives at their laptop and with hammer in paw. Ships code and birdhouses before breakfast.",
    stats: { energy: 56, focus: 100, chaos: 35, charm: 72 },
    title: "The Workaholic",
    onPetAction: "wave",
    onFeedAction: "working",
    quotes: ["status: compiling", "back in 5 (never)", "agile! synergy!", "build succeeded!"],
    petQuotes: ["Break time? 0.5s logged.", "Acknowledged!"],
    feedQuotes: ["Calories loaded. Back to work.", "Fuel acquired!"]
  },
  sassy: {
    id: "sassy",
    name: "Sassy Star",
    tagline: "Dramatic, confident & fabulous",
    description: "Walks like it owns the runway. Dramatic when ignored, fabulous when admired.",
    stats: { energy: 74, focus: 48, chaos: 70, charm: 92 },
    title: "The Sassy Star",
    onPetAction: "wave",
    onFeedAction: "dance",
    quotes: ["obviously the cutest", "look at me~", "*flips hair*", "yes, worship me"],
    petQuotes: ["finally, someone has taste!", "yes, right there~"],
    feedQuotes: ["gourmet! as expected", "*chef kiss*"]
  }
};
function Ge(e, n, s, o) {
  const a = e.stats, r = {
    idle: 8 + Math.max(0, 50 - a.energy) * 0.1,
    walk: 10 + a.energy * 0.14,
    run: Math.max(0.5, (a.energy - 40) * 0.3 + a.chaos * 0.22),
    happy: 4 + a.charm * 0.1,
    love: a.charm * 0.07,
    sad: e.personalityId === "shy" ? 9 : e.personalityId === "sassy" ? 5 : 0.5,
    working: a.focus * 0.28,
    typing: a.focus * 0.34,
    sleep: Math.max(1, (100 - a.energy) * 0.45),
    eat: 7 + (e.personalityId === "sleepy" ? 15 : 0),
    dance: 3 + a.charm * 0.06 + a.chaos * 0.08,
    wave: 2 + a.charm * 0.04,
    play: 3 + a.energy * 0.05 + a.chaos * 0.05,
    think: 2 + a.focus * 0.05,
    grumpy: 0.3
  };
  if (o) {
    const i = Math.max(0, 45 - o.fullness), c = Math.max(0, 40 - o.energy), y = Math.max(0, 40 - o.joy);
    r.eat += i * 1.6, r.sleep += c * 2.2, r.sad += y * 0.9, r.grumpy += (i + y) * 0.35, c > 0 && (r.run *= 0.2, r.dance *= 0.3, r.play *= 0.3), o.fullness > 92 && (r.eat *= 0.15), o.energy > 92 && (r.sleep *= 0.15);
  }
  const l = Object.keys(r);
  for (const i of n)
    i.category === "custom" && (r[i.id] = Date.now() - (i.createdAt ?? 0) < 9e4 ? 45 : 16, l.push(i.id));
  let t = 0;
  const d = l.map((i) => {
    let c = r[i] ?? 0;
    return i === s && i !== "sleep" && (c *= 0.35), t += c, { id: i, weight: c };
  });
  let h = Math.random() * t;
  for (const i of d)
    if (h -= i.weight, h <= 0) return i.id;
  return "idle";
}
function _e(e, n) {
  const s = e.actionQuotes?.[n]?.length ? e.actionQuotes[n] : e.quotes;
  return s[Math.floor(Math.random() * s.length)] ?? "...";
}
const re = { fullness: -0.12, energy: -0.06, joy: -0.08 }, ie = {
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
  grumpy: { fullness: -0.1, energy: -0.1, joy: -0.1 }
}, I = (e) => Math.max(0, Math.min(100, e));
function Ue(e) {
  const n = e ? 55 + Math.round(e.stats.energy * 0.3) : 80;
  return { fullness: 82, energy: I(n), joy: 78 };
}
function ce(e, n, s = 1) {
  return {
    fullness: I(e.fullness + (n.fullness ?? 0) * s),
    energy: I(e.energy + (n.energy ?? 0) * s),
    joy: I(e.joy + (n.joy ?? 0) * s)
  };
}
function Xe(e, n, s) {
  return ce(e, ie[n] ?? re, s);
}
function le(e) {
  const n = Object.entries(e).sort((s, o) => s[1] - o[1]);
  return n[0][1] < 25 ? n[0][0] : null;
}
function Ke(e) {
  const n = (e.fullness + e.energy + e.joy) / 3, s = le(e);
  return s === "fullness" ? { label: "Hungry", emoji: "🍙" } : s === "energy" ? { label: "Sleepy", emoji: "😴" } : s === "joy" ? { label: "Lonely", emoji: "🥺" } : n > 75 ? { label: "Joyful", emoji: "✨" } : n > 50 ? { label: "Content", emoji: "🙂" } : { label: "Meh", emoji: "😐" };
}
const X = "#2A2433";
function de(e) {
  const n = e.replace("#", "").trim(), s = n.length === 3 ? n.split("").map((a) => a + a).join("") : n.padEnd(6, "0").slice(0, 6), o = parseInt(s, 16);
  return Number.isNaN(o) ? [255, 179, 199] : [o >> 16 & 255, o >> 8 & 255, o & 255];
}
function ye(e, n, s) {
  const o = (a) => Math.max(0, Math.min(255, Math.round(a)));
  return "#" + [o(e), o(n), o(s)].map((a) => a.toString(16).padStart(2, "0")).join("").toUpperCase();
}
function he(e, n, s) {
  e /= 255, n /= 255, s /= 255;
  const o = Math.max(e, n, s), a = Math.min(e, n, s);
  let r = 0, l = 0;
  const t = (o + a) / 2;
  if (o !== a) {
    const d = o - a;
    switch (l = t > 0.5 ? d / (2 - o - a) : d / (o + a), o) {
      case e:
        r = (n - s) / d + (n < s ? 6 : 0);
        break;
      case n:
        r = (s - e) / d + 2;
        break;
      default:
        r = (e - n) / d + 4;
        break;
    }
    r /= 6;
  }
  return [r * 360, l * 100, t * 100];
}
function ue(e, n, s) {
  e = (e % 360 + 360) % 360, n = Math.max(0, Math.min(100, n)) / 100, s = Math.max(0, Math.min(100, s)) / 100;
  const o = (1 - Math.abs(2 * s - 1)) * n, a = o * (1 - Math.abs(e / 60 % 2 - 1)), r = s - o / 2;
  let l = 0, t = 0, d = 0;
  return e < 60 ? [l, t, d] = [o, a, 0] : e < 120 ? [l, t, d] = [a, o, 0] : e < 180 ? [l, t, d] = [0, o, a] : e < 240 ? [l, t, d] = [0, a, o] : e < 300 ? [l, t, d] = [a, 0, o] : [l, t, d] = [o, 0, a], [(l + r) * 255, (t + r) * 255, (d + r) * 255];
}
function K(e, n) {
  const [s, o, a] = de(e), [r, l, t] = he(s, o, a), d = n < 0 ? t * (1 + n / 100) : t + (100 - t) * (n / 100), h = n < 0 ? Math.min(100, l * 1.08 + 3) : l, [i, c, y] = ue(r, h, d);
  return ye(i, c, y);
}
const me = {
  O: X,
  E: X,
  W: "#FFFFFF",
  S: "#2E2940",
  G: "#D6DAEA",
  g: "#9EA4C2",
  Y: "#FFD43B",
  y: "#F0A02E",
  R: "#FF5D73",
  r: "#D93D55",
  T: "#63C7FF",
  P: "#B794F6",
  F: "#52C77A",
  N: "#B97C4C"
};
function te(e) {
  return {
    ...me,
    B: e.body,
    D: K(e.body, -18),
    H: K(e.body, 38),
    L: e.belly,
    A: e.accent,
    C: e.cheek
  };
}
function Q(e, n) {
  return e ? e.startsWith("#") ? e.toUpperCase() : n[e] ?? e : null;
}
const Ze = [
  { name: "Strawberry Milk", body: "#FFB3C7", belly: "#FFF6F0", accent: "#FF5D8F", cheek: "#FF7A9E" },
  { name: "Cyber Mint", body: "#7CE8C4", belly: "#F2FFF9", accent: "#FF6B9D", cheek: "#FF94B8" },
  { name: "Sunny Butter", body: "#FFE066", belly: "#FFF6CC", accent: "#FF8A3D", cheek: "#FF9E7D" },
  { name: "Cloud Nine", body: "#A8D8FF", belly: "#EAF7FF", accent: "#8B7CF6", cheek: "#FF9EBB" },
  { name: "Grape Soda", body: "#C4B5FD", belly: "#8EF9D2", accent: "#FF6B6B", cheek: "#FF8FA3" },
  { name: "Peach Fuzz", body: "#FFC59E", belly: "#FFF8EE", accent: "#E8567F", cheek: "#FF8E6E" },
  { name: "Matcha Mochi", body: "#B8E986", belly: "#F6FFE9", accent: "#FF8FAB", cheek: "#F08CAE" },
  { name: "Lavender Milk", body: "#D6C7FF", belly: "#F9F4FF", accent: "#6C63FF", cheek: "#FF9EC4" },
  { name: "Berry Sorbet", body: "#E879A9", belly: "#FFEAF3", accent: "#FFF1D0", cheek: "#FFB3C7" },
  { name: "Taro Boba", body: "#9C82D4", belly: "#F3EAFF", accent: "#FFD166", cheek: "#FF9BB3" },
  { name: "Midnight Vapor", body: "#5D6B9E", belly: "#7CF7D4", accent: "#FF7AC6", cheek: "#FF7AC6" },
  { name: "Choco Milk", body: "#C49A7C", belly: "#FFF3E4", accent: "#6B4C3B", cheek: "#FF9E9E" }
], M = 24, P = -10, O = 33, S = -12, x = 27, Z = O - P + 1;
class v {
  data;
  constructor() {
    this.data = new Array(Z * (x - S + 1)).fill(null);
  }
  idx(n, s) {
    const o = Math.round(n), a = Math.round(s);
    return o < P || o > O || a < S || a > x ? -1 : (a - S) * Z + (o - P);
  }
  get(n, s) {
    const o = this.idx(n, s);
    return o < 0 ? null : this.data[o];
  }
  set(n, s, o) {
    const a = this.idx(n, s);
    a >= 0 && (this.data[a] = o);
  }
  onBody(n, s, o) {
    const a = this.get(n, s);
    (a === "B" || a === "D" || a === "H" || a === "L") && this.set(n, s, o);
  }
  onFill(n, s, o) {
    const a = this.get(n, s);
    a !== null && a !== "O" && this.set(n, s, o);
  }
  symSet(n, s, o) {
    this.set(n, s, o), this.set(23 - n, s, o);
  }
  symBody(n, s, o) {
    this.onBody(n, s, o), this.onBody(23 - n, s, o);
  }
  rect(n, s, o, a, r) {
    for (let l = Math.min(s, a); l <= Math.max(s, a); l++)
      for (let t = Math.min(n, o); t <= Math.max(n, o); t++) this.set(t, l, r);
  }
  symRect(n, s, o, a, r) {
    this.rect(n, s, o, a, r), this.rect(23 - o, s, 23 - n, a, r);
  }
  superellipse(n, s, o, a, r, l) {
    for (let t = Math.floor(s - a - 1); t <= Math.ceil(s + a + 1); t++)
      for (let d = Math.floor(n - o - 1); d <= Math.ceil(n + o + 1); d++) {
        const h = Math.abs(d - n) / o, i = Math.abs(t - s) / a;
        Math.pow(h, r) + Math.pow(i, r) <= 1 && this.set(d, t, l);
      }
  }
  bodyOval(n, s, o, a, r) {
    for (let l = Math.floor(s - a - 1); l <= Math.ceil(s + a + 1); l++)
      for (let t = Math.floor(n - o - 1); t <= Math.ceil(n + o + 1); t++) {
        const d = (t - n) / o, h = (l - s) / a;
        d * d + h * h <= 1 && this.onBody(t, l, r);
      }
  }
  circle(n, s, o, a) {
    for (let r = Math.floor(s - o - 1); r <= Math.ceil(s + o + 1); r++)
      for (let l = Math.floor(n - o - 1); l <= Math.ceil(n + o + 1); l++)
        (l - n) * (l - n) + (r - s) * (r - s) <= o * o && this.set(l, r, a);
  }
  drawArt(n, s, o, a) {
    n.forEach((r, l) => {
      for (let t = 0; t < r.length; t++) {
        const d = r[t];
        if (d === "." || d === " ") continue;
        const h = a[d];
        h && this.set(s + t, o + l, h);
      }
    });
  }
  outline(n = "O") {
    const s = [];
    for (let o = S; o <= x; o++)
      for (let a = -3; a < M + 3; a++)
        if (this.get(a, o) === null && (this.get(a - 1, o) !== null || this.get(a + 1, o) !== null || this.get(a, o - 1) !== null || this.get(a, o + 1) !== null)) {
          const r = this.idx(a, o);
          r >= 0 && s.push(r);
        }
    for (const o of s) this.data[o] = n;
  }
  stampAt(n, s = 0, o = 0) {
    for (let a = S; a <= x; a++)
      for (let r = P; r <= O; r++) {
        const l = n.get(r, a);
        l !== null && this.set(r + s, a + o, l);
      }
  }
  shifted(n, s) {
    const o = new v();
    for (let a = S; a <= x; a++)
      for (let r = P; r <= O; r++) {
        const l = this.get(r, a);
        l !== null && o.set(r + n, a + s, l);
      }
    return o;
  }
  applyOverrides(n) {
    if (n)
      for (const s of Object.keys(n)) {
        const [o, a] = s.split(","), r = Number(o), l = Number(a);
        if (!Number.isFinite(r) || !Number.isFinite(l)) continue;
        const t = n[s];
        this.set(r, l, t === "" ? null : t);
      }
  }
  toMatrix(n = 0, s = 23) {
    const o = [];
    for (let a = n; a <= s; a++) {
      const r = [];
      for (let l = 0; l < M; l++) r.push(this.get(l, a));
      o.push(r);
    }
    return o;
  }
}
const L = {
  mochi: { label: "Mochi-Bunny Bot", visor: !1, floating: !1, beak: !1, defaultMouth: "smile", eyeC0: 8, eyeY: 11, hoverBase: 0 },
  neko: { label: "Cyber Neko-Bot", visor: !1, floating: !1, beak: !1, defaultMouth: "cat", eyeC0: 8, eyeY: 11, hoverBase: 0 },
  chick: { label: "Chick Micro-Drone", visor: !1, floating: !1, beak: !0, defaultMouth: "beak", eyeC0: 7, eyeY: 10, hoverBase: 0 },
  bloop: { label: "Cloud Ghost-Bot", visor: !1, floating: !0, beak: !1, defaultMouth: "smile", eyeC0: 8, eyeY: 11, hoverBase: -1 },
  mecha: { label: "Office Mecha-Bot", visor: !0, floating: !1, beak: !1, defaultMouth: "smile", eyeC0: 8, eyeY: 11, hoverBase: 0 },
  tabby: { label: "Tabby Cat", visor: !1, floating: !1, beak: !1, defaultMouth: "cat", eyeC0: 8, eyeY: 11, hoverBase: 0 },
  kitty: { label: "Meadow Kitty", visor: !1, floating: !1, beak: !1, defaultMouth: "cat", eyeC0: 8, eyeY: 11, hoverBase: 0 },
  pup: { label: "Golden Pup", visor: !1, floating: !1, beak: !1, defaultMouth: "smile", eyeC0: 8, eyeY: 11, hoverBase: 0 },
  lop: { label: "Lop Bunny", visor: !1, floating: !1, beak: !1, defaultMouth: "smile", eyeC0: 8, eyeY: 11, hoverBase: 0 },
  panda: { label: "Baby Panda", visor: !1, floating: !1, beak: !1, defaultMouth: "smile", eyeC0: 8, eyeY: 11, hoverBase: 0 }
}, Ve = [
  { id: "none", label: "None" },
  { id: "bow", label: "Ribbon Bow" },
  { id: "crown", label: "Tiny Crown" },
  { id: "halo", label: "Angel Halo" },
  { id: "glasses", label: "Specs" },
  { id: "flower", label: "Daisy" }
], R = -4, C = 27, H = R + C - 1;
function w(e, n = !0) {
  const s = new v();
  return e(s), n && s.outline("O"), s;
}
const z = w((e) => {
  e.drawArt([".R.R.", "RRRRR", "RRRRR", ".RRR.", "..R.."], 0, 0, { R: "R" });
});
function B(e, n, s = "B") {
  switch (n) {
    case "stand":
      e.rect(6, 20, 9, 20, s), e.rect(14, 20, 17, 20, s);
      break;
    case "left":
      e.rect(5, 19, 8, 19, s), e.rect(14, 20, 17, 20, s);
      break;
    case "right":
      e.rect(6, 20, 9, 20, s), e.rect(15, 19, 18, 19, s);
      break;
    case "tuck":
      e.rect(7, 19, 9, 19, s), e.rect(14, 19, 16, 19, s);
      break;
    case "sit":
      e.rect(5, 20, 9, 20, s), e.rect(14, 20, 18, 20, s);
      break;
  }
}
function g(e, n, s, o = "B") {
  const a = (l, t) => e.set(n === "L" ? l : 23 - l, t, o), r = (l, t, d, h) => {
    for (let i = t; i <= h; i++) for (let c = l; c <= d; c++) a(c, i);
  };
  switch (s) {
    case "down":
      r(3, 15, 4, 16);
      break;
    case "up":
      r(3, 10, 4, 13), r(4, 12, 5, 13);
      break;
    case "out":
      r(2, 13, 4, 14), r(4, 14, 5, 14);
      break;
    case "wave":
      r(4, 12, 5, 13), r(3, 10, 4, 11), r(2, 8, 3, 9);
      break;
    case "hold":
      r(4, 15, 5, 17);
      break;
  }
}
function V(e, n, s) {
  const o = (r, l) => e.set(n === "L" ? r : 23 - r, l, "L"), a = (r, l, t, d) => {
    for (let h = l; h <= d; h++) for (let i = r; i <= t; i++) o(i, h);
  };
  switch (s) {
    case "down":
      a(3, 14, 4, 16);
      break;
    case "up":
      a(2, 9, 4, 11), a(4, 10, 5, 11);
      break;
    case "out":
      a(2, 12, 4, 13);
      break;
    case "wave":
      a(2, 10, 3, 11), a(4, 11, 5, 12);
      break;
    case "hold":
      a(4, 15, 5, 16);
      break;
  }
}
function A(e) {
  for (let n = 5; n <= 18; n++)
    for (let s = 20; s >= 17; s--)
      if (e.get(n, s) === "B" && (e.get(n, s + 1) === "O" || e.get(n, s + 1) === "D")) {
        e.set(n, s, "D");
        break;
      }
}
const W = /* @__PURE__ */ new Map(), pe = Object.keys(L), fe = new Set("BDHLACOWSGgYyRrTPFNE".split(""));
function oe(e) {
  const n = [];
  if (!e || typeof e != "object") return ["species must be an object"];
  (!e.id || typeof e.id != "string" || !/^[a-z0-9_-]{2,32}$/.test(e.id)) && n.push("id must be 2-32 chars of a-z 0-9 _ -"), e.id && pe.includes(e.id) && n.push(`id "${e.id}" is a built-in species`);
  const s = (o, a) => {
    if (o !== void 0) {
      if (!Array.isArray(o) || o.length === 0 || o.length > 24) {
        n.push(`${a} must be 1-24 rows`);
        return;
      }
      o.forEach((r, l) => {
        if (typeof r != "string" || r.length > 24) n.push(`${a}[${l}] must be a string of at most 24 chars`);
        else for (const t of r) t !== "." && t !== " " && !fe.has(t) && n.push(`${a}[${l}] has unknown token "${t}"`);
      });
    }
  };
  return e.art || n.push("art is required"), s(e.art, "art"), s(e.artUp, "artUp"), s(e.artDroop, "artDroop"), n;
}
function ge(e) {
  const n = oe(e);
  if (n.length) throw new Error(`Invalid species: ${n.join("; ")}`);
  const s = { ...e, label: e.label || e.id };
  return W.set(e.id, s), L[e.id] = {
    label: s.label,
    visor: !1,
    floating: !!e.floating,
    beak: !1,
    defaultMouth: e.defaultMouth ?? "smile",
    eyeC0: e.eyeC0 ?? 8,
    eyeY: e.eyeY ?? 11,
    hoverBase: e.floating ? -1 : 0
  }, s;
}
function Je() {
  return Array.from(W.values());
}
function et(e) {
  W.delete(e) && delete L[e];
}
function be(e) {
  return L[e] ? e : "mochi";
}
function we(e, n, s, o, a) {
  const r = new v();
  (n === "up" && e.artUp || n === "droop" && e.artDroop || e.art).forEach((d, h) => {
    for (let i = 0; i < d.length && i < M; i++) {
      const c = d[i];
      c !== "." && c !== " " && r.set(i, h, c);
    }
  });
  const t = e.limbs ?? "arms+legs";
  return (t === "arms+legs" || t === "legs") && B(r, s, "B"), (t === "arms+legs" || t === "arms") && (g(r, "L", o, "B"), g(r, "R", a, "B")), e.autoOutline !== !1 && r.outline("O"), A(r), r;
}
function ke(e, n, s, o, a, r) {
  const l = W.get(e);
  if (l) return we(l, n, s, o, a);
  const t = new v();
  if (e === "mochi") {
    if (t.circle(18.5, 16.5, 1.7, "B"), n === "droop")
      t.symRect(3, 8, 8, 11, "B"), t.symRect(2, 10, 4, 15, "B");
    else {
      const i = n === "up" ? -1 : 0;
      t.symRect(5, 4 + i, 8, 10, "B"), t.symRect(6, 3 + i, 7, 4 + i, "B");
    }
    if (t.superellipse(11.5, 14.5, 7.2, 5.3, 2.5, "B"), B(t, s, "B"), g(t, "L", o, "B"), g(t, "R", a, "B"), t.outline("O"), A(t), n === "droop")
      for (let i = 11; i <= 14; i++) t.symBody(3, i, "A");
    else {
      const i = n === "up" ? -1 : 0;
      for (let c = 5 + i; c <= 8 + i; c++)
        t.symBody(6, c, "A"), t.symBody(7, c, "A");
    }
    return t.bodyOval(11.5, 18, 3.8, 2, "L"), t;
  }
  if (e === "neko") {
    if (t.rect(17, 15, 20, 18, "B"), t.rect(19, 10, 21, 16, "B"), t.rect(18, 9, 20, 11, "B"), n === "droop")
      t.symRect(4, 8, 8, 11, "B"), t.symRect(2, 9, 5, 10, "B");
    else {
      const i = n === "up" ? -1 : 0, c = [
        [4, 5, 6],
        [5, 5, 7],
        [6, 5, 8],
        [7, 5, 9],
        [8, 5, 10],
        [9, 5, 11]
      ];
      for (const [y, u, m] of c) t.symRect(u, y + i, m, y + i, "B");
    }
    if (t.superellipse(11.5, 14.5, 6.8, 5.3, 2.6, "B"), B(t, s, "B"), g(t, "L", o, "B"), g(t, "R", a, "B"), t.outline("O"), A(t), n === "droop")
      for (const i of [4, 5, 6]) t.symBody(i, 9, "A");
    else {
      const i = n === "up" ? -1 : 0;
      for (const [c, y] of [[6, 6], [6, 7], [7, 7], [6, 8], [7, 8]])
        t.symBody(c, y + i, "A");
    }
    for (const [i, c] of [[19, 10], [20, 10], [19, 11], [20, 11], [18, 10]])
      t.onBody(i, c, "A");
    t.bodyOval(11.5, 18.6, 3.5, 2, "L");
    for (let i = 7; i <= 16; i++) t.onFill(i, 16, "A");
    return t.set(11, 17, "Y"), t.set(12, 17, "Y"), t;
  }
  if (e === "chick") {
    t.superellipse(11.5, 14, 6.9, 5.2, 2.1, "B"), t.rect(17, 13, 19, 15, "B"), V(t, "L", o), V(t, "R", a), t.outline("O"), A(t);
    const i = new v();
    i.symSet(11, 6, "F"), i.symSet(11, 7, "F"), i.symSet(11, 8, "F"), i.symSet(9, 5, "F"), i.symSet(10, 5, "F"), i.symSet(8, 6, "F"), i.symSet(9, 6, "F"), i.symSet(10, 6, "F"), i.outline("O"), t.stampAt(i, 0, 0);
    const c = w((y) => {
      s === "left" ? (y.rect(6, 20, 9, 20, "A"), y.rect(14, 19, 17, 19, "A")) : s === "right" ? (y.rect(6, 19, 9, 19, "A"), y.rect(14, 20, 17, 20, "A")) : s === "tuck" ? (y.rect(7, 19, 9, 19, "A"), y.rect(14, 19, 16, 19, "A")) : (y.rect(6, 20, 9, 20, "A"), y.rect(14, 20, 17, 20, "A"));
    }, !0);
    return t.stampAt(c, 0, 0), t.bodyOval(11.5, 17.4, 3, 1.4, "L"), t;
  }
  if (e === "bloop") {
    t.superellipse(11.5, 13.6, 6.6, 4.8, 2.4, "B"), t.rect(6, 14, 17, 17, "B"), t.symRect(6, 18, 8, 18, "B"), t.rect(11, 18, 12, 18, "B"), g(t, "L", o, "B"), g(t, "R", a, "B"), t.outline("O"), A(t), t.bodyOval(11.5, 15.8, 3.6, 1.5, "L");
    const i = new v();
    return i.symSet(11, 4, "A"), i.rect(10, 5, 13, 6, "A"), i.symRect(11, 7, 12, 7, "A"), i.outline("O"), t.stampAt(i, 0, 0), t;
  }
  if (e === "tabby") {
    if (t.rect(17, 15, 20, 17, "B"), t.rect(19, 10, 20, 15, "B"), n === "droop")
      t.symRect(4, 8, 8, 11, "B"), t.symRect(2, 9, 5, 10, "B");
    else {
      const i = n === "up" ? -1 : 0, c = [[4, 5, 5], [5, 5, 6], [6, 5, 7], [7, 5, 8], [8, 5, 9], [9, 5, 10]];
      for (const [y, u, m] of c) t.symRect(u, y + i, m, y + i, "B");
    }
    if (t.superellipse(11.5, 14.5, 7, 5.3, 2.6, "B"), B(t, s, "B"), g(t, "L", o, "B"), g(t, "R", a, "B"), t.outline("O"), A(t), n !== "droop") {
      const i = n === "up" ? -1 : 0;
      for (const [c, y] of [[6, 7], [6, 8], [7, 8]]) t.symBody(c, y + i, "A");
    }
    for (const [i, c] of [[11, 9], [12, 9], [11, 10], [12, 10], [9, 10], [14, 10]]) t.onBody(i, c, "D");
    for (const [i, c] of [[19, 11], [20, 11], [19, 13], [20, 13], [17, 16], [18, 16]]) t.onBody(i, c, "D");
    return t.bodyOval(11.5, 18.4, 3.6, 2, "L"), t;
  }
  if (e === "kitty") {
    if (t.circle(19, 17, 1.9, "B"), n === "droop")
      t.symRect(4, 8, 8, 10, "B"), t.symRect(3, 9, 4, 11, "B");
    else {
      const i = n === "up" ? -1 : 0, c = [[5, 5, 6], [6, 5, 7], [7, 5, 8], [8, 4, 9], [9, 4, 10]];
      for (const [y, u, m] of c) t.symRect(u, y + i, m, y + i, "B");
    }
    if (t.superellipse(11.5, 14.8, 7.4, 5.4, 2.3, "B"), t.symSet(3, 15, "B"), t.symSet(3, 13, "B"), B(t, s, "B"), g(t, "L", o, "B"), g(t, "R", a, "B"), t.outline("O"), A(t), n !== "droop") {
      const i = n === "up" ? -1 : 0;
      for (const [c, y] of [[6, 7], [6, 8], [7, 8], [6, 9]]) t.symBody(c, y + i, "A");
    }
    for (const [i, c] of [[11, 9], [12, 9], [11, 10]]) t.onBody(i, c, "D");
    return t.bodyOval(11.5, 15.4, 2.4, 1, "L"), t.bodyOval(11.5, 18.6, 3.4, 1.8, "L"), t;
  }
  if (e === "pup") {
    const i = r % 2;
    t.rect(18, 15 - i, 20, 16 - i, "B"), t.superellipse(11.5, 14.4, 7, 5.4, 2.5, "B");
    const c = n === "up" ? -1 : n === "droop" ? 1 : 0;
    t.symRect(2, 8 + c, 5, 14 + c, "B"), t.symRect(3, 7 + c, 6, 8 + c, "B"), B(t, s, "B"), g(t, "L", o, "B"), g(t, "R", a, "B"), t.outline("O"), A(t);
    for (let y = 8 + c; y <= 14 + c; y++)
      for (const u of [2, 3, 4, 5]) t.symBody(u, y, "A");
    for (const y of [3, 4, 5, 6]) t.symBody(y, 7 + c, "A");
    for (const [y, u] of [[14, 9], [15, 9], [16, 9], [15, 10], [16, 10]]) t.onBody(y, u, "A");
    return t.bodyOval(11.5, 15.2, 2.8, 1.2, "L"), t.bodyOval(11.5, 18.4, 3.5, 1.9, "L"), t;
  }
  if (e === "lop") {
    if (t.circle(18.8, 17, 1.6, "B"), n === "droop")
      t.symRect(4, 7, 7, 9, "B"), t.symRect(2, 9, 4, 17, "B");
    else {
      const i = n === "up" ? -1 : 0;
      t.symRect(6, 1 + i, 8, 10, "B"), t.symRect(7, 0 + i, 7, 0 + i, "B");
    }
    if (t.superellipse(11.5, 14.6, 6.9, 5.2, 2.5, "B"), B(t, s, "B"), g(t, "L", o, "B"), g(t, "R", a, "B"), t.outline("O"), A(t), n === "droop")
      for (let i = 10; i <= 16; i++) t.symBody(3, i, "A");
    else {
      const i = n === "up" ? -1 : 0;
      for (let c = 2 + i; c <= 8 + i; c++) t.symBody(7, c, "A");
    }
    return t.bodyOval(11.5, 18.2, 3.4, 1.9, "L"), t;
  }
  if (e === "panda") {
    const i = n === "up" ? -1 : n === "droop" ? 1 : 0;
    t.symRect(4, 6 + i, 7, 9 + i, "B"), t.symRect(5, 5 + i, 6, 5 + i, "B"), t.superellipse(11.5, 14.5, 7.2, 5.4, 2.4, "B"), B(t, s, "B"), g(t, "L", o, "B"), g(t, "R", a, "B"), t.outline("O"), A(t);
    for (let y = 3; y <= 8 + i; y++) for (let u = 3; u <= 8; u++) t.symBody(u, y, "A");
    const c = new v();
    B(c, s, "B"), g(c, "L", o, "B"), g(c, "R", a, "B");
    for (let y = 0; y <= 22; y++) for (let u = 0; u <= 23; u++) c.get(u, y) && t.onBody(u, y, "A");
    for (let y = 10; y <= 14; y++)
      for (let u = 7; u <= 10; u++)
        (u === 7 || u === 10) && (y === 10 || y === 14) || t.symBody(u, y, "A");
    return t.bodyOval(11.5, 18, 3.4, 1.8, "L"), t;
  }
  t.superellipse(11.5, 13.5, 7, 6, 4.5, "B"), t.rect(11, 5, 12, 9, "g"), t.symRect(3, 12, 4, 15, "G"), B(t, s, "g"), g(t, "L", o, "B"), g(t, "R", a, "B"), t.outline("O"), A(t);
  for (let i = 14; i <= 15; i++)
    for (const c of [3, 4, 19, 20]) t.get(c, i) === "G" && t.set(c, i, "g");
  const d = w((i) => {
    i.drawArt([".LL.", "LLLL", ".LL."], 0, 0, { L: "L" });
  }, !0);
  t.stampAt(d, 10, 1);
  for (let i = 10; i <= 17; i++)
    for (let c = 7; c <= 16; c++)
      (c === 7 || c === 16) && (i === 10 || i === 17) || t.set(c, i, "S");
  const h = w((i) => {
    i.rect(0, 0, 1, 1, "A");
  }, !0);
  return t.stampAt(h, 11, 18), t;
}
function Fe(e, n, s, o, a, r) {
  const l = L[n], t = l.visor, d = n === "panda", h = t ? "L" : d ? "W" : "E", i = t ? "S" : d ? "E" : "W", c = l.eyeC0 + (r?.dx ?? 0), y = c + 1, u = l.eyeY + (r?.dy ?? 0), m = (b, p, f) => e.symSet(b, p, f), k = a && (s === "normal" || s === "wide") ? "closed" : s;
  if (t)
    e.set(7, 14, "A"), e.set(16, 14, "A"), e.set(7, 15, "A"), e.set(16, 15, "A");
  else
    for (let b = u + 2; b <= u + 3; b++)
      for (let p = c - 2; p <= c - 1; p++) e.symBody(p, b, "C");
  const F = (b) => {
    e.rect(c, u, y, u + 2, h), e.rect(23 - y, u, 23 - c, u + 2, h), e.set(c, u, i), e.set(23 - c, u, i), b === "wide" && (e.set(y, u + 2, i), e.set(23 - y, u + 2, i));
  };
  if (k === "heart")
    e.stampAt(z, c - 2, u - 1), e.stampAt(z, 23 - (c - 2) - 5 + 1, u - 1);
  else if (k === "wink")
    e.rect(c, u, y, u + 2, h), e.set(c, u, i), e.set(23 - (c - 1), u + 1, h), e.set(23 - c, u, h), e.set(23 - y, u + 1, h);
  else
    switch (k) {
      case "normal":
        F("normal");
        break;
      case "wide":
        F("wide");
        break;
      case "happy":
        m(c - 1, u + 1, h), m(c, u, h), m(y, u + 1, h);
        break;
      case "closed":
        m(c - 1, u + 1, h), m(c, u + 1, h), m(y, u + 1, h);
        break;
      case "sad":
        F("wide"), e.set(c, u + 3, "T"), e.set(23 - c, u + 3, "T");
        break;
      case "focus":
        e.rect(c, u + 1, y, u + 2, h), e.rect(23 - y, u + 1, 23 - c, u + 2, h);
        break;
    }
  if (l.beak)
    Ae(e, o);
  else {
    const p = t ? "L" : "E";
    switch (o) {
      case "smile":
        m(10, 14, p), m(11, 15, p);
        break;
      case "cat":
        m(9, 14, p), m(10, 15, p), m(11, 14, p);
        break;
      case "open":
        if (t)
          for (let f = 14; f <= 16; f++)
            for (let E = 10; E <= 13; E++)
              e.set(E, f, E === 10 || E === 13 || f === 14 || f === 16 ? "L" : "S");
        else {
          for (let f = 14; f <= 16; f++)
            m(10, f, "E"), m(11, f, "E");
          e.set(11, 16, "C"), e.set(12, 16, "C");
        }
        break;
      case "o":
        m(11, 14, p), m(11, 15, p);
        break;
      case "sad":
        m(10, 15, p), m(11, 14, p);
        break;
      case "flat":
        m(11, 14, p);
        break;
      case "yum":
        if (t) {
          for (let f = 10; f <= 13; f++) e.set(f, 14, "L");
          e.set(11, 15, "L"), e.set(12, 15, "L");
        } else
          m(10, 14, "E"), m(11, 14, "E"), e.set(11, 15, "C"), e.set(12, 15, "C");
        break;
      case "beak":
        m(11, 14, "R");
        break;
    }
  }
}
function Ae(e, n) {
  if (n === "open" || n === "yum" || n === "o") {
    const s = w((o) => {
      o.rect(0, 0, 3, 0, "A"), o.rect(1, 1, 2, 1, "E"), o.rect(1, 2, 2, 2, "A");
    }, !0);
    e.stampAt(s, 10, 13);
  } else if (n === "sad" || n === "flat") {
    const s = w((o) => {
      o.rect(0, 0, 1, 1, "A");
    }, !0);
    e.stampAt(s, 11, 14);
  } else {
    const s = w((o) => {
      o.rect(1, 0, 2, 0, "A"), o.rect(0, 1, 3, 1, "A");
    }, !0);
    e.stampAt(s, 10, 13);
  }
}
function Be(e) {
  const n = w((s) => {
    s.rect(9, 5, 14, 8, "Y"), s.rect(7, 7, 16, 8, "Y"), s.rect(8, 6, 15, 6, "Y"), s.rect(4, 9, 19, 9, "Y");
  }, !0);
  e.stampAt(n, 0, 0);
  for (let s = 5; s <= 8; s++)
    for (const o of [11, 12])
      e.get(o, s) === "Y" && e.set(o, s, "y");
}
const ve = ["AA.K.AA", "AAAKAAA", "AA.K.AA", ".A...A."], Ee = { A: "A", K: "L" };
function Me(e, n, s) {
  if (n === "none" || n === "glasses") return;
  const o = s === "mecha", a = s === "mochi";
  switch (n) {
    case "bow": {
      const r = w((d) => {
        d.drawArt(ve, 0, 0, Ee);
      }, !0), l = a ? 5 : o ? 7 : s === "bloop" ? 5 : 6, t = a ? 13 : 12;
      e.stampAt(r, t, l);
      break;
    }
    case "crown": {
      const r = w((t) => {
        t.drawArt(["Y..Y..Y", "YY.Y.YY", "YYYYYYY", "YYYRYYY"], 0, 0, { Y: "Y", R: "R" });
      }, !0), l = a ? 5 : s === "chick" ? 3 : o ? 5 : 3;
      e.stampAt(r, 8, l);
      break;
    }
    case "halo": {
      const r = a ? -3 : o || s === "chick" ? -1 : 0;
      e.rect(8, r, 15, r, "Y"), e.set(7, r + 1, "Y"), e.set(16, r + 1, "Y"), e.rect(8, r + 2, 15, r + 2, "Y"), e.set(7, r + 2, "Y"), e.set(16, r + 2, "Y");
      break;
    }
    case "flower": {
      const r = w((d) => {
        d.drawArt(["..W..", ".WWW.", "WWYWW", ".WWW.", "..W.."], 0, 0, { W: "W", Y: "Y" });
      }, !0), l = s === "chick" ? 16 : 2, t = a ? 5 : s === "chick" ? 8 : 7;
      e.stampAt(r, l, t);
      break;
    }
  }
}
function Re(e, n) {
  const s = L[n], o = s.visor ? "W" : "N", a = s.eyeC0, r = s.eyeY;
  for (let l = r - 1; l <= r + 3; l++)
    e.set(a - 1, l, o), e.set(a + 2, l, o), e.set(23 - (a - 1), l, o), e.set(23 - (a + 2), l, o);
  for (let l = a - 1; l <= a + 2; l++)
    e.set(l, r - 1, o), e.set(l, r + 3, o), e.set(23 - l, r - 1, o), e.set(23 - l, r + 3, o);
  for (let l = a + 3; l <= 23 - (a + 3); l++) e.set(l, r + 1, o);
}
const T = w((e) => {
  e.rect(0, 0, 1, 1, "B");
}, !0);
function Le(e, n, s, o, a, r) {
  if (n === "none") return;
  const l = (d) => {
    e.stampAt(w(d, !0), s, o);
  }, t = (d, h, i) => {
    e.stampAt(T, d + s, i + o), e.stampAt(T, h + s, i + o);
  };
  switch (n) {
    case "laptop": {
      l((c) => {
        c.rect(7, 18, 16, 22, "G");
      });
      for (let c = 7; c <= 16; c++)
        e.get(c + s, 18 + o) === "G" && e.set(c + s, 18 + o, "A");
      for (let c = 19; c <= 21; c++)
        for (let y = 8; y <= 15; y++)
          e.get(y + s, c + o) !== "O" && e.set(y + s, c + o, "S");
      const d = a % 3;
      for (const c of [8 + d, 10 + d, 12])
        c >= 9 && c <= 15 && e.set(c + s, 19 + o, "F");
      e.set(8 + s, 19 + o, "Y");
      const h = a % 2;
      for (const c of [9 + h, 12 + h])
        c >= 8 && c <= 15 && e.set(c + s, 20 + o, "F");
      const i = a % 2;
      e.stampAt(T, 5 + s, 19 + i + o), e.stampAt(T, 16 + s, 20 - i + o);
      break;
    }
    case "hammer": {
      if (r.armR === "up") {
        l((h) => {
          h.rect(19, 6, 20, 13, "N"), h.rect(17, 3, 22, 5, "G");
        });
        for (let h = 18; h <= 21; h++)
          e.get(h + s, 5 + o) === "G" && e.set(h + s, 5 + o, "g");
        t(19, 19, 11);
      } else
        l((h) => {
          h.rect(18, 13, 20, 15, "N"), h.rect(20, 11, 22, 16, "G");
        }), t(18, 18, 14);
      break;
    }
    case "coffee": {
      l((c) => {
        c.rect(9, 16, 15, 21, "W"), c.rect(16, 17, 17, 20, "W");
      });
      for (let c = 10; c <= 14; c++)
        e.get(c + s, 16 + o) !== "O" && e.set(c + s, 16 + o, "N");
      const d = [[11, 18], [13, 18], [11, 19], [12, 19], [13, 19]];
      for (const [c, y] of d)
        e.get(c + s, y + o) === "W" && e.set(c + s, y + o, "A");
      t(6, 14, 18);
      const h = w((c) => {
        c.rect(0, 0, 1, 1, "W");
      }, !0), i = a % 3;
      e.stampAt(h, 10 + s, 10 - i + o), e.stampAt(h, 13 + s, 8 - (i + 2) % 3 + o);
      break;
    }
    case "onigiri": {
      const d = r.mouth === "yum" || r.mouth === "open", h = d ? 16 : 17;
      l((i) => {
        i.drawArt(["..WW..", ".WWWW.", "WWWWWW", "WSSSSW", "WSSSSW"], 9, h, { W: "W", S: "S" });
      }), t(7, 14, 19), d && (e.set(7 + s, 14 + o, "W"), e.set(16 + s, 15 + a % 2 + o, "Y"), e.set(6 + s, 16 + o, "W"));
      break;
    }
    case "book": {
      const d = w((i) => {
        i.rect(6, 0, 17, 4, "A"), i.rect(7, 1, 11, 3, "W"), i.rect(12, 1, 16, 3, "W");
      }, !0);
      e.stampAt(d, s, 17 + o);
      const h = [
        [8, 18],
        [9, 18],
        [10, 18],
        [13, 18],
        [14, 18],
        [15, 18],
        [8, 19],
        [9, 19],
        [13, 19],
        [14, 19]
      ];
      for (const [i, c] of h)
        e.get(i + s, c + o) === "W" && e.set(i + s, c + o, "G");
      break;
    }
    case "gamepad": {
      l((h) => {
        h.rect(8, 17, 15, 20, "S"), h.rect(7, 18, 16, 19, "S");
      }), e.set(9 + s, 18 + o, "W"), e.set(9 + s, 19 + o, "W"), e.set(8 + s, 19 + o, "W"), e.set(10 + s, 19 + o, "W");
      const d = a % 2 === 0;
      e.set(13 + s, 18 + o, d ? "R" : "Y"), e.set(14 + s, 19 + o, d ? "Y" : "R"), t(7, 14, 18);
      break;
    }
    case "ball": {
      const d = [0, 3, 5, 3][a % 4];
      e.drawArt([".OOO.", "ORRWO", "ORWRO", "OWRRO", ".OOO."], 19, 10 - d + o, { O: "O", R: "R", W: "W" });
      break;
    }
    case "flower": {
      l((h) => {
        h.rect(11, 15, 12, 20, "F"), h.drawArt(["AAAAAA", ".AAAA.", "..AA.."], 9, 18, { A: "A" });
      });
      const d = [
        [9, 13, "W"],
        [14, 13, "R"],
        [11, 11, "Y"]
      ];
      for (const [h, i, c] of d) {
        const y = w((u) => {
          u.drawArt([".P.", "PCP", ".P."], 0, 0, { P: c, C: "Y" });
        }, !0);
        e.stampAt(y, h - 1 + s, i - 1 + o);
      }
      t(7, 14, 19);
      break;
    }
  }
}
function Se(e, n, s, o, a, r, l) {
  if (n === "none") return;
  const t = a % 2;
  switch (n) {
    case "hearts":
      e.stampAt(z, Math.max(1, 1 + s), 3 - t), e.stampAt(z, Math.min(18, 18 + s), 2 + t);
      break;
    case "tear": {
      const d = a % 4, h = (a + 2) % 4, i = r - 1, c = 23 - i;
      for (const [y, u] of [[i, d], [c, h]]) {
        const m = l + 4 + u * 2 + o;
        e.set(y, m, "T"), e.set(y, m + 1, "T"), e.set(y, m, "W");
      }
      break;
    }
    case "zzz":
      e.drawArt(["PPPPP", "...P.", "..P..", ".P...", "PPPPP"], 15, 4 - t, { P: "P" }), e.drawArt(["PPP", ".P.", "PPP"], 20, 0 + (1 - t), { P: "P" });
      break;
    case "note": {
      const d = [".NNN", ".N.N", ".N..", ".N..", "NNN.", ".NN."];
      e.drawArt(d, 0, 3 - t, { N: "P" }), e.drawArt(d, 20, 2 - (1 - t), { N: "R" });
      break;
    }
    case "spark": {
      const d = a % 2, h = d === 0 ? [[21, 9], [22, 13], [19, 7]] : [[22, 10], [20, 6]];
      for (const [i, c] of h)
        e.set(i, c, "Y"), e.set(i - 1, c, "Y"), e.set(i, c - 1, "Y");
      e.set(1, 10 - d, "Y"), e.set(2, 8, "y");
      break;
    }
    case "sparkle": {
      const d = ["..Y..", "..Y..", "YYYYY", "..Y..", "..Y.."];
      e.drawArt(d, 0, 4 + t, { Y: "Y" }), e.drawArt(d, 19, 2 - t, { Y: "Y" }), e.set(18, 0 + t, "W");
      break;
    }
    case "code":
      e.drawArt([".FF", ".F.", "FF.", ".F.", ".FF"], 1, 4 - a % 3, { F: "F" }), e.drawArt(["FF.", ".F.", ".FF", ".F.", "FF."], 20, 4 - (a + 1) % 3, { F: "F" }), e.set(4, 1 + t, "F"), e.set(19, 1 + (1 - t), "F");
      break;
    case "steam": {
      const d = w((i) => {
        i.drawArt([".WW.", "WWWW", "WWWW"], 0, 0, { W: "W" });
      }, !0), h = a % 2;
      e.stampAt(d, 1, 8), e.stampAt(d, 18 + h, 8);
      break;
    }
    case "question": {
      e.drawArt([".PPP.", "P...P", "...P.", "..P..", ".....", "..P.."], 18, 1 - t, { P: "P" }), e.set(16, 8, "G"), e.set(17, 7 - t, "G");
      break;
    }
  }
}
function $(e) {
  let n = 1 / 0, s = 1 / 0, o = -1 / 0, a = -1 / 0;
  for (let r = S; r <= x; r++)
    for (let l = P; l <= O; l++)
      e.get(l, r) !== null && (l < n && (n = l), l > o && (o = l), r < s && (s = r), r > a && (a = r));
  return o === -1 / 0 ? null : { minX: n, minY: s, maxX: o, maxY: a };
}
function J(e, n, s, o, a) {
  const r = o - n, l = a - s;
  return r <= l ? Math.min(l, Math.max(r, e)) : Math.round((r + l) / 2);
}
function ee(e, n, s, o) {
  const a = s - e, r = o - n;
  return a > 0 && r < 0 ? Math.round((a + r) / 2) : a > 0 ? a : r < 0 ? r : 0;
}
function Ce(e) {
  const n = $(e);
  if (!n) return e;
  const s = n.maxX - n.minX + 1, o = n.maxY - n.minY + 1;
  if (s <= M && o <= C) return e;
  const a = Math.min(1, M / s), r = Math.min(1, C / o), l = Math.max(1, Math.round(s * a)), t = Math.max(1, Math.round(o * r)), d = Math.round((M - l) / 2), h = R + Math.round((C - t) / 2), i = new v();
  for (let c = 0; c < t; c++) {
    const y = n.minY + Math.min(o - 1, Math.floor((c + 0.5) / r));
    for (let u = 0; u < l; u++) {
      const m = n.minX + Math.min(s - 1, Math.floor((u + 0.5) / a)), k = e.get(m, y);
      k !== null && i.set(d + u, h + c, k);
    }
  }
  return i;
}
function xe(e, n, s, o, a, r, l = {}) {
  e = be(e);
  const t = L[e], d = o.earMood ?? "normal", h = o.leg ?? "stand", i = o.armL ?? "down", c = o.armR ?? "down", y = ke(e, d, h, i, c, r);
  if (W.get(e)?.face !== !1 && Fe(y, e, o.eye ?? "normal", o.mouth ?? t.defaultMouth, l.blink ?? !1, l.eyeLook), o.prop === "hammer" && Be(y), Me(y, n, e), n === "glasses") {
    const f = new v();
    Re(f, e), y.stampAt(f, 0, 0);
  }
  !l.skipPixelEdits && s && y.applyOverrides(s);
  const u = t.hoverBase + (e === "bloop" && r % 2 === 0 ? -1 : 0);
  let m = Math.round(o.dx ?? 0), k = Math.round(o.dy ?? 0) + u;
  const F = $(y);
  F && (m = J(m, F.minX, F.maxX, 0, M - 1), k = J(k, F.minY, F.maxY, R, H));
  let b = y.shifted(m, k);
  Le(b, o.prop ?? "none", m, k, r, o);
  const p = $(b);
  if (p) {
    const f = ee(p.minX, p.maxX, 0, M - 1), E = ee(p.minY, p.maxY, R, H);
    (f !== 0 || E !== 0) && (b = b.shifted(f, E), m += f, k += E);
  }
  return b = Ce(b), Se(b, o.emote ?? "none", m, k, r, t.eyeC0, t.eyeY), !l.skipFrameOverrides && o.overrides && b.applyOverrides(o.overrides), b;
}
function se(e, n, s, o, a, r, l) {
  return xe(e, n, s, o, a, r, l).toMatrix(
    R,
    H
  );
}
function Pe(e, n, s = R) {
  const o = te(n), a = /* @__PURE__ */ new Map();
  for (let r = 0; r < e.length; r++) {
    const l = s + r, t = e[r];
    let d = 0;
    for (; d < t.length; ) {
      const h = Q(t[d], o);
      if (!h) {
        d++;
        continue;
      }
      let i = d + 1;
      for (; i < t.length && Q(t[i], o) === h; ) i++;
      const c = i - d, y = a.get(h) ?? [];
      y.push(`M${d} ${l}h${c}v1h${-c}z`), a.set(h, y), d = i;
    }
  }
  return Array.from(a.entries()).map(([r, l]) => ({ color: r, d: l.join("") }));
}
const tt = "2.2.0", D = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Map();
function Oe() {
  return [..._.filter((n) => !D.has(n.id)), ...D.values()];
}
function ot() {
  return [...G.filter((e) => !N.has(e.id)), ...N.values()];
}
function Ye(e) {
  return D.get(e) ?? _.find((n) => n.id === e);
}
function We(e) {
  return N.get(e) ?? G.find((n) => n.id === e);
}
function Te(e) {
  const n = _[0];
  return {
    ...n,
    title: "The New Friend",
    bio: "",
    traits: ["Curious"],
    quotes: ["hi!"],
    petQuotes: ["hehe!"],
    feedQuotes: ["yum!"],
    accessory: "none",
    personalityId: "sweetheart",
    onPetAction: "happy",
    onFeedAction: "eat",
    pixelEdits: void 0,
    actionQuotes: void 0,
    ...e,
    name: e.name ?? e.id,
    species: e.species ?? "mochi",
    palette: { ...n.palette, ...e.palette ?? {} },
    stats: { ...n.stats, ...e.stats ?? {} }
  };
}
function Ie(e) {
  const n = Te(e);
  return D.set(n.id, n), n;
}
function ze(e) {
  return {
    name: e.name ?? e.id,
    icon: e.icon ?? "star",
    category: e.category ?? "custom",
    description: e.description ?? "",
    fps: Math.max(1, Math.min(16, e.fps ?? 6)),
    loop: e.loop ?? !0,
    moveSpeed: Math.max(0, Math.min(36, e.moveSpeed ?? 0)),
    id: e.id,
    frames: e.frames.map((n, s) => q({ ...n, id: n.id ?? `${e.id}-${s + 1}` }))
  };
}
function De(e) {
  const n = ze(e);
  return N.set(n.id, n), n;
}
function Ne(e) {
  const n = [];
  let s = 0;
  for (const r of e.species ?? []) {
    const l = oe(r);
    l.length ? n.push(`species ${r?.id}: ${l.join(", ")}`) : (ge(r), s++);
  }
  let o = 0;
  for (const r of e.pets ?? []) {
    if (!r || typeof r.id != "string") {
      n.push("pet without id");
      continue;
    }
    r.species && !L[r.species] && n.push(`pet ${r.id}: unknown species "${r.species}" (falls back to mochi)`), Ie(r), o++;
  }
  let a = 0;
  for (const r of e.customActions ?? []) {
    if (!r || typeof r.id != "string" || !Array.isArray(r.frames) || !r.frames.length) {
      n.push(`action ${r?.id ?? "?"}: needs id and frames`);
      continue;
    }
    De(r), a++;
  }
  return { species: s, pets: o, actions: a, errors: n };
}
function j(e) {
  if (typeof e != "string") return e;
  const n = Ye(e);
  if (!n) throw new Error(`Unknown pet "${e}". Known: ${Oe().map((s) => s.id).join(", ")}`);
  return n;
}
function Y(e) {
  return typeof e != "string" ? e : We(e) ?? G[0];
}
function ne(e, n = "idle", s = 0, o = {}) {
  const a = j(e), r = Y(n), l = r.frames.length ? r.frames : [q()], t = (s % l.length + l.length) % l.length, d = se(a.species, a.accessory, a.pixelEdits, l[t], t, s, { blink: o.blink, eyeLook: o.eyeLook }), h = Pe(d, a.palette, R), i = o.size ?? 120, c = i * C / 24, y = o.facing === -1 ? ' transform="translate(24,0) scale(-1,1)"' : "", u = o.shadow === !1 ? "" : '<rect x="5" y="22" width="14" height="1" fill="rgba(42,36,51,0.17)"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${i}" height="${c}" viewBox="0 ${R} 24 ${C}" shape-rendering="crispEdges" style="overflow:visible">${u}<g${y}>${h.map((m) => `<path d="${m.d}" fill="${m.color}"/>`).join("")}</g></svg>`;
}
function je(e, n, s = "idle", o = 0, a = {}) {
  const r = j(n), l = Y(s), t = l.frames.length ? l.frames : [q()], d = (o % t.length + t.length) % t.length, h = se(r.species, r.accessory, r.pixelEdits, t[d], d, o, { eyeLook: a.eyeLook }), i = te(r.palette), c = a.scale ?? 4, y = a.x ?? 0, u = a.y ?? 0;
  h.forEach(
    (m, k) => m.forEach((F, b) => {
      const p = Q(F, i);
      if (!p) return;
      const f = a.facing === -1 ? 23 - b : b;
      e.fillStyle = p, e.fillRect(y + f * c, u + k * c, c, c);
    })
  );
}
function st(e, n = "idle", s = 8) {
  const o = Y(n), a = Math.max(1, o.frames.length), r = document.createElement("canvas");
  r.width = 24 * s * a, r.height = C * s;
  const l = r.getContext("2d");
  for (let t = 0; t < a; t++) je(l, e, o, t, { x: t * 24 * s, scale: s });
  return r.toDataURL("image/png");
}
function Qe(e, n) {
  const s = typeof e == "string" ? document.querySelector(e) : e;
  if (!s) throw new Error(`PixelPet.mount: element not found (${String(e)})`);
  let o = j(n.pet), a = Y(n.action ?? "idle"), r = n.facing ?? 1, l = 0, t = null;
  const d = () => {
    const c = l / (a.fps || 6) % 3.9 > 3.72;
    s.innerHTML = ne(o, a, l, { size: n.size, facing: r, shadow: n.shadow, blink: c });
  }, h = () => {
    i(), t = window.setInterval(() => {
      l++, d();
    }, Math.max(40, Math.round(1e3 / (a.fps || 6))));
  }, i = () => {
    t !== null && window.clearInterval(t), t = null;
  };
  return d(), h(), {
    element: s,
    setAction(c) {
      a = Y(c), l = 0, d(), t !== null && h();
    },
    setPet(c) {
      o = j(c), d();
    },
    setFacing(c) {
      r = c, d();
    },
    play: h,
    pause: i,
    destroy() {
      i(), s.innerHTML = "";
    }
  };
}
function He(e = "pixel-pet") {
  if (typeof customElements > "u" || typeof HTMLElement > "u") return !1;
  if (customElements.get(e)) return !0;
  class n extends HTMLElement {
    static observedAttributes = ["pet", "action", "size", "facing", "shadow", "static", "frame", "src"];
    #e;
    #t = null;
    #o = "";
    constructor() {
      super();
      const o = this.attachShadow({ mode: "open" });
      this.#e = document.createElement("div"), this.#e.style.display = "inline-block", this.#e.style.lineHeight = "0", o.appendChild(this.#e);
    }
    connectedCallback() {
      this.#n(), this.#s();
    }
    disconnectedCallback() {
      this.#t?.destroy(), this.#t = null;
    }
    attributeChangedCallback(o) {
      this.isConnected && (o === "src" && this.#n(), this.#s());
    }
    async #n() {
      const o = this.getAttribute("src");
      if (!(!o || o === this.#o)) {
        this.#o = o;
        try {
          const a = await fetch(o);
          if (!a.ok) throw new Error(`HTTP ${a.status}`);
          Ne(await a.json());
        } catch {
          this.#o = "";
        }
        this.isConnected && this.#s();
      }
    }
    #s() {
      const o = this.getAttribute("pet") || "mochi", a = this.getAttribute("action") || "idle", r = Number(this.getAttribute("size")) || 120, l = this.getAttribute("facing") === "-1" ? -1 : 1, t = this.getAttribute("shadow") !== "false";
      try {
        if (this.#t?.destroy(), this.#t = null, this.hasAttribute("static")) {
          const d = Number(this.getAttribute("frame")) || 0;
          this.#e.innerHTML = ne(o, a, d, { size: r, facing: l, shadow: t });
        } else
          this.#t = Qe(this.#e, { pet: o, action: a, size: r, facing: l, shadow: t });
      } catch {
        this.#e.textContent = `Unknown pet "${o}"`, this.#e.style.lineHeight = "normal";
      }
    }
  }
  return customElements.define(e, n), !0;
}
He();
export {
  Ve as ACCESSORY_LIST,
  $e as ACTION_TEMPLATES,
  G as BUILTIN_ACTIONS,
  pe as BUILTIN_SPECIES,
  _ as DEFAULT_PETS,
  me as FIXED_TOKENS,
  ie as NEED_EFFECTS,
  Ze as PALETTE_THEMES,
  qe as PERSONALITIES,
  L as SPECIES_META,
  tt as VERSION,
  te as buildTokenMap,
  Ge as chooseAutonomousAction,
  ze as createAction,
  Te as createPet,
  Ue as defaultNeeds,
  De as defineAction,
  Ie as definePet,
  He as definePixelPetElement,
  ge as defineSpecies,
  We as getAction,
  Je as getCustomSpecies,
  Ye as getPet,
  ot as listActions,
  Oe as listPets,
  Ne as loadPack,
  q as makeFrame,
  Pe as matrixToPaths,
  Ke as moodLabel,
  Qe as mount,
  _e as quoteFor,
  et as removeSpecies,
  se as renderPetMatrix,
  ne as renderSVG,
  je as renderToCanvas,
  Q as resolveColor,
  st as spriteSheetDataURL,
  Xe as tickNeeds,
  oe as validateSpecies
};
