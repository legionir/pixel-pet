let q = 0;
function J(e = "f") {
  return q += 1, `${e}-${Date.now().toString(36)}-${q}`;
}
function Q(e = {}) {
  return {
    id: e.id ?? J("frame"),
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
const H = [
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
], De = [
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
], $ = [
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
], Te = {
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
function ze(e, n, o, s) {
  const r = e.stats, i = {
    idle: 8 + Math.max(0, 50 - r.energy) * 0.1,
    walk: 10 + r.energy * 0.14,
    run: Math.max(0.5, (r.energy - 40) * 0.3 + r.chaos * 0.22),
    happy: 4 + r.charm * 0.1,
    love: r.charm * 0.07,
    sad: e.personalityId === "shy" ? 9 : e.personalityId === "sassy" ? 5 : 0.5,
    working: r.focus * 0.28,
    typing: r.focus * 0.34,
    sleep: Math.max(1, (100 - r.energy) * 0.45),
    eat: 7 + (e.personalityId === "sleepy" ? 15 : 0),
    dance: 3 + r.charm * 0.06 + r.chaos * 0.08,
    wave: 2 + r.charm * 0.04,
    play: 3 + r.energy * 0.05 + r.chaos * 0.05,
    think: 2 + r.focus * 0.05,
    grumpy: 0.3
  };
  if (s) {
    const a = Math.max(0, 45 - s.fullness), c = Math.max(0, 40 - s.energy), d = Math.max(0, 40 - s.joy);
    i.eat += a * 1.6, i.sleep += c * 2.2, i.sad += d * 0.9, i.grumpy += (a + d) * 0.35, c > 0 && (i.run *= 0.2, i.dance *= 0.3, i.play *= 0.3), s.fullness > 92 && (i.eat *= 0.15), s.energy > 92 && (i.sleep *= 0.15);
  }
  const l = Object.keys(i);
  for (const a of n)
    a.category === "custom" && (i[a.id] = Date.now() - (a.createdAt ?? 0) < 9e4 ? 45 : 16, l.push(a.id));
  let t = 0;
  const y = l.map((a) => {
    let c = i[a] ?? 0;
    return a === o && a !== "sleep" && (c *= 0.35), t += c, { id: a, weight: c };
  });
  let m = Math.random() * t;
  for (const a of y)
    if (m -= a.weight, m <= 0) return a.id;
  return "idle";
}
function Ie(e, n) {
  const o = e.actionQuotes?.[n]?.length ? e.actionQuotes[n] : e.quotes;
  return o[Math.floor(Math.random() * o.length)] ?? "...";
}
const ee = { fullness: -0.12, energy: -0.06, joy: -0.08 }, te = {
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
}, x = (e) => Math.max(0, Math.min(100, e));
function Ne(e) {
  const n = e ? 55 + Math.round(e.stats.energy * 0.3) : 80;
  return { fullness: 82, energy: x(n), joy: 78 };
}
function oe(e, n, o = 1) {
  return {
    fullness: x(e.fullness + (n.fullness ?? 0) * o),
    energy: x(e.energy + (n.energy ?? 0) * o),
    joy: x(e.joy + (n.joy ?? 0) * o)
  };
}
function je(e, n, o) {
  return oe(e, te[n] ?? ee, o);
}
function se(e) {
  const n = Object.entries(e).sort((o, s) => o[1] - s[1]);
  return n[0][1] < 25 ? n[0][0] : null;
}
function Qe(e) {
  const n = (e.fullness + e.energy + e.joy) / 3, o = se(e);
  return o === "fullness" ? { label: "Hungry", emoji: "🍙" } : o === "energy" ? { label: "Sleepy", emoji: "😴" } : o === "joy" ? { label: "Lonely", emoji: "🥺" } : n > 75 ? { label: "Joyful", emoji: "✨" } : n > 50 ? { label: "Content", emoji: "🙂" } : { label: "Meh", emoji: "😐" };
}
const G = "#2A2433";
function ne(e) {
  const n = e.replace("#", "").trim(), o = n.length === 3 ? n.split("").map((r) => r + r).join("") : n.padEnd(6, "0").slice(0, 6), s = parseInt(o, 16);
  return Number.isNaN(s) ? [255, 179, 199] : [s >> 16 & 255, s >> 8 & 255, s & 255];
}
function ae(e, n, o) {
  const s = (r) => Math.max(0, Math.min(255, Math.round(r)));
  return "#" + [s(e), s(n), s(o)].map((r) => r.toString(16).padStart(2, "0")).join("").toUpperCase();
}
function re(e, n, o) {
  e /= 255, n /= 255, o /= 255;
  const s = Math.max(e, n, o), r = Math.min(e, n, o);
  let i = 0, l = 0;
  const t = (s + r) / 2;
  if (s !== r) {
    const y = s - r;
    switch (l = t > 0.5 ? y / (2 - s - r) : y / (s + r), s) {
      case e:
        i = (n - o) / y + (n < o ? 6 : 0);
        break;
      case n:
        i = (o - e) / y + 2;
        break;
      default:
        i = (e - n) / y + 4;
        break;
    }
    i /= 6;
  }
  return [i * 360, l * 100, t * 100];
}
function ie(e, n, o) {
  e = (e % 360 + 360) % 360, n = Math.max(0, Math.min(100, n)) / 100, o = Math.max(0, Math.min(100, o)) / 100;
  const s = (1 - Math.abs(2 * o - 1)) * n, r = s * (1 - Math.abs(e / 60 % 2 - 1)), i = o - s / 2;
  let l = 0, t = 0, y = 0;
  return e < 60 ? [l, t, y] = [s, r, 0] : e < 120 ? [l, t, y] = [r, s, 0] : e < 180 ? [l, t, y] = [0, s, r] : e < 240 ? [l, t, y] = [0, r, s] : e < 300 ? [l, t, y] = [r, 0, s] : [l, t, y] = [s, 0, r], [(l + i) * 255, (t + i) * 255, (y + i) * 255];
}
function _(e, n) {
  const [o, s, r] = ne(e), [i, l, t] = re(o, s, r), y = n < 0 ? t * (1 + n / 100) : t + (100 - t) * (n / 100), m = n < 0 ? Math.min(100, l * 1.08 + 3) : l, [a, c, d] = ie(i, m, y);
  return ae(a, c, d);
}
const ce = {
  O: G,
  E: G,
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
function Z(e) {
  return {
    ...ce,
    B: e.body,
    D: _(e.body, -18),
    H: _(e.body, 38),
    L: e.belly,
    A: e.accent,
    C: e.cheek
  };
}
function N(e, n) {
  return e ? e.startsWith("#") ? e.toUpperCase() : n[e] ?? e : null;
}
const He = [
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
], j = 24, L = -10, W = 33, R = -12, S = 27, U = W - L + 1;
class B {
  data;
  constructor() {
    this.data = new Array(U * (S - R + 1)).fill(null);
  }
  idx(n, o) {
    const s = Math.round(n), r = Math.round(o);
    return s < L || s > W || r < R || r > S ? -1 : (r - R) * U + (s - L);
  }
  get(n, o) {
    const s = this.idx(n, o);
    return s < 0 ? null : this.data[s];
  }
  set(n, o, s) {
    const r = this.idx(n, o);
    r >= 0 && (this.data[r] = s);
  }
  onBody(n, o, s) {
    const r = this.get(n, o);
    (r === "B" || r === "D" || r === "H" || r === "L") && this.set(n, o, s);
  }
  onFill(n, o, s) {
    const r = this.get(n, o);
    r !== null && r !== "O" && this.set(n, o, s);
  }
  symSet(n, o, s) {
    this.set(n, o, s), this.set(23 - n, o, s);
  }
  symBody(n, o, s) {
    this.onBody(n, o, s), this.onBody(23 - n, o, s);
  }
  rect(n, o, s, r, i) {
    for (let l = Math.min(o, r); l <= Math.max(o, r); l++)
      for (let t = Math.min(n, s); t <= Math.max(n, s); t++) this.set(t, l, i);
  }
  symRect(n, o, s, r, i) {
    this.rect(n, o, s, r, i), this.rect(23 - s, o, 23 - n, r, i);
  }
  superellipse(n, o, s, r, i, l) {
    for (let t = Math.floor(o - r - 1); t <= Math.ceil(o + r + 1); t++)
      for (let y = Math.floor(n - s - 1); y <= Math.ceil(n + s + 1); y++) {
        const m = Math.abs(y - n) / s, a = Math.abs(t - o) / r;
        Math.pow(m, i) + Math.pow(a, i) <= 1 && this.set(y, t, l);
      }
  }
  bodyOval(n, o, s, r, i) {
    for (let l = Math.floor(o - r - 1); l <= Math.ceil(o + r + 1); l++)
      for (let t = Math.floor(n - s - 1); t <= Math.ceil(n + s + 1); t++) {
        const y = (t - n) / s, m = (l - o) / r;
        y * y + m * m <= 1 && this.onBody(t, l, i);
      }
  }
  circle(n, o, s, r) {
    for (let i = Math.floor(o - s - 1); i <= Math.ceil(o + s + 1); i++)
      for (let l = Math.floor(n - s - 1); l <= Math.ceil(n + s + 1); l++)
        (l - n) * (l - n) + (i - o) * (i - o) <= s * s && this.set(l, i, r);
  }
  drawArt(n, o, s, r) {
    n.forEach((i, l) => {
      for (let t = 0; t < i.length; t++) {
        const y = i[t];
        if (y === "." || y === " ") continue;
        const m = r[y];
        m && this.set(o + t, s + l, m);
      }
    });
  }
  outline(n = "O") {
    const o = [];
    for (let s = R; s <= S; s++)
      for (let r = -3; r < j + 3; r++)
        if (this.get(r, s) === null && (this.get(r - 1, s) !== null || this.get(r + 1, s) !== null || this.get(r, s - 1) !== null || this.get(r, s + 1) !== null)) {
          const i = this.idx(r, s);
          i >= 0 && o.push(i);
        }
    for (const s of o) this.data[s] = n;
  }
  stampAt(n, o = 0, s = 0) {
    for (let r = R; r <= S; r++)
      for (let i = L; i <= W; i++) {
        const l = n.get(i, r);
        l !== null && this.set(i + o, r + s, l);
      }
  }
  shifted(n, o) {
    const s = new B();
    for (let r = R; r <= S; r++)
      for (let i = L; i <= W; i++) {
        const l = this.get(i, r);
        l !== null && s.set(i + n, r + o, l);
      }
    return s;
  }
  applyOverrides(n) {
    if (n)
      for (const o of Object.keys(n)) {
        const [s, r] = o.split(","), i = Number(s), l = Number(r);
        if (!Number.isFinite(i) || !Number.isFinite(l)) continue;
        const t = n[o];
        this.set(i, l, t === "" ? null : t);
      }
  }
  toMatrix(n = 0, o = 23) {
    const s = [];
    for (let r = n; r <= o; r++) {
      const i = [];
      for (let l = 0; l < j; l++) i.push(this.get(l, r));
      s.push(i);
    }
    return s;
  }
}
const v = {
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
}, $e = [
  { id: "none", label: "None" },
  { id: "bow", label: "Ribbon Bow" },
  { id: "crown", label: "Tiny Crown" },
  { id: "halo", label: "Angel Halo" },
  { id: "glasses", label: "Specs" },
  { id: "flower", label: "Daisy" }
], M = -4, Y = 27, le = M + Y - 1;
function b(e, n = !0) {
  const o = new B();
  return e(o), n && o.outline("O"), o;
}
const D = b((e) => {
  e.drawArt([".R.R.", "RRRRR", "RRRRR", ".RRR.", "..R.."], 0, 0, { R: "R" });
});
function F(e, n, o = "B") {
  switch (n) {
    case "stand":
      e.rect(6, 20, 9, 20, o), e.rect(14, 20, 17, 20, o);
      break;
    case "left":
      e.rect(5, 19, 8, 19, o), e.rect(14, 20, 17, 20, o);
      break;
    case "right":
      e.rect(6, 20, 9, 20, o), e.rect(15, 19, 18, 19, o);
      break;
    case "tuck":
      e.rect(7, 19, 9, 19, o), e.rect(14, 19, 16, 19, o);
      break;
    case "sit":
      e.rect(5, 20, 9, 20, o), e.rect(14, 20, 18, 20, o);
      break;
  }
}
function f(e, n, o, s = "B") {
  const r = (l, t) => e.set(n === "L" ? l : 23 - l, t, s), i = (l, t, y, m) => {
    for (let a = t; a <= m; a++) for (let c = l; c <= y; c++) r(c, a);
  };
  switch (o) {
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
function K(e, n, o) {
  const s = (i, l) => e.set(n === "L" ? i : 23 - i, l, "L"), r = (i, l, t, y) => {
    for (let m = l; m <= y; m++) for (let a = i; a <= t; a++) s(a, m);
  };
  switch (o) {
    case "down":
      r(3, 14, 4, 16);
      break;
    case "up":
      r(2, 9, 4, 11), r(4, 10, 5, 11);
      break;
    case "out":
      r(2, 12, 4, 13);
      break;
    case "wave":
      r(2, 10, 3, 11), r(4, 11, 5, 12);
      break;
    case "hold":
      r(4, 15, 5, 16);
      break;
  }
}
function k(e) {
  for (let n = 5; n <= 18; n++)
    for (let o = 20; o >= 17; o--)
      if (e.get(n, o) === "B" && (e.get(n, o + 1) === "O" || e.get(n, o + 1) === "D")) {
        e.set(n, o, "D");
        break;
      }
}
const P = /* @__PURE__ */ new Map(), ye = Object.keys(v), de = new Set("BDHLACOWSGgYyRrTPFNE".split(""));
function V(e) {
  const n = [];
  if (!e || typeof e != "object") return ["species must be an object"];
  (!e.id || typeof e.id != "string" || !/^[a-z0-9_-]{2,32}$/.test(e.id)) && n.push("id must be 2-32 chars of a-z 0-9 _ -"), e.id && ye.includes(e.id) && n.push(`id "${e.id}" is a built-in species`);
  const o = (s, r) => {
    if (s !== void 0) {
      if (!Array.isArray(s) || s.length === 0 || s.length > 24) {
        n.push(`${r} must be 1-24 rows`);
        return;
      }
      s.forEach((i, l) => {
        if (typeof i != "string" || i.length > 24) n.push(`${r}[${l}] must be a string of at most 24 chars`);
        else for (const t of i) t !== "." && t !== " " && !de.has(t) && n.push(`${r}[${l}] has unknown token "${t}"`);
      });
    }
  };
  return e.art || n.push("art is required"), o(e.art, "art"), o(e.artUp, "artUp"), o(e.artDroop, "artDroop"), n;
}
function me(e) {
  const n = V(e);
  if (n.length) throw new Error(`Invalid species: ${n.join("; ")}`);
  const o = { ...e, label: e.label || e.id };
  return P.set(e.id, o), v[e.id] = {
    label: o.label,
    visor: !1,
    floating: !!e.floating,
    beak: !1,
    defaultMouth: e.defaultMouth ?? "smile",
    eyeC0: e.eyeC0 ?? 8,
    eyeY: e.eyeY ?? 11,
    hoverBase: e.floating ? -1 : 0
  }, o;
}
function qe() {
  return Array.from(P.values());
}
function Ge(e) {
  P.delete(e) && delete v[e];
}
function pe(e) {
  return v[e] ? e : "mochi";
}
function ue(e, n, o, s, r) {
  const i = new B();
  (n === "up" && e.artUp || n === "droop" && e.artDroop || e.art).forEach((y, m) => {
    for (let a = 0; a < y.length && a < j; a++) {
      const c = y[a];
      c !== "." && c !== " " && i.set(a, m, c);
    }
  });
  const t = e.limbs ?? "arms+legs";
  return (t === "arms+legs" || t === "legs") && F(i, o, "B"), (t === "arms+legs" || t === "arms") && (f(i, "L", s, "B"), f(i, "R", r, "B")), e.autoOutline !== !1 && i.outline("O"), k(i), i;
}
function he(e, n, o, s, r, i) {
  const l = P.get(e);
  if (l) return ue(l, n, o, s, r);
  const t = new B();
  if (e === "mochi") {
    if (t.circle(18.5, 16.5, 1.7, "B"), n === "droop")
      t.symRect(3, 8, 8, 11, "B"), t.symRect(2, 10, 4, 15, "B");
    else {
      const a = n === "up" ? -1 : 0;
      t.symRect(5, 4 + a, 8, 10, "B"), t.symRect(6, 3 + a, 7, 4 + a, "B");
    }
    if (t.superellipse(11.5, 14.5, 7.2, 5.3, 2.5, "B"), F(t, o, "B"), f(t, "L", s, "B"), f(t, "R", r, "B"), t.outline("O"), k(t), n === "droop")
      for (let a = 11; a <= 14; a++) t.symBody(3, a, "A");
    else {
      const a = n === "up" ? -1 : 0;
      for (let c = 5 + a; c <= 8 + a; c++)
        t.symBody(6, c, "A"), t.symBody(7, c, "A");
    }
    return t.bodyOval(11.5, 18, 3.8, 2, "L"), t;
  }
  if (e === "neko") {
    if (t.rect(17, 15, 20, 18, "B"), t.rect(19, 10, 21, 16, "B"), t.rect(18, 9, 20, 11, "B"), n === "droop")
      t.symRect(4, 8, 8, 11, "B"), t.symRect(2, 9, 5, 10, "B");
    else {
      const a = n === "up" ? -1 : 0, c = [
        [4, 5, 6],
        [5, 5, 7],
        [6, 5, 8],
        [7, 5, 9],
        [8, 5, 10],
        [9, 5, 11]
      ];
      for (const [d, p, u] of c) t.symRect(p, d + a, u, d + a, "B");
    }
    if (t.superellipse(11.5, 14.5, 6.8, 5.3, 2.6, "B"), F(t, o, "B"), f(t, "L", s, "B"), f(t, "R", r, "B"), t.outline("O"), k(t), n === "droop")
      for (const a of [4, 5, 6]) t.symBody(a, 9, "A");
    else {
      const a = n === "up" ? -1 : 0;
      for (const [c, d] of [[6, 6], [6, 7], [7, 7], [6, 8], [7, 8]])
        t.symBody(c, d + a, "A");
    }
    for (const [a, c] of [[19, 10], [20, 10], [19, 11], [20, 11], [18, 10]])
      t.onBody(a, c, "A");
    t.bodyOval(11.5, 18.6, 3.5, 2, "L");
    for (let a = 7; a <= 16; a++) t.onFill(a, 16, "A");
    return t.set(11, 17, "Y"), t.set(12, 17, "Y"), t;
  }
  if (e === "chick") {
    t.superellipse(11.5, 14, 6.9, 5.2, 2.1, "B"), t.rect(17, 13, 19, 15, "B"), K(t, "L", s), K(t, "R", r), t.outline("O"), k(t);
    const a = new B();
    a.symSet(11, 6, "F"), a.symSet(11, 7, "F"), a.symSet(11, 8, "F"), a.symSet(9, 5, "F"), a.symSet(10, 5, "F"), a.symSet(8, 6, "F"), a.symSet(9, 6, "F"), a.symSet(10, 6, "F"), a.outline("O"), t.stampAt(a, 0, 0);
    const c = b((d) => {
      o === "left" ? (d.rect(6, 20, 9, 20, "A"), d.rect(14, 19, 17, 19, "A")) : o === "right" ? (d.rect(6, 19, 9, 19, "A"), d.rect(14, 20, 17, 20, "A")) : o === "tuck" ? (d.rect(7, 19, 9, 19, "A"), d.rect(14, 19, 16, 19, "A")) : (d.rect(6, 20, 9, 20, "A"), d.rect(14, 20, 17, 20, "A"));
    }, !0);
    return t.stampAt(c, 0, 0), t.bodyOval(11.5, 17.4, 3, 1.4, "L"), t;
  }
  if (e === "bloop") {
    t.superellipse(11.5, 13.6, 6.6, 4.8, 2.4, "B"), t.rect(6, 14, 17, 17, "B"), t.symRect(6, 18, 8, 18, "B"), t.rect(11, 18, 12, 18, "B"), f(t, "L", s, "B"), f(t, "R", r, "B"), t.outline("O"), k(t), t.bodyOval(11.5, 15.8, 3.6, 1.5, "L");
    const a = new B();
    return a.symSet(11, 4, "A"), a.rect(10, 5, 13, 6, "A"), a.symRect(11, 7, 12, 7, "A"), a.outline("O"), t.stampAt(a, 0, 0), t;
  }
  if (e === "tabby") {
    if (t.rect(17, 15, 20, 17, "B"), t.rect(19, 10, 20, 15, "B"), n === "droop")
      t.symRect(4, 8, 8, 11, "B"), t.symRect(2, 9, 5, 10, "B");
    else {
      const a = n === "up" ? -1 : 0, c = [[4, 5, 5], [5, 5, 6], [6, 5, 7], [7, 5, 8], [8, 5, 9], [9, 5, 10]];
      for (const [d, p, u] of c) t.symRect(p, d + a, u, d + a, "B");
    }
    if (t.superellipse(11.5, 14.5, 7, 5.3, 2.6, "B"), F(t, o, "B"), f(t, "L", s, "B"), f(t, "R", r, "B"), t.outline("O"), k(t), n !== "droop") {
      const a = n === "up" ? -1 : 0;
      for (const [c, d] of [[6, 7], [6, 8], [7, 8]]) t.symBody(c, d + a, "A");
    }
    for (const [a, c] of [[11, 9], [12, 9], [11, 10], [12, 10], [9, 10], [14, 10]]) t.onBody(a, c, "D");
    for (const [a, c] of [[19, 11], [20, 11], [19, 13], [20, 13], [17, 16], [18, 16]]) t.onBody(a, c, "D");
    return t.bodyOval(11.5, 18.4, 3.6, 2, "L"), t;
  }
  if (e === "kitty") {
    if (t.circle(19, 17, 1.9, "B"), n === "droop")
      t.symRect(4, 8, 8, 10, "B"), t.symRect(3, 9, 4, 11, "B");
    else {
      const a = n === "up" ? -1 : 0, c = [[5, 5, 6], [6, 5, 7], [7, 5, 8], [8, 4, 9], [9, 4, 10]];
      for (const [d, p, u] of c) t.symRect(p, d + a, u, d + a, "B");
    }
    if (t.superellipse(11.5, 14.8, 7.4, 5.4, 2.3, "B"), t.symSet(3, 15, "B"), t.symSet(3, 13, "B"), F(t, o, "B"), f(t, "L", s, "B"), f(t, "R", r, "B"), t.outline("O"), k(t), n !== "droop") {
      const a = n === "up" ? -1 : 0;
      for (const [c, d] of [[6, 7], [6, 8], [7, 8], [6, 9]]) t.symBody(c, d + a, "A");
    }
    for (const [a, c] of [[11, 9], [12, 9], [11, 10]]) t.onBody(a, c, "D");
    return t.bodyOval(11.5, 15.4, 2.4, 1, "L"), t.bodyOval(11.5, 18.6, 3.4, 1.8, "L"), t;
  }
  if (e === "pup") {
    const a = i % 2;
    t.rect(18, 15 - a, 20, 16 - a, "B"), t.superellipse(11.5, 14.4, 7, 5.4, 2.5, "B");
    const c = n === "up" ? -1 : n === "droop" ? 1 : 0;
    t.symRect(2, 8 + c, 5, 14 + c, "B"), t.symRect(3, 7 + c, 6, 8 + c, "B"), F(t, o, "B"), f(t, "L", s, "B"), f(t, "R", r, "B"), t.outline("O"), k(t);
    for (let d = 8 + c; d <= 14 + c; d++)
      for (const p of [2, 3, 4, 5]) t.symBody(p, d, "A");
    for (const d of [3, 4, 5, 6]) t.symBody(d, 7 + c, "A");
    for (const [d, p] of [[14, 9], [15, 9], [16, 9], [15, 10], [16, 10]]) t.onBody(d, p, "A");
    return t.bodyOval(11.5, 15.2, 2.8, 1.2, "L"), t.bodyOval(11.5, 18.4, 3.5, 1.9, "L"), t;
  }
  if (e === "lop") {
    if (t.circle(18.8, 17, 1.6, "B"), n === "droop")
      t.symRect(4, 7, 7, 9, "B"), t.symRect(2, 9, 4, 17, "B");
    else {
      const a = n === "up" ? -1 : 0;
      t.symRect(6, 1 + a, 8, 10, "B"), t.symRect(7, 0 + a, 7, 0 + a, "B");
    }
    if (t.superellipse(11.5, 14.6, 6.9, 5.2, 2.5, "B"), F(t, o, "B"), f(t, "L", s, "B"), f(t, "R", r, "B"), t.outline("O"), k(t), n === "droop")
      for (let a = 10; a <= 16; a++) t.symBody(3, a, "A");
    else {
      const a = n === "up" ? -1 : 0;
      for (let c = 2 + a; c <= 8 + a; c++) t.symBody(7, c, "A");
    }
    return t.bodyOval(11.5, 18.2, 3.4, 1.9, "L"), t;
  }
  if (e === "panda") {
    const a = n === "up" ? -1 : n === "droop" ? 1 : 0;
    t.symRect(4, 6 + a, 7, 9 + a, "B"), t.symRect(5, 5 + a, 6, 5 + a, "B"), t.superellipse(11.5, 14.5, 7.2, 5.4, 2.4, "B"), F(t, o, "B"), f(t, "L", s, "B"), f(t, "R", r, "B"), t.outline("O"), k(t);
    for (let d = 3; d <= 8 + a; d++) for (let p = 3; p <= 8; p++) t.symBody(p, d, "A");
    const c = new B();
    F(c, o, "B"), f(c, "L", s, "B"), f(c, "R", r, "B");
    for (let d = 0; d <= 22; d++) for (let p = 0; p <= 23; p++) c.get(p, d) && t.onBody(p, d, "A");
    for (let d = 10; d <= 14; d++)
      for (let p = 7; p <= 10; p++)
        (p === 7 || p === 10) && (d === 10 || d === 14) || t.symBody(p, d, "A");
    return t.bodyOval(11.5, 18, 3.4, 1.8, "L"), t;
  }
  t.superellipse(11.5, 13.5, 7, 6, 4.5, "B"), t.rect(11, 5, 12, 9, "g"), t.symRect(3, 12, 4, 15, "G"), F(t, o, "g"), f(t, "L", s, "B"), f(t, "R", r, "B"), t.outline("O"), k(t);
  for (let a = 14; a <= 15; a++)
    for (const c of [3, 4, 19, 20]) t.get(c, a) === "G" && t.set(c, a, "g");
  const y = b((a) => {
    a.drawArt([".LL.", "LLLL", ".LL."], 0, 0, { L: "L" });
  }, !0);
  t.stampAt(y, 10, 1);
  for (let a = 10; a <= 17; a++)
    for (let c = 7; c <= 16; c++)
      (c === 7 || c === 16) && (a === 10 || a === 17) || t.set(c, a, "S");
  const m = b((a) => {
    a.rect(0, 0, 1, 1, "A");
  }, !0);
  return t.stampAt(m, 11, 18), t;
}
function fe(e, n, o, s, r) {
  const i = v[n], l = i.visor, t = n === "panda", y = l ? "L" : t ? "W" : "E", m = l ? "S" : t ? "E" : "W", a = i.eyeC0, c = a + 1, d = i.eyeY, p = (w, h, g) => e.symSet(w, h, g), u = r && (o === "normal" || o === "wide") ? "closed" : o;
  if (l)
    e.set(7, 14, "A"), e.set(16, 14, "A"), e.set(7, 15, "A"), e.set(16, 15, "A");
  else
    for (let w = d + 2; w <= d + 3; w++)
      for (let h = a - 2; h <= a - 1; h++) e.symBody(h, w, "C");
  const A = (w) => {
    e.rect(a, d, c, d + 2, y), e.rect(23 - c, d, 23 - a, d + 2, y), e.set(a, d, m), e.set(23 - a, d, m), w === "wide" && (e.set(c, d + 2, m), e.set(23 - c, d + 2, m));
  };
  if (u === "heart")
    e.stampAt(D, a - 2, d - 1), e.stampAt(D, 23 - (a - 2) - 5 + 1, d - 1);
  else if (u === "wink")
    e.rect(a, d, c, d + 2, y), e.set(a, d, m), e.set(23 - (a - 1), d + 1, y), e.set(23 - a, d, y), e.set(23 - c, d + 1, y);
  else
    switch (u) {
      case "normal":
        A("normal");
        break;
      case "wide":
        A("wide");
        break;
      case "happy":
        p(a - 1, d + 1, y), p(a, d, y), p(c, d + 1, y);
        break;
      case "closed":
        p(a - 1, d + 1, y), p(a, d + 1, y), p(c, d + 1, y);
        break;
      case "sad":
        A("wide"), e.set(a, d + 3, "T"), e.set(23 - a, d + 3, "T");
        break;
      case "focus":
        e.rect(a, d + 1, c, d + 2, y), e.rect(23 - c, d + 1, 23 - a, d + 2, y);
        break;
    }
  if (i.beak)
    ge(e, s);
  else {
    const h = l ? "L" : "E";
    switch (s) {
      case "smile":
        p(10, 14, h), p(11, 15, h);
        break;
      case "cat":
        p(9, 14, h), p(10, 15, h), p(11, 14, h);
        break;
      case "open":
        if (l)
          for (let g = 14; g <= 16; g++)
            for (let E = 10; E <= 13; E++)
              e.set(E, g, E === 10 || E === 13 || g === 14 || g === 16 ? "L" : "S");
        else {
          for (let g = 14; g <= 16; g++)
            p(10, g, "E"), p(11, g, "E");
          e.set(11, 16, "C"), e.set(12, 16, "C");
        }
        break;
      case "o":
        p(11, 14, h), p(11, 15, h);
        break;
      case "sad":
        p(10, 15, h), p(11, 14, h);
        break;
      case "flat":
        p(11, 14, h);
        break;
      case "yum":
        if (l) {
          for (let g = 10; g <= 13; g++) e.set(g, 14, "L");
          e.set(11, 15, "L"), e.set(12, 15, "L");
        } else
          p(10, 14, "E"), p(11, 14, "E"), e.set(11, 15, "C"), e.set(12, 15, "C");
        break;
      case "beak":
        p(11, 14, "R");
        break;
    }
  }
}
function ge(e, n) {
  if (n === "open" || n === "yum" || n === "o") {
    const o = b((s) => {
      s.rect(0, 0, 3, 0, "A"), s.rect(1, 1, 2, 1, "E"), s.rect(1, 2, 2, 2, "A");
    }, !0);
    e.stampAt(o, 10, 13);
  } else if (n === "sad" || n === "flat") {
    const o = b((s) => {
      s.rect(0, 0, 1, 1, "A");
    }, !0);
    e.stampAt(o, 11, 14);
  } else {
    const o = b((s) => {
      s.rect(1, 0, 2, 0, "A"), s.rect(0, 1, 3, 1, "A");
    }, !0);
    e.stampAt(o, 10, 13);
  }
}
function be(e) {
  const n = b((o) => {
    o.rect(9, 5, 14, 8, "Y"), o.rect(7, 7, 16, 8, "Y"), o.rect(8, 6, 15, 6, "Y"), o.rect(4, 9, 19, 9, "Y");
  }, !0);
  e.stampAt(n, 0, 0);
  for (let o = 5; o <= 8; o++)
    for (const s of [11, 12])
      e.get(s, o) === "Y" && e.set(s, o, "y");
}
const we = ["AA.K.AA", "AAAKAAA", "AA.K.AA", ".A...A."], ke = { A: "A", K: "L" };
function Fe(e, n, o) {
  if (n === "none" || n === "glasses") return;
  const s = o === "mecha", r = o === "mochi";
  switch (n) {
    case "bow": {
      const i = b((y) => {
        y.drawArt(we, 0, 0, ke);
      }, !0), l = r ? 5 : s ? 7 : o === "bloop" ? 5 : 6, t = r ? 13 : 12;
      e.stampAt(i, t, l);
      break;
    }
    case "crown": {
      const i = b((t) => {
        t.drawArt(["Y..Y..Y", "YY.Y.YY", "YYYYYYY", "YYYRYYY"], 0, 0, { Y: "Y", R: "R" });
      }, !0), l = r ? 5 : o === "chick" ? 3 : s ? 5 : 3;
      e.stampAt(i, 8, l);
      break;
    }
    case "halo": {
      const i = r ? -3 : s || o === "chick" ? -1 : 0;
      e.rect(8, i, 15, i, "Y"), e.set(7, i + 1, "Y"), e.set(16, i + 1, "Y"), e.rect(8, i + 2, 15, i + 2, "Y"), e.set(7, i + 2, "Y"), e.set(16, i + 2, "Y");
      break;
    }
    case "flower": {
      const i = b((y) => {
        y.drawArt(["..W..", ".WWW.", "WWYWW", ".WWW.", "..W.."], 0, 0, { W: "W", Y: "Y" });
      }, !0), l = o === "chick" ? 16 : 2, t = r ? 5 : o === "chick" ? 8 : 7;
      e.stampAt(i, l, t);
      break;
    }
  }
}
function Ae(e, n) {
  const o = v[n], s = o.visor ? "W" : "N", r = o.eyeC0, i = o.eyeY;
  for (let l = i - 1; l <= i + 3; l++)
    e.set(r - 1, l, s), e.set(r + 2, l, s), e.set(23 - (r - 1), l, s), e.set(23 - (r + 2), l, s);
  for (let l = r - 1; l <= r + 2; l++)
    e.set(l, i - 1, s), e.set(l, i + 3, s), e.set(23 - l, i - 1, s), e.set(23 - l, i + 3, s);
  for (let l = r + 3; l <= 23 - (r + 3); l++) e.set(l, i + 1, s);
}
const O = b((e) => {
  e.rect(0, 0, 1, 1, "B");
}, !0);
function Be(e, n, o, s, r, i) {
  if (n === "none") return;
  const l = (y) => {
    e.stampAt(b(y, !0), o, s);
  }, t = (y, m, a) => {
    e.stampAt(O, y + o, a + s), e.stampAt(O, m + o, a + s);
  };
  switch (n) {
    case "laptop": {
      l((c) => {
        c.rect(7, 18, 16, 22, "G");
      });
      for (let c = 7; c <= 16; c++)
        e.get(c + o, 18 + s) === "G" && e.set(c + o, 18 + s, "A");
      for (let c = 19; c <= 21; c++)
        for (let d = 8; d <= 15; d++)
          e.get(d + o, c + s) !== "O" && e.set(d + o, c + s, "S");
      const y = r % 3;
      for (const c of [8 + y, 10 + y, 12])
        c >= 9 && c <= 15 && e.set(c + o, 19 + s, "F");
      e.set(8 + o, 19 + s, "Y");
      const m = r % 2;
      for (const c of [9 + m, 12 + m])
        c >= 8 && c <= 15 && e.set(c + o, 20 + s, "F");
      const a = r % 2;
      e.stampAt(O, 5 + o, 19 + a + s), e.stampAt(O, 16 + o, 20 - a + s);
      break;
    }
    case "hammer": {
      if (i.armR === "up") {
        l((m) => {
          m.rect(19, 6, 20, 13, "N"), m.rect(17, 3, 22, 5, "G");
        });
        for (let m = 18; m <= 21; m++)
          e.get(m + o, 5 + s) === "G" && e.set(m + o, 5 + s, "g");
        t(19, 19, 11);
      } else
        l((m) => {
          m.rect(18, 13, 20, 15, "N"), m.rect(20, 11, 22, 16, "G");
        }), t(18, 18, 14);
      break;
    }
    case "coffee": {
      l((c) => {
        c.rect(9, 16, 15, 21, "W"), c.rect(16, 17, 17, 20, "W");
      });
      for (let c = 10; c <= 14; c++)
        e.get(c + o, 16 + s) !== "O" && e.set(c + o, 16 + s, "N");
      const y = [[11, 18], [13, 18], [11, 19], [12, 19], [13, 19]];
      for (const [c, d] of y)
        e.get(c + o, d + s) === "W" && e.set(c + o, d + s, "A");
      t(6, 14, 18);
      const m = b((c) => {
        c.rect(0, 0, 1, 1, "W");
      }, !0), a = r % 3;
      e.stampAt(m, 10 + o, 10 - a + s), e.stampAt(m, 13 + o, 8 - (a + 2) % 3 + s);
      break;
    }
    case "onigiri": {
      const y = i.mouth === "yum" || i.mouth === "open", m = y ? 16 : 17;
      l((a) => {
        a.drawArt(["..WW..", ".WWWW.", "WWWWWW", "WSSSSW", "WSSSSW"], 9, m, { W: "W", S: "S" });
      }), t(7, 14, 19), y && (e.set(7 + o, 14 + s, "W"), e.set(16 + o, 15 + r % 2 + s, "Y"), e.set(6 + o, 16 + s, "W"));
      break;
    }
    case "book": {
      const y = b((a) => {
        a.rect(6, 0, 17, 4, "A"), a.rect(7, 1, 11, 3, "W"), a.rect(12, 1, 16, 3, "W");
      }, !0);
      e.stampAt(y, o, 17 + s);
      const m = [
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
      for (const [a, c] of m)
        e.get(a + o, c + s) === "W" && e.set(a + o, c + s, "G");
      break;
    }
    case "gamepad": {
      l((m) => {
        m.rect(8, 17, 15, 20, "S"), m.rect(7, 18, 16, 19, "S");
      }), e.set(9 + o, 18 + s, "W"), e.set(9 + o, 19 + s, "W"), e.set(8 + o, 19 + s, "W"), e.set(10 + o, 19 + s, "W");
      const y = r % 2 === 0;
      e.set(13 + o, 18 + s, y ? "R" : "Y"), e.set(14 + o, 19 + s, y ? "Y" : "R"), t(7, 14, 18);
      break;
    }
    case "ball": {
      const y = [0, 3, 5, 3][r % 4];
      e.drawArt([".OOO.", "ORRWO", "ORWRO", "OWRRO", ".OOO."], 19, 10 - y + s, { O: "O", R: "R", W: "W" });
      break;
    }
    case "flower": {
      l((m) => {
        m.rect(11, 15, 12, 20, "F"), m.drawArt(["AAAAAA", ".AAAA.", "..AA.."], 9, 18, { A: "A" });
      });
      const y = [
        [9, 13, "W"],
        [14, 13, "R"],
        [11, 11, "Y"]
      ];
      for (const [m, a, c] of y) {
        const d = b((p) => {
          p.drawArt([".P.", "PCP", ".P."], 0, 0, { P: c, C: "Y" });
        }, !0);
        e.stampAt(d, m - 1 + o, a - 1 + s);
      }
      t(7, 14, 19);
      break;
    }
  }
}
function ve(e, n, o, s, r, i, l) {
  if (n === "none") return;
  const t = r % 2;
  switch (n) {
    case "hearts":
      e.stampAt(D, 0 + o, 3 - t), e.stampAt(D, 19 + o, 2 + t);
      break;
    case "tear": {
      const y = r % 4, m = (r + 2) % 4, a = i - 1, c = 23 - a;
      for (const [d, p] of [[a, y], [c, m]]) {
        const u = l + 4 + p * 2 + s;
        e.set(d, u, "T"), e.set(d, u + 1, "T"), e.set(d, u, "W");
      }
      break;
    }
    case "zzz":
      e.drawArt(["PPPPP", "...P.", "..P..", ".P...", "PPPPP"], 15, 4 - t, { P: "P" }), e.drawArt(["PPP", ".P.", "PPP"], 20, 0 + (1 - t), { P: "P" });
      break;
    case "note": {
      const y = [".NNN", ".N.N", ".N..", ".N..", "NNN.", ".NN."];
      e.drawArt(y, 0, 3 - t, { N: "P" }), e.drawArt(y, 20, 2 - (1 - t), { N: "R" });
      break;
    }
    case "spark": {
      const y = r % 2, m = y === 0 ? [[21, 9], [22, 13], [19, 7]] : [[22, 10], [20, 6]];
      for (const [a, c] of m)
        e.set(a, c, "Y"), e.set(a - 1, c, "Y"), e.set(a, c - 1, "Y");
      e.set(1, 10 - y, "Y"), e.set(2, 8, "y");
      break;
    }
    case "sparkle": {
      const y = ["..Y..", "..Y..", "YYYYY", "..Y..", "..Y.."];
      e.drawArt(y, 0, 4 + t, { Y: "Y" }), e.drawArt(y, 19, 2 - t, { Y: "Y" }), e.set(18, 0 + t, "W");
      break;
    }
    case "code":
      e.drawArt([".FF", ".F.", "FF.", ".F.", ".FF"], 1, 4 - r % 3, { F: "F" }), e.drawArt(["FF.", ".F.", ".FF", ".F.", "FF."], 20, 4 - (r + 1) % 3, { F: "F" }), e.set(4, 1 + t, "F"), e.set(19, 1 + (1 - t), "F");
      break;
    case "steam": {
      const y = b((a) => {
        a.drawArt([".WW.", "WWWW", "WWWW"], 0, 0, { W: "W" });
      }, !0), m = r % 2;
      e.stampAt(y, -m, 8), e.stampAt(y, 20 + m, 8);
      break;
    }
    case "question": {
      e.drawArt([".PPP.", "P...P", "...P.", "..P..", ".....", "..P.."], 18, 1 - t, { P: "P" }), e.set(16, 8, "G"), e.set(17, 7 - t, "G");
      break;
    }
  }
}
function Ee(e, n, o, s, r, i, l = {}) {
  e = pe(e);
  const t = v[e], y = s.earMood ?? "normal", m = s.leg ?? "stand", a = s.armL ?? "down", c = s.armR ?? "down", d = he(e, y, m, a, c, i);
  if (P.get(e)?.face !== !1 && fe(d, e, s.eye ?? "normal", s.mouth ?? t.defaultMouth, l.blink ?? !1), s.prop === "hammer" && be(d), Fe(d, n, e), n === "glasses") {
    const h = new B();
    Ae(h, e), d.stampAt(h, 0, 0);
  }
  !l.skipPixelEdits && o && d.applyOverrides(o);
  const p = t.hoverBase + (e === "bloop" && i % 2 === 0 ? -1 : 0), u = Math.round(s.dx ?? 0), A = Math.round(s.dy ?? 0) + p, w = d.shifted(u, A);
  return Be(w, s.prop ?? "none", u, A, i, s), ve(w, s.emote ?? "none", u, A, i, t.eyeC0, t.eyeY), !l.skipFrameOverrides && s.overrides && w.applyOverrides(s.overrides), w;
}
function X(e, n, o, s, r, i, l) {
  return Ee(e, n, o, s, r, i, l).toMatrix(
    M,
    le
  );
}
function Re(e, n, o = M) {
  const s = Z(n), r = /* @__PURE__ */ new Map();
  for (let i = 0; i < e.length; i++) {
    const l = o + i, t = e[i];
    let y = 0;
    for (; y < t.length; ) {
      const m = N(t[y], s);
      if (!m) {
        y++;
        continue;
      }
      let a = y + 1;
      for (; a < t.length && N(t[a], s) === m; ) a++;
      const c = a - y, d = r.get(m) ?? [];
      d.push(`M${y} ${l}h${c}v1h${-c}z`), r.set(m, d), y = a;
    }
  }
  return Array.from(r.entries()).map(([i, l]) => ({ color: i, d: l.join("") }));
}
const _e = "2.1.0", T = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Map();
function Se() {
  return [...$.filter((n) => !T.has(n.id)), ...T.values()];
}
function Ue() {
  return [...H.filter((e) => !z.has(e.id)), ...z.values()];
}
function Le(e) {
  return T.get(e) ?? $.find((n) => n.id === e);
}
function Me(e) {
  return z.get(e) ?? H.find((n) => n.id === e);
}
function Ce(e) {
  const n = $[0];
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
function Pe(e) {
  const n = Ce(e);
  return T.set(n.id, n), n;
}
function Oe(e) {
  return {
    name: e.name ?? e.id,
    icon: e.icon ?? "star",
    category: e.category ?? "custom",
    description: e.description ?? "",
    fps: Math.max(1, Math.min(16, e.fps ?? 6)),
    loop: e.loop ?? !0,
    moveSpeed: Math.max(0, Math.min(36, e.moveSpeed ?? 0)),
    id: e.id,
    frames: e.frames.map((n, o) => Q({ ...n, id: n.id ?? `${e.id}-${o + 1}` }))
  };
}
function xe(e) {
  const n = Oe(e);
  return z.set(n.id, n), n;
}
function Ke(e) {
  const n = [];
  let o = 0;
  for (const i of e.species ?? []) {
    const l = V(i);
    l.length ? n.push(`species ${i?.id}: ${l.join(", ")}`) : (me(i), o++);
  }
  let s = 0;
  for (const i of e.pets ?? []) {
    if (!i || typeof i.id != "string") {
      n.push("pet without id");
      continue;
    }
    i.species && !v[i.species] && n.push(`pet ${i.id}: unknown species "${i.species}" (falls back to mochi)`), Pe(i), s++;
  }
  let r = 0;
  for (const i of e.customActions ?? []) {
    if (!i || typeof i.id != "string" || !Array.isArray(i.frames) || !i.frames.length) {
      n.push(`action ${i?.id ?? "?"}: needs id and frames`);
      continue;
    }
    xe(i), r++;
  }
  return { species: o, pets: s, actions: r, errors: n };
}
function I(e) {
  if (typeof e != "string") return e;
  const n = Le(e);
  if (!n) throw new Error(`Unknown pet "${e}". Known: ${Se().map((o) => o.id).join(", ")}`);
  return n;
}
function C(e) {
  return typeof e != "string" ? e : Me(e) ?? H[0];
}
function We(e, n = "idle", o = 0, s = {}) {
  const r = I(e), i = C(n), l = i.frames.length ? i.frames : [Q()], t = (o % l.length + l.length) % l.length, y = X(r.species, r.accessory, r.pixelEdits, l[t], t, o, { blink: s.blink }), m = Re(y, r.palette, M), a = s.size ?? 120, c = a * Y / 24, d = s.facing === -1 ? ' transform="translate(24,0) scale(-1,1)"' : "", p = s.shadow === !1 ? "" : '<rect x="5" y="22" width="14" height="1" fill="rgba(42,36,51,0.17)"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${a}" height="${c}" viewBox="0 ${M} 24 ${Y}" shape-rendering="crispEdges" style="overflow:visible">${p}<g${d}>${m.map((u) => `<path d="${u.d}" fill="${u.color}"/>`).join("")}</g></svg>`;
}
function Ye(e, n, o = "idle", s = 0, r = {}) {
  const i = I(n), l = C(o), t = l.frames.length ? l.frames : [Q()], y = (s % t.length + t.length) % t.length, m = X(i.species, i.accessory, i.pixelEdits, t[y], y, s), a = Z(i.palette), c = r.scale ?? 4, d = r.x ?? 0, p = r.y ?? 0;
  m.forEach(
    (u, A) => u.forEach((w, h) => {
      const g = N(w, a);
      if (!g) return;
      const E = r.facing === -1 ? 23 - h : h;
      e.fillStyle = g, e.fillRect(d + E * c, p + A * c, c, c);
    })
  );
}
function Ze(e, n = "idle", o = 8) {
  const s = C(n), r = Math.max(1, s.frames.length), i = document.createElement("canvas");
  i.width = 24 * o * r, i.height = Y * o;
  const l = i.getContext("2d");
  for (let t = 0; t < r; t++) Ye(l, e, s, t, { x: t * 24 * o, scale: o });
  return i.toDataURL("image/png");
}
function Ve(e, n) {
  const o = typeof e == "string" ? document.querySelector(e) : e;
  if (!o) throw new Error(`PixelPet.mount: element not found (${String(e)})`);
  let s = I(n.pet), r = C(n.action ?? "idle"), i = n.facing ?? 1, l = 0, t = null;
  const y = () => {
    const c = l / (r.fps || 6) % 3.9 > 3.72;
    o.innerHTML = We(s, r, l, { size: n.size, facing: i, shadow: n.shadow, blink: c });
  }, m = () => {
    a(), t = window.setInterval(() => {
      l++, y();
    }, Math.max(40, Math.round(1e3 / (r.fps || 6))));
  }, a = () => {
    t !== null && window.clearInterval(t), t = null;
  };
  return y(), m(), {
    element: o,
    setAction(c) {
      r = C(c), l = 0, y(), t !== null && m();
    },
    setPet(c) {
      s = I(c), y();
    },
    setFacing(c) {
      i = c, y();
    },
    play: m,
    pause: a,
    destroy() {
      a(), o.innerHTML = "";
    }
  };
}
export {
  $e as ACCESSORY_LIST,
  De as ACTION_TEMPLATES,
  H as BUILTIN_ACTIONS,
  ye as BUILTIN_SPECIES,
  $ as DEFAULT_PETS,
  ce as FIXED_TOKENS,
  te as NEED_EFFECTS,
  He as PALETTE_THEMES,
  Te as PERSONALITIES,
  v as SPECIES_META,
  _e as VERSION,
  Z as buildTokenMap,
  ze as chooseAutonomousAction,
  Oe as createAction,
  Ce as createPet,
  Ne as defaultNeeds,
  xe as defineAction,
  Pe as definePet,
  me as defineSpecies,
  Me as getAction,
  qe as getCustomSpecies,
  Le as getPet,
  Ue as listActions,
  Se as listPets,
  Ke as loadPack,
  Q as makeFrame,
  Re as matrixToPaths,
  Qe as moodLabel,
  Ve as mount,
  Ie as quoteFor,
  Ge as removeSpecies,
  X as renderPetMatrix,
  We as renderSVG,
  Ye as renderToCanvas,
  N as resolveColor,
  Ze as spriteSheetDataURL,
  je as tickNeeds,
  V as validateSpecies
};
