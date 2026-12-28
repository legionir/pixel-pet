let G = 0;
function te(e = "f") {
  return G += 1, `${e}-${Date.now().toString(36)}-${G}`;
}
function H(e = {}) {
  return {
    id: e.id ?? te("frame"),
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
const $ = [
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
], Ne = [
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
], q = [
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
], je = {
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
function Qe(e, n, s, o) {
  const a = e.stats, i = {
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
    const r = Math.max(0, 45 - o.fullness), c = Math.max(0, 40 - o.energy), h = Math.max(0, 40 - o.joy);
    i.eat += r * 1.6, i.sleep += c * 2.2, i.sad += h * 0.9, i.grumpy += (r + h) * 0.35, c > 0 && (i.run *= 0.2, i.dance *= 0.3, i.play *= 0.3), o.fullness > 92 && (i.eat *= 0.15), o.energy > 92 && (i.sleep *= 0.15);
  }
  const l = Object.keys(i);
  for (const r of n)
    r.category === "custom" && (i[r.id] = Date.now() - (r.createdAt ?? 0) < 9e4 ? 45 : 16, l.push(r.id));
  let t = 0;
  const d = l.map((r) => {
    let c = i[r] ?? 0;
    return r === s && r !== "sleep" && (c *= 0.35), t += c, { id: r, weight: c };
  });
  let y = Math.random() * t;
  for (const r of d)
    if (y -= r.weight, y <= 0) return r.id;
  return "idle";
}
function He(e, n) {
  const s = e.actionQuotes?.[n]?.length ? e.actionQuotes[n] : e.quotes;
  return s[Math.floor(Math.random() * s.length)] ?? "...";
}
const oe = { fullness: -0.12, energy: -0.06, joy: -0.08 }, se = {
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
}, W = (e) => Math.max(0, Math.min(100, e));
function $e(e) {
  const n = e ? 55 + Math.round(e.stats.energy * 0.3) : 80;
  return { fullness: 82, energy: W(n), joy: 78 };
}
function ne(e, n, s = 1) {
  return {
    fullness: W(e.fullness + (n.fullness ?? 0) * s),
    energy: W(e.energy + (n.energy ?? 0) * s),
    joy: W(e.joy + (n.joy ?? 0) * s)
  };
}
function qe(e, n, s) {
  return ne(e, se[n] ?? oe, s);
}
function ae(e) {
  const n = Object.entries(e).sort((s, o) => s[1] - o[1]);
  return n[0][1] < 25 ? n[0][0] : null;
}
function Ge(e) {
  const n = (e.fullness + e.energy + e.joy) / 3, s = ae(e);
  return s === "fullness" ? { label: "Hungry", emoji: "🍙" } : s === "energy" ? { label: "Sleepy", emoji: "😴" } : s === "joy" ? { label: "Lonely", emoji: "🥺" } : n > 75 ? { label: "Joyful", emoji: "✨" } : n > 50 ? { label: "Content", emoji: "🙂" } : { label: "Meh", emoji: "😐" };
}
const _ = "#2A2433";
function re(e) {
  const n = e.replace("#", "").trim(), s = n.length === 3 ? n.split("").map((a) => a + a).join("") : n.padEnd(6, "0").slice(0, 6), o = parseInt(s, 16);
  return Number.isNaN(o) ? [255, 179, 199] : [o >> 16 & 255, o >> 8 & 255, o & 255];
}
function ie(e, n, s) {
  const o = (a) => Math.max(0, Math.min(255, Math.round(a)));
  return "#" + [o(e), o(n), o(s)].map((a) => a.toString(16).padStart(2, "0")).join("").toUpperCase();
}
function ce(e, n, s) {
  e /= 255, n /= 255, s /= 255;
  const o = Math.max(e, n, s), a = Math.min(e, n, s);
  let i = 0, l = 0;
  const t = (o + a) / 2;
  if (o !== a) {
    const d = o - a;
    switch (l = t > 0.5 ? d / (2 - o - a) : d / (o + a), o) {
      case e:
        i = (n - s) / d + (n < s ? 6 : 0);
        break;
      case n:
        i = (s - e) / d + 2;
        break;
      default:
        i = (e - n) / d + 4;
        break;
    }
    i /= 6;
  }
  return [i * 360, l * 100, t * 100];
}
function le(e, n, s) {
  e = (e % 360 + 360) % 360, n = Math.max(0, Math.min(100, n)) / 100, s = Math.max(0, Math.min(100, s)) / 100;
  const o = (1 - Math.abs(2 * s - 1)) * n, a = o * (1 - Math.abs(e / 60 % 2 - 1)), i = s - o / 2;
  let l = 0, t = 0, d = 0;
  return e < 60 ? [l, t, d] = [o, a, 0] : e < 120 ? [l, t, d] = [a, o, 0] : e < 180 ? [l, t, d] = [0, o, a] : e < 240 ? [l, t, d] = [0, a, o] : e < 300 ? [l, t, d] = [a, 0, o] : [l, t, d] = [o, 0, a], [(l + i) * 255, (t + i) * 255, (d + i) * 255];
}
function U(e, n) {
  const [s, o, a] = re(e), [i, l, t] = ce(s, o, a), d = n < 0 ? t * (1 + n / 100) : t + (100 - t) * (n / 100), y = n < 0 ? Math.min(100, l * 1.08 + 3) : l, [r, c, h] = le(i, y, d);
  return ie(r, c, h);
}
const de = {
  O: _,
  E: _,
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
function V(e) {
  return {
    ...de,
    B: e.body,
    D: U(e.body, -18),
    H: U(e.body, 38),
    L: e.belly,
    A: e.accent,
    C: e.cheek
  };
}
function j(e, n) {
  return e ? e.startsWith("#") ? e.toUpperCase() : n[e] ?? e : null;
}
const _e = [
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
], Q = 24, C = -10, Y = 33, R = -12, S = 27, K = Y - C + 1;
class v {
  data;
  constructor() {
    this.data = new Array(K * (S - R + 1)).fill(null);
  }
  idx(n, s) {
    const o = Math.round(n), a = Math.round(s);
    return o < C || o > Y || a < R || a > S ? -1 : (a - R) * K + (o - C);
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
  rect(n, s, o, a, i) {
    for (let l = Math.min(s, a); l <= Math.max(s, a); l++)
      for (let t = Math.min(n, o); t <= Math.max(n, o); t++) this.set(t, l, i);
  }
  symRect(n, s, o, a, i) {
    this.rect(n, s, o, a, i), this.rect(23 - o, s, 23 - n, a, i);
  }
  superellipse(n, s, o, a, i, l) {
    for (let t = Math.floor(s - a - 1); t <= Math.ceil(s + a + 1); t++)
      for (let d = Math.floor(n - o - 1); d <= Math.ceil(n + o + 1); d++) {
        const y = Math.abs(d - n) / o, r = Math.abs(t - s) / a;
        Math.pow(y, i) + Math.pow(r, i) <= 1 && this.set(d, t, l);
      }
  }
  bodyOval(n, s, o, a, i) {
    for (let l = Math.floor(s - a - 1); l <= Math.ceil(s + a + 1); l++)
      for (let t = Math.floor(n - o - 1); t <= Math.ceil(n + o + 1); t++) {
        const d = (t - n) / o, y = (l - s) / a;
        d * d + y * y <= 1 && this.onBody(t, l, i);
      }
  }
  circle(n, s, o, a) {
    for (let i = Math.floor(s - o - 1); i <= Math.ceil(s + o + 1); i++)
      for (let l = Math.floor(n - o - 1); l <= Math.ceil(n + o + 1); l++)
        (l - n) * (l - n) + (i - s) * (i - s) <= o * o && this.set(l, i, a);
  }
  drawArt(n, s, o, a) {
    n.forEach((i, l) => {
      for (let t = 0; t < i.length; t++) {
        const d = i[t];
        if (d === "." || d === " ") continue;
        const y = a[d];
        y && this.set(s + t, o + l, y);
      }
    });
  }
  outline(n = "O") {
    const s = [];
    for (let o = R; o <= S; o++)
      for (let a = -3; a < Q + 3; a++)
        if (this.get(a, o) === null && (this.get(a - 1, o) !== null || this.get(a + 1, o) !== null || this.get(a, o - 1) !== null || this.get(a, o + 1) !== null)) {
          const i = this.idx(a, o);
          i >= 0 && s.push(i);
        }
    for (const o of s) this.data[o] = n;
  }
  stampAt(n, s = 0, o = 0) {
    for (let a = R; a <= S; a++)
      for (let i = C; i <= Y; i++) {
        const l = n.get(i, a);
        l !== null && this.set(i + s, a + o, l);
      }
  }
  shifted(n, s) {
    const o = new v();
    for (let a = R; a <= S; a++)
      for (let i = C; i <= Y; i++) {
        const l = this.get(i, a);
        l !== null && o.set(i + n, a + s, l);
      }
    return o;
  }
  applyOverrides(n) {
    if (n)
      for (const s of Object.keys(n)) {
        const [o, a] = s.split(","), i = Number(o), l = Number(a);
        if (!Number.isFinite(i) || !Number.isFinite(l)) continue;
        const t = n[s];
        this.set(i, l, t === "" ? null : t);
      }
  }
  toMatrix(n = 0, s = 23) {
    const o = [];
    for (let a = n; a <= s; a++) {
      const i = [];
      for (let l = 0; l < Q; l++) i.push(this.get(l, a));
      o.push(i);
    }
    return o;
  }
}
const E = {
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
}, Ue = [
  { id: "none", label: "None" },
  { id: "bow", label: "Ribbon Bow" },
  { id: "crown", label: "Tiny Crown" },
  { id: "halo", label: "Angel Halo" },
  { id: "glasses", label: "Specs" },
  { id: "flower", label: "Daisy" }
], M = -4, T = 27, ye = M + T - 1;
function b(e, n = !0) {
  const s = new v();
  return e(s), n && s.outline("O"), s;
}
const z = b((e) => {
  e.drawArt([".R.R.", "RRRRR", "RRRRR", ".RRR.", "..R.."], 0, 0, { R: "R" });
});
function A(e, n, s = "B") {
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
function p(e, n, s, o = "B") {
  const a = (l, t) => e.set(n === "L" ? l : 23 - l, t, o), i = (l, t, d, y) => {
    for (let r = t; r <= y; r++) for (let c = l; c <= d; c++) a(c, r);
  };
  switch (s) {
    case "down":
      i(3, 15, 4, 16);
      break;
    case "up":
      i(3, 10, 4, 13), i(4, 12, 5, 13);
      break;
    case "out":
      i(2, 13, 4, 14), i(4, 14, 5, 14);
      break;
    case "wave":
      i(4, 12, 5, 13), i(3, 10, 4, 11), i(2, 8, 3, 9);
      break;
    case "hold":
      i(4, 15, 5, 17);
      break;
  }
}
function Z(e, n, s) {
  const o = (i, l) => e.set(n === "L" ? i : 23 - i, l, "L"), a = (i, l, t, d) => {
    for (let y = l; y <= d; y++) for (let r = i; r <= t; r++) o(r, y);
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
function k(e) {
  for (let n = 5; n <= 18; n++)
    for (let s = 20; s >= 17; s--)
      if (e.get(n, s) === "B" && (e.get(n, s + 1) === "O" || e.get(n, s + 1) === "D")) {
        e.set(n, s, "D");
        break;
      }
}
const O = /* @__PURE__ */ new Map(), he = Object.keys(E), ue = new Set("BDHLACOWSGgYyRrTPFNE".split(""));
function X(e) {
  const n = [];
  if (!e || typeof e != "object") return ["species must be an object"];
  (!e.id || typeof e.id != "string" || !/^[a-z0-9_-]{2,32}$/.test(e.id)) && n.push("id must be 2-32 chars of a-z 0-9 _ -"), e.id && he.includes(e.id) && n.push(`id "${e.id}" is a built-in species`);
  const s = (o, a) => {
    if (o !== void 0) {
      if (!Array.isArray(o) || o.length === 0 || o.length > 24) {
        n.push(`${a} must be 1-24 rows`);
        return;
      }
      o.forEach((i, l) => {
        if (typeof i != "string" || i.length > 24) n.push(`${a}[${l}] must be a string of at most 24 chars`);
        else for (const t of i) t !== "." && t !== " " && !ue.has(t) && n.push(`${a}[${l}] has unknown token "${t}"`);
      });
    }
  };
  return e.art || n.push("art is required"), s(e.art, "art"), s(e.artUp, "artUp"), s(e.artDroop, "artDroop"), n;
}
function me(e) {
  const n = X(e);
  if (n.length) throw new Error(`Invalid species: ${n.join("; ")}`);
  const s = { ...e, label: e.label || e.id };
  return O.set(e.id, s), E[e.id] = {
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
function Ke() {
  return Array.from(O.values());
}
function Ze(e) {
  O.delete(e) && delete E[e];
}
function pe(e) {
  return E[e] ? e : "mochi";
}
function fe(e, n, s, o, a) {
  const i = new v();
  (n === "up" && e.artUp || n === "droop" && e.artDroop || e.art).forEach((d, y) => {
    for (let r = 0; r < d.length && r < Q; r++) {
      const c = d[r];
      c !== "." && c !== " " && i.set(r, y, c);
    }
  });
  const t = e.limbs ?? "arms+legs";
  return (t === "arms+legs" || t === "legs") && A(i, s, "B"), (t === "arms+legs" || t === "arms") && (p(i, "L", o, "B"), p(i, "R", a, "B")), e.autoOutline !== !1 && i.outline("O"), k(i), i;
}
function ge(e, n, s, o, a, i) {
  const l = O.get(e);
  if (l) return fe(l, n, s, o, a);
  const t = new v();
  if (e === "mochi") {
    if (t.circle(18.5, 16.5, 1.7, "B"), n === "droop")
      t.symRect(3, 8, 8, 11, "B"), t.symRect(2, 10, 4, 15, "B");
    else {
      const r = n === "up" ? -1 : 0;
      t.symRect(5, 4 + r, 8, 10, "B"), t.symRect(6, 3 + r, 7, 4 + r, "B");
    }
    if (t.superellipse(11.5, 14.5, 7.2, 5.3, 2.5, "B"), A(t, s, "B"), p(t, "L", o, "B"), p(t, "R", a, "B"), t.outline("O"), k(t), n === "droop")
      for (let r = 11; r <= 14; r++) t.symBody(3, r, "A");
    else {
      const r = n === "up" ? -1 : 0;
      for (let c = 5 + r; c <= 8 + r; c++)
        t.symBody(6, c, "A"), t.symBody(7, c, "A");
    }
    return t.bodyOval(11.5, 18, 3.8, 2, "L"), t;
  }
  if (e === "neko") {
    if (t.rect(17, 15, 20, 18, "B"), t.rect(19, 10, 21, 16, "B"), t.rect(18, 9, 20, 11, "B"), n === "droop")
      t.symRect(4, 8, 8, 11, "B"), t.symRect(2, 9, 5, 10, "B");
    else {
      const r = n === "up" ? -1 : 0, c = [
        [4, 5, 6],
        [5, 5, 7],
        [6, 5, 8],
        [7, 5, 9],
        [8, 5, 10],
        [9, 5, 11]
      ];
      for (const [h, u, m] of c) t.symRect(u, h + r, m, h + r, "B");
    }
    if (t.superellipse(11.5, 14.5, 6.8, 5.3, 2.6, "B"), A(t, s, "B"), p(t, "L", o, "B"), p(t, "R", a, "B"), t.outline("O"), k(t), n === "droop")
      for (const r of [4, 5, 6]) t.symBody(r, 9, "A");
    else {
      const r = n === "up" ? -1 : 0;
      for (const [c, h] of [[6, 6], [6, 7], [7, 7], [6, 8], [7, 8]])
        t.symBody(c, h + r, "A");
    }
    for (const [r, c] of [[19, 10], [20, 10], [19, 11], [20, 11], [18, 10]])
      t.onBody(r, c, "A");
    t.bodyOval(11.5, 18.6, 3.5, 2, "L");
    for (let r = 7; r <= 16; r++) t.onFill(r, 16, "A");
    return t.set(11, 17, "Y"), t.set(12, 17, "Y"), t;
  }
  if (e === "chick") {
    t.superellipse(11.5, 14, 6.9, 5.2, 2.1, "B"), t.rect(17, 13, 19, 15, "B"), Z(t, "L", o), Z(t, "R", a), t.outline("O"), k(t);
    const r = new v();
    r.symSet(11, 6, "F"), r.symSet(11, 7, "F"), r.symSet(11, 8, "F"), r.symSet(9, 5, "F"), r.symSet(10, 5, "F"), r.symSet(8, 6, "F"), r.symSet(9, 6, "F"), r.symSet(10, 6, "F"), r.outline("O"), t.stampAt(r, 0, 0);
    const c = b((h) => {
      s === "left" ? (h.rect(6, 20, 9, 20, "A"), h.rect(14, 19, 17, 19, "A")) : s === "right" ? (h.rect(6, 19, 9, 19, "A"), h.rect(14, 20, 17, 20, "A")) : s === "tuck" ? (h.rect(7, 19, 9, 19, "A"), h.rect(14, 19, 16, 19, "A")) : (h.rect(6, 20, 9, 20, "A"), h.rect(14, 20, 17, 20, "A"));
    }, !0);
    return t.stampAt(c, 0, 0), t.bodyOval(11.5, 17.4, 3, 1.4, "L"), t;
  }
  if (e === "bloop") {
    t.superellipse(11.5, 13.6, 6.6, 4.8, 2.4, "B"), t.rect(6, 14, 17, 17, "B"), t.symRect(6, 18, 8, 18, "B"), t.rect(11, 18, 12, 18, "B"), p(t, "L", o, "B"), p(t, "R", a, "B"), t.outline("O"), k(t), t.bodyOval(11.5, 15.8, 3.6, 1.5, "L");
    const r = new v();
    return r.symSet(11, 4, "A"), r.rect(10, 5, 13, 6, "A"), r.symRect(11, 7, 12, 7, "A"), r.outline("O"), t.stampAt(r, 0, 0), t;
  }
  if (e === "tabby") {
    if (t.rect(17, 15, 20, 17, "B"), t.rect(19, 10, 20, 15, "B"), n === "droop")
      t.symRect(4, 8, 8, 11, "B"), t.symRect(2, 9, 5, 10, "B");
    else {
      const r = n === "up" ? -1 : 0, c = [[4, 5, 5], [5, 5, 6], [6, 5, 7], [7, 5, 8], [8, 5, 9], [9, 5, 10]];
      for (const [h, u, m] of c) t.symRect(u, h + r, m, h + r, "B");
    }
    if (t.superellipse(11.5, 14.5, 7, 5.3, 2.6, "B"), A(t, s, "B"), p(t, "L", o, "B"), p(t, "R", a, "B"), t.outline("O"), k(t), n !== "droop") {
      const r = n === "up" ? -1 : 0;
      for (const [c, h] of [[6, 7], [6, 8], [7, 8]]) t.symBody(c, h + r, "A");
    }
    for (const [r, c] of [[11, 9], [12, 9], [11, 10], [12, 10], [9, 10], [14, 10]]) t.onBody(r, c, "D");
    for (const [r, c] of [[19, 11], [20, 11], [19, 13], [20, 13], [17, 16], [18, 16]]) t.onBody(r, c, "D");
    return t.bodyOval(11.5, 18.4, 3.6, 2, "L"), t;
  }
  if (e === "kitty") {
    if (t.circle(19, 17, 1.9, "B"), n === "droop")
      t.symRect(4, 8, 8, 10, "B"), t.symRect(3, 9, 4, 11, "B");
    else {
      const r = n === "up" ? -1 : 0, c = [[5, 5, 6], [6, 5, 7], [7, 5, 8], [8, 4, 9], [9, 4, 10]];
      for (const [h, u, m] of c) t.symRect(u, h + r, m, h + r, "B");
    }
    if (t.superellipse(11.5, 14.8, 7.4, 5.4, 2.3, "B"), t.symSet(3, 15, "B"), t.symSet(3, 13, "B"), A(t, s, "B"), p(t, "L", o, "B"), p(t, "R", a, "B"), t.outline("O"), k(t), n !== "droop") {
      const r = n === "up" ? -1 : 0;
      for (const [c, h] of [[6, 7], [6, 8], [7, 8], [6, 9]]) t.symBody(c, h + r, "A");
    }
    for (const [r, c] of [[11, 9], [12, 9], [11, 10]]) t.onBody(r, c, "D");
    return t.bodyOval(11.5, 15.4, 2.4, 1, "L"), t.bodyOval(11.5, 18.6, 3.4, 1.8, "L"), t;
  }
  if (e === "pup") {
    const r = i % 2;
    t.rect(18, 15 - r, 20, 16 - r, "B"), t.superellipse(11.5, 14.4, 7, 5.4, 2.5, "B");
    const c = n === "up" ? -1 : n === "droop" ? 1 : 0;
    t.symRect(2, 8 + c, 5, 14 + c, "B"), t.symRect(3, 7 + c, 6, 8 + c, "B"), A(t, s, "B"), p(t, "L", o, "B"), p(t, "R", a, "B"), t.outline("O"), k(t);
    for (let h = 8 + c; h <= 14 + c; h++)
      for (const u of [2, 3, 4, 5]) t.symBody(u, h, "A");
    for (const h of [3, 4, 5, 6]) t.symBody(h, 7 + c, "A");
    for (const [h, u] of [[14, 9], [15, 9], [16, 9], [15, 10], [16, 10]]) t.onBody(h, u, "A");
    return t.bodyOval(11.5, 15.2, 2.8, 1.2, "L"), t.bodyOval(11.5, 18.4, 3.5, 1.9, "L"), t;
  }
  if (e === "lop") {
    if (t.circle(18.8, 17, 1.6, "B"), n === "droop")
      t.symRect(4, 7, 7, 9, "B"), t.symRect(2, 9, 4, 17, "B");
    else {
      const r = n === "up" ? -1 : 0;
      t.symRect(6, 1 + r, 8, 10, "B"), t.symRect(7, 0 + r, 7, 0 + r, "B");
    }
    if (t.superellipse(11.5, 14.6, 6.9, 5.2, 2.5, "B"), A(t, s, "B"), p(t, "L", o, "B"), p(t, "R", a, "B"), t.outline("O"), k(t), n === "droop")
      for (let r = 10; r <= 16; r++) t.symBody(3, r, "A");
    else {
      const r = n === "up" ? -1 : 0;
      for (let c = 2 + r; c <= 8 + r; c++) t.symBody(7, c, "A");
    }
    return t.bodyOval(11.5, 18.2, 3.4, 1.9, "L"), t;
  }
  if (e === "panda") {
    const r = n === "up" ? -1 : n === "droop" ? 1 : 0;
    t.symRect(4, 6 + r, 7, 9 + r, "B"), t.symRect(5, 5 + r, 6, 5 + r, "B"), t.superellipse(11.5, 14.5, 7.2, 5.4, 2.4, "B"), A(t, s, "B"), p(t, "L", o, "B"), p(t, "R", a, "B"), t.outline("O"), k(t);
    for (let h = 3; h <= 8 + r; h++) for (let u = 3; u <= 8; u++) t.symBody(u, h, "A");
    const c = new v();
    A(c, s, "B"), p(c, "L", o, "B"), p(c, "R", a, "B");
    for (let h = 0; h <= 22; h++) for (let u = 0; u <= 23; u++) c.get(u, h) && t.onBody(u, h, "A");
    for (let h = 10; h <= 14; h++)
      for (let u = 7; u <= 10; u++)
        (u === 7 || u === 10) && (h === 10 || h === 14) || t.symBody(u, h, "A");
    return t.bodyOval(11.5, 18, 3.4, 1.8, "L"), t;
  }
  t.superellipse(11.5, 13.5, 7, 6, 4.5, "B"), t.rect(11, 5, 12, 9, "g"), t.symRect(3, 12, 4, 15, "G"), A(t, s, "g"), p(t, "L", o, "B"), p(t, "R", a, "B"), t.outline("O"), k(t);
  for (let r = 14; r <= 15; r++)
    for (const c of [3, 4, 19, 20]) t.get(c, r) === "G" && t.set(c, r, "g");
  const d = b((r) => {
    r.drawArt([".LL.", "LLLL", ".LL."], 0, 0, { L: "L" });
  }, !0);
  t.stampAt(d, 10, 1);
  for (let r = 10; r <= 17; r++)
    for (let c = 7; c <= 16; c++)
      (c === 7 || c === 16) && (r === 10 || r === 17) || t.set(c, r, "S");
  const y = b((r) => {
    r.rect(0, 0, 1, 1, "A");
  }, !0);
  return t.stampAt(y, 11, 18), t;
}
function be(e, n, s, o, a, i) {
  const l = E[n], t = l.visor, d = n === "panda", y = t ? "L" : d ? "W" : "E", r = t ? "S" : d ? "E" : "W", c = l.eyeC0 + (i?.dx ?? 0), h = c + 1, u = l.eyeY + (i?.dy ?? 0), m = (w, f, g) => e.symSet(w, f, g), B = a && (s === "normal" || s === "wide") ? "closed" : s;
  if (t)
    e.set(7, 14, "A"), e.set(16, 14, "A"), e.set(7, 15, "A"), e.set(16, 15, "A");
  else
    for (let w = u + 2; w <= u + 3; w++)
      for (let f = c - 2; f <= c - 1; f++) e.symBody(f, w, "C");
  const F = (w) => {
    e.rect(c, u, h, u + 2, y), e.rect(23 - h, u, 23 - c, u + 2, y), e.set(c, u, r), e.set(23 - c, u, r), w === "wide" && (e.set(h, u + 2, r), e.set(23 - h, u + 2, r));
  };
  if (B === "heart")
    e.stampAt(z, c - 2, u - 1), e.stampAt(z, 23 - (c - 2) - 5 + 1, u - 1);
  else if (B === "wink")
    e.rect(c, u, h, u + 2, y), e.set(c, u, r), e.set(23 - (c - 1), u + 1, y), e.set(23 - c, u, y), e.set(23 - h, u + 1, y);
  else
    switch (B) {
      case "normal":
        F("normal");
        break;
      case "wide":
        F("wide");
        break;
      case "happy":
        m(c - 1, u + 1, y), m(c, u, y), m(h, u + 1, y);
        break;
      case "closed":
        m(c - 1, u + 1, y), m(c, u + 1, y), m(h, u + 1, y);
        break;
      case "sad":
        F("wide"), e.set(c, u + 3, "T"), e.set(23 - c, u + 3, "T");
        break;
      case "focus":
        e.rect(c, u + 1, h, u + 2, y), e.rect(23 - h, u + 1, 23 - c, u + 2, y);
        break;
    }
  if (l.beak)
    we(e, o);
  else {
    const f = t ? "L" : "E";
    switch (o) {
      case "smile":
        m(10, 14, f), m(11, 15, f);
        break;
      case "cat":
        m(9, 14, f), m(10, 15, f), m(11, 14, f);
        break;
      case "open":
        if (t)
          for (let g = 14; g <= 16; g++)
            for (let L = 10; L <= 13; L++)
              e.set(L, g, L === 10 || L === 13 || g === 14 || g === 16 ? "L" : "S");
        else {
          for (let g = 14; g <= 16; g++)
            m(10, g, "E"), m(11, g, "E");
          e.set(11, 16, "C"), e.set(12, 16, "C");
        }
        break;
      case "o":
        m(11, 14, f), m(11, 15, f);
        break;
      case "sad":
        m(10, 15, f), m(11, 14, f);
        break;
      case "flat":
        m(11, 14, f);
        break;
      case "yum":
        if (t) {
          for (let g = 10; g <= 13; g++) e.set(g, 14, "L");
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
function we(e, n) {
  if (n === "open" || n === "yum" || n === "o") {
    const s = b((o) => {
      o.rect(0, 0, 3, 0, "A"), o.rect(1, 1, 2, 1, "E"), o.rect(1, 2, 2, 2, "A");
    }, !0);
    e.stampAt(s, 10, 13);
  } else if (n === "sad" || n === "flat") {
    const s = b((o) => {
      o.rect(0, 0, 1, 1, "A");
    }, !0);
    e.stampAt(s, 11, 14);
  } else {
    const s = b((o) => {
      o.rect(1, 0, 2, 0, "A"), o.rect(0, 1, 3, 1, "A");
    }, !0);
    e.stampAt(s, 10, 13);
  }
}
function ke(e) {
  const n = b((s) => {
    s.rect(9, 5, 14, 8, "Y"), s.rect(7, 7, 16, 8, "Y"), s.rect(8, 6, 15, 6, "Y"), s.rect(4, 9, 19, 9, "Y");
  }, !0);
  e.stampAt(n, 0, 0);
  for (let s = 5; s <= 8; s++)
    for (const o of [11, 12])
      e.get(o, s) === "Y" && e.set(o, s, "y");
}
const Fe = ["AA.K.AA", "AAAKAAA", "AA.K.AA", ".A...A."], Ae = { A: "A", K: "L" };
function Be(e, n, s) {
  if (n === "none" || n === "glasses") return;
  const o = s === "mecha", a = s === "mochi";
  switch (n) {
    case "bow": {
      const i = b((d) => {
        d.drawArt(Fe, 0, 0, Ae);
      }, !0), l = a ? 5 : o ? 7 : s === "bloop" ? 5 : 6, t = a ? 13 : 12;
      e.stampAt(i, t, l);
      break;
    }
    case "crown": {
      const i = b((t) => {
        t.drawArt(["Y..Y..Y", "YY.Y.YY", "YYYYYYY", "YYYRYYY"], 0, 0, { Y: "Y", R: "R" });
      }, !0), l = a ? 5 : s === "chick" ? 3 : o ? 5 : 3;
      e.stampAt(i, 8, l);
      break;
    }
    case "halo": {
      const i = a ? -3 : o || s === "chick" ? -1 : 0;
      e.rect(8, i, 15, i, "Y"), e.set(7, i + 1, "Y"), e.set(16, i + 1, "Y"), e.rect(8, i + 2, 15, i + 2, "Y"), e.set(7, i + 2, "Y"), e.set(16, i + 2, "Y");
      break;
    }
    case "flower": {
      const i = b((d) => {
        d.drawArt(["..W..", ".WWW.", "WWYWW", ".WWW.", "..W.."], 0, 0, { W: "W", Y: "Y" });
      }, !0), l = s === "chick" ? 16 : 2, t = a ? 5 : s === "chick" ? 8 : 7;
      e.stampAt(i, l, t);
      break;
    }
  }
}
function ve(e, n) {
  const s = E[n], o = s.visor ? "W" : "N", a = s.eyeC0, i = s.eyeY;
  for (let l = i - 1; l <= i + 3; l++)
    e.set(a - 1, l, o), e.set(a + 2, l, o), e.set(23 - (a - 1), l, o), e.set(23 - (a + 2), l, o);
  for (let l = a - 1; l <= a + 2; l++)
    e.set(l, i - 1, o), e.set(l, i + 3, o), e.set(23 - l, i - 1, o), e.set(23 - l, i + 3, o);
  for (let l = a + 3; l <= 23 - (a + 3); l++) e.set(l, i + 1, o);
}
const x = b((e) => {
  e.rect(0, 0, 1, 1, "B");
}, !0);
function Ee(e, n, s, o, a, i) {
  if (n === "none") return;
  const l = (d) => {
    e.stampAt(b(d, !0), s, o);
  }, t = (d, y, r) => {
    e.stampAt(x, d + s, r + o), e.stampAt(x, y + s, r + o);
  };
  switch (n) {
    case "laptop": {
      l((c) => {
        c.rect(7, 18, 16, 22, "G");
      });
      for (let c = 7; c <= 16; c++)
        e.get(c + s, 18 + o) === "G" && e.set(c + s, 18 + o, "A");
      for (let c = 19; c <= 21; c++)
        for (let h = 8; h <= 15; h++)
          e.get(h + s, c + o) !== "O" && e.set(h + s, c + o, "S");
      const d = a % 3;
      for (const c of [8 + d, 10 + d, 12])
        c >= 9 && c <= 15 && e.set(c + s, 19 + o, "F");
      e.set(8 + s, 19 + o, "Y");
      const y = a % 2;
      for (const c of [9 + y, 12 + y])
        c >= 8 && c <= 15 && e.set(c + s, 20 + o, "F");
      const r = a % 2;
      e.stampAt(x, 5 + s, 19 + r + o), e.stampAt(x, 16 + s, 20 - r + o);
      break;
    }
    case "hammer": {
      if (i.armR === "up") {
        l((y) => {
          y.rect(19, 6, 20, 13, "N"), y.rect(17, 3, 22, 5, "G");
        });
        for (let y = 18; y <= 21; y++)
          e.get(y + s, 5 + o) === "G" && e.set(y + s, 5 + o, "g");
        t(19, 19, 11);
      } else
        l((y) => {
          y.rect(18, 13, 20, 15, "N"), y.rect(20, 11, 22, 16, "G");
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
      for (const [c, h] of d)
        e.get(c + s, h + o) === "W" && e.set(c + s, h + o, "A");
      t(6, 14, 18);
      const y = b((c) => {
        c.rect(0, 0, 1, 1, "W");
      }, !0), r = a % 3;
      e.stampAt(y, 10 + s, 10 - r + o), e.stampAt(y, 13 + s, 8 - (r + 2) % 3 + o);
      break;
    }
    case "onigiri": {
      const d = i.mouth === "yum" || i.mouth === "open", y = d ? 16 : 17;
      l((r) => {
        r.drawArt(["..WW..", ".WWWW.", "WWWWWW", "WSSSSW", "WSSSSW"], 9, y, { W: "W", S: "S" });
      }), t(7, 14, 19), d && (e.set(7 + s, 14 + o, "W"), e.set(16 + s, 15 + a % 2 + o, "Y"), e.set(6 + s, 16 + o, "W"));
      break;
    }
    case "book": {
      const d = b((r) => {
        r.rect(6, 0, 17, 4, "A"), r.rect(7, 1, 11, 3, "W"), r.rect(12, 1, 16, 3, "W");
      }, !0);
      e.stampAt(d, s, 17 + o);
      const y = [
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
      for (const [r, c] of y)
        e.get(r + s, c + o) === "W" && e.set(r + s, c + o, "G");
      break;
    }
    case "gamepad": {
      l((y) => {
        y.rect(8, 17, 15, 20, "S"), y.rect(7, 18, 16, 19, "S");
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
      l((y) => {
        y.rect(11, 15, 12, 20, "F"), y.drawArt(["AAAAAA", ".AAAA.", "..AA.."], 9, 18, { A: "A" });
      });
      const d = [
        [9, 13, "W"],
        [14, 13, "R"],
        [11, 11, "Y"]
      ];
      for (const [y, r, c] of d) {
        const h = b((u) => {
          u.drawArt([".P.", "PCP", ".P."], 0, 0, { P: c, C: "Y" });
        }, !0);
        e.stampAt(h, y - 1 + s, r - 1 + o);
      }
      t(7, 14, 19);
      break;
    }
  }
}
function Re(e, n, s, o, a, i, l) {
  if (n === "none") return;
  const t = a % 2;
  switch (n) {
    case "hearts":
      e.stampAt(z, 0 + s, 3 - t), e.stampAt(z, 19 + s, 2 + t);
      break;
    case "tear": {
      const d = a % 4, y = (a + 2) % 4, r = i - 1, c = 23 - r;
      for (const [h, u] of [[r, d], [c, y]]) {
        const m = l + 4 + u * 2 + o;
        e.set(h, m, "T"), e.set(h, m + 1, "T"), e.set(h, m, "W");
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
      const d = a % 2, y = d === 0 ? [[21, 9], [22, 13], [19, 7]] : [[22, 10], [20, 6]];
      for (const [r, c] of y)
        e.set(r, c, "Y"), e.set(r - 1, c, "Y"), e.set(r, c - 1, "Y");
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
      const d = b((r) => {
        r.drawArt([".WW.", "WWWW", "WWWW"], 0, 0, { W: "W" });
      }, !0), y = a % 2;
      e.stampAt(d, -y, 8), e.stampAt(d, 20 + y, 8);
      break;
    }
    case "question": {
      e.drawArt([".PPP.", "P...P", "...P.", "..P..", ".....", "..P.."], 18, 1 - t, { P: "P" }), e.set(16, 8, "G"), e.set(17, 7 - t, "G");
      break;
    }
  }
}
function Le(e, n, s, o, a, i, l = {}) {
  e = pe(e);
  const t = E[e], d = o.earMood ?? "normal", y = o.leg ?? "stand", r = o.armL ?? "down", c = o.armR ?? "down", h = ge(e, d, y, r, c, i);
  if (O.get(e)?.face !== !1 && be(h, e, o.eye ?? "normal", o.mouth ?? t.defaultMouth, l.blink ?? !1, l.eyeLook), o.prop === "hammer" && ke(h), Be(h, n, e), n === "glasses") {
    const w = new v();
    ve(w, e), h.stampAt(w, 0, 0);
  }
  !l.skipPixelEdits && s && h.applyOverrides(s);
  const u = t.hoverBase + (e === "bloop" && i % 2 === 0 ? -1 : 0), m = Math.round(o.dx ?? 0), B = Math.round(o.dy ?? 0) + u, F = h.shifted(m, B);
  return Ee(F, o.prop ?? "none", m, B, i, o), Re(F, o.emote ?? "none", m, B, i, t.eyeC0, t.eyeY), !l.skipFrameOverrides && o.overrides && F.applyOverrides(o.overrides), F;
}
function J(e, n, s, o, a, i, l) {
  return Le(e, n, s, o, a, i, l).toMatrix(
    M,
    ye
  );
}
function Se(e, n, s = M) {
  const o = V(n), a = /* @__PURE__ */ new Map();
  for (let i = 0; i < e.length; i++) {
    const l = s + i, t = e[i];
    let d = 0;
    for (; d < t.length; ) {
      const y = j(t[d], o);
      if (!y) {
        d++;
        continue;
      }
      let r = d + 1;
      for (; r < t.length && j(t[r], o) === y; ) r++;
      const c = r - d, h = a.get(y) ?? [];
      h.push(`M${d} ${l}h${c}v1h${-c}z`), a.set(y, h), d = r;
    }
  }
  return Array.from(a.entries()).map(([i, l]) => ({ color: i, d: l.join("") }));
}
const Ve = "2.2.0", D = /* @__PURE__ */ new Map(), I = /* @__PURE__ */ new Map();
function Ce() {
  return [...q.filter((n) => !D.has(n.id)), ...D.values()];
}
function Xe() {
  return [...$.filter((e) => !I.has(e.id)), ...I.values()];
}
function Me(e) {
  return D.get(e) ?? q.find((n) => n.id === e);
}
function Pe(e) {
  return I.get(e) ?? $.find((n) => n.id === e);
}
function Oe(e) {
  const n = q[0];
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
function xe(e) {
  const n = Oe(e);
  return D.set(n.id, n), n;
}
function We(e) {
  return {
    name: e.name ?? e.id,
    icon: e.icon ?? "star",
    category: e.category ?? "custom",
    description: e.description ?? "",
    fps: Math.max(1, Math.min(16, e.fps ?? 6)),
    loop: e.loop ?? !0,
    moveSpeed: Math.max(0, Math.min(36, e.moveSpeed ?? 0)),
    id: e.id,
    frames: e.frames.map((n, s) => H({ ...n, id: n.id ?? `${e.id}-${s + 1}` }))
  };
}
function Ye(e) {
  const n = We(e);
  return I.set(n.id, n), n;
}
function Te(e) {
  const n = [];
  let s = 0;
  for (const i of e.species ?? []) {
    const l = X(i);
    l.length ? n.push(`species ${i?.id}: ${l.join(", ")}`) : (me(i), s++);
  }
  let o = 0;
  for (const i of e.pets ?? []) {
    if (!i || typeof i.id != "string") {
      n.push("pet without id");
      continue;
    }
    i.species && !E[i.species] && n.push(`pet ${i.id}: unknown species "${i.species}" (falls back to mochi)`), xe(i), o++;
  }
  let a = 0;
  for (const i of e.customActions ?? []) {
    if (!i || typeof i.id != "string" || !Array.isArray(i.frames) || !i.frames.length) {
      n.push(`action ${i?.id ?? "?"}: needs id and frames`);
      continue;
    }
    Ye(i), a++;
  }
  return { species: s, pets: o, actions: a, errors: n };
}
function N(e) {
  if (typeof e != "string") return e;
  const n = Me(e);
  if (!n) throw new Error(`Unknown pet "${e}". Known: ${Ce().map((s) => s.id).join(", ")}`);
  return n;
}
function P(e) {
  return typeof e != "string" ? e : Pe(e) ?? $[0];
}
function ee(e, n = "idle", s = 0, o = {}) {
  const a = N(e), i = P(n), l = i.frames.length ? i.frames : [H()], t = (s % l.length + l.length) % l.length, d = J(a.species, a.accessory, a.pixelEdits, l[t], t, s, { blink: o.blink, eyeLook: o.eyeLook }), y = Se(d, a.palette, M), r = o.size ?? 120, c = r * T / 24, h = o.facing === -1 ? ' transform="translate(24,0) scale(-1,1)"' : "", u = o.shadow === !1 ? "" : '<rect x="5" y="22" width="14" height="1" fill="rgba(42,36,51,0.17)"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r}" height="${c}" viewBox="0 ${M} 24 ${T}" shape-rendering="crispEdges" style="overflow:visible">${u}<g${h}>${y.map((m) => `<path d="${m.d}" fill="${m.color}"/>`).join("")}</g></svg>`;
}
function ze(e, n, s = "idle", o = 0, a = {}) {
  const i = N(n), l = P(s), t = l.frames.length ? l.frames : [H()], d = (o % t.length + t.length) % t.length, y = J(i.species, i.accessory, i.pixelEdits, t[d], d, o, { eyeLook: a.eyeLook }), r = V(i.palette), c = a.scale ?? 4, h = a.x ?? 0, u = a.y ?? 0;
  y.forEach(
    (m, B) => m.forEach((F, w) => {
      const f = j(F, r);
      if (!f) return;
      const g = a.facing === -1 ? 23 - w : w;
      e.fillStyle = f, e.fillRect(h + g * c, u + B * c, c, c);
    })
  );
}
function Je(e, n = "idle", s = 8) {
  const o = P(n), a = Math.max(1, o.frames.length), i = document.createElement("canvas");
  i.width = 24 * s * a, i.height = T * s;
  const l = i.getContext("2d");
  for (let t = 0; t < a; t++) ze(l, e, o, t, { x: t * 24 * s, scale: s });
  return i.toDataURL("image/png");
}
function De(e, n) {
  const s = typeof e == "string" ? document.querySelector(e) : e;
  if (!s) throw new Error(`PixelPet.mount: element not found (${String(e)})`);
  let o = N(n.pet), a = P(n.action ?? "idle"), i = n.facing ?? 1, l = 0, t = null;
  const d = () => {
    const c = l / (a.fps || 6) % 3.9 > 3.72;
    s.innerHTML = ee(o, a, l, { size: n.size, facing: i, shadow: n.shadow, blink: c });
  }, y = () => {
    r(), t = window.setInterval(() => {
      l++, d();
    }, Math.max(40, Math.round(1e3 / (a.fps || 6))));
  }, r = () => {
    t !== null && window.clearInterval(t), t = null;
  };
  return d(), y(), {
    element: s,
    setAction(c) {
      a = P(c), l = 0, d(), t !== null && y();
    },
    setPet(c) {
      o = N(c), d();
    },
    setFacing(c) {
      i = c, d();
    },
    play: y,
    pause: r,
    destroy() {
      r(), s.innerHTML = "";
    }
  };
}
function Ie(e = "pixel-pet") {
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
          Te(await a.json());
        } catch {
          this.#o = "";
        }
        this.isConnected && this.#s();
      }
    }
    #s() {
      const o = this.getAttribute("pet") || "mochi", a = this.getAttribute("action") || "idle", i = Number(this.getAttribute("size")) || 120, l = this.getAttribute("facing") === "-1" ? -1 : 1, t = this.getAttribute("shadow") !== "false";
      try {
        if (this.#t?.destroy(), this.#t = null, this.hasAttribute("static")) {
          const d = Number(this.getAttribute("frame")) || 0;
          this.#e.innerHTML = ee(o, a, d, { size: i, facing: l, shadow: t });
        } else
          this.#t = De(this.#e, { pet: o, action: a, size: i, facing: l, shadow: t });
      } catch {
        this.#e.textContent = `Unknown pet "${o}"`, this.#e.style.lineHeight = "normal";
      }
    }
  }
  return customElements.define(e, n), !0;
}
Ie();
export {
  Ue as ACCESSORY_LIST,
  Ne as ACTION_TEMPLATES,
  $ as BUILTIN_ACTIONS,
  he as BUILTIN_SPECIES,
  q as DEFAULT_PETS,
  de as FIXED_TOKENS,
  se as NEED_EFFECTS,
  _e as PALETTE_THEMES,
  je as PERSONALITIES,
  E as SPECIES_META,
  Ve as VERSION,
  V as buildTokenMap,
  Qe as chooseAutonomousAction,
  We as createAction,
  Oe as createPet,
  $e as defaultNeeds,
  Ye as defineAction,
  xe as definePet,
  Ie as definePixelPetElement,
  me as defineSpecies,
  Pe as getAction,
  Ke as getCustomSpecies,
  Me as getPet,
  Xe as listActions,
  Ce as listPets,
  Te as loadPack,
  H as makeFrame,
  Se as matrixToPaths,
  Ge as moodLabel,
  De as mount,
  He as quoteFor,
  Ze as removeSpecies,
  J as renderPetMatrix,
  ee as renderSVG,
  ze as renderToCanvas,
  j as resolveColor,
  Je as spriteSheetDataURL,
  qe as tickNeeds,
  X as validateSpecies
};
