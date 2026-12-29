import { BookOpen } from 'lucide-react';

const GUIDE: { title: string; file: string; code: string }[] = [
  {
    title: '① New action',
    file: 'src/pets/actions.ts → BUILTIN_ACTIONS',
    code: `{
  id: 'juggle',
  name: 'Juggle',
  icon: 'star',
  category: 'builtin',
  description: 'Juggles a beach ball!',
  fps: 6,            // frames per second
  loop: true,
  moveSpeed: 0,      // >0 = walks around the habitat
  frames: [
    { id: 'j1', dy: 0,  armL: 'up', prop: 'ball', eye: 'happy' },
    { id: 'j2', dy: -2, armR: 'up', prop: 'ball', emote: 'sparkle' },
  ],
},`,
  },
  {
    title: '② New pet',
    file: 'src/pets/pets.ts → DEFAULT_PETS',
    code: `{
  id: 'nori',
  species: 'neko',          // mochi neko chick bloop mecha tabby kitty pup lop panda
  name: 'Nori',
  title: 'The Explorer',
  bio: 'Collects shiny things.',
  traits: ['Curious', 'Playful'],
  stats: { energy: 80, focus: 40, chaos: 60, charm: 85 },
  palette: { body: '#9FD0BD', belly: '#F4FFF9',
             accent: '#2A8FD0', cheek: '#FF9FC8' },
  accessory: 'flower',
  personalityId: 'chaotic',
  quotes: ['ooh shiny!'], petQuotes: ['hehe'], feedQuotes: ['fish!'],
  actionQuotes: { play: ['catch!'], sleep: ['zzz...'] },
  onPetAction: 'happy', onFeedAction: 'eat',
},`,
  },
  {
    title: '③ Tune the needs',
    file: 'src/pets/needs.ts → NEED_EFFECTS',
    code: `// change per second while an action plays
juggle: { fullness: -0.3, energy: -0.5, joy: 1.2 },

// instant bonuses
BOOP_BONUS  = { joy: 9 }
TREAT_BONUS = { fullness: 28, joy: 4 }`,
  },
];

const PARTS: { label: string; values: string }[] = [
  { label: 'Eyes', values: 'normal · wide · happy · closed · sad · heart · wink · focus' },
  { label: 'Mouth', values: 'smile · cat · open · o · sad · flat · yum · beak' },
  { label: 'Arms / Legs', values: 'down · up · out · wave · hold  /  stand · left · right · tuck · sit' },
  { label: 'Props & Emotes', values: 'laptop · hammer · coffee · onigiri · book · gamepad · flower · ball  /  hearts · tear · zzz · note · spark · sparkle · code · steam · question' },
];


/** The original data-driven walkthrough, available from the gallery and guide. */
export function MakeItYours() {
  return (
      <section className="space-y-4">
        <div className="text-center">
          <h2 className="font-pixel text-3xl font-bold flex items-center justify-center gap-2"><BookOpen size={26} /> Make it yours</h2>
          <p className="text-sm text-ink-soft mt-1 max-w-2xl mx-auto">
            No code needed: click a pet for its profile, recolor & hand-paint via <b>Customize</b> (from the profile), build moves in <b>Action Lab</b>, share packs via <b>Code / Export</b>.
            Prefer code? Everything is plain data — add an entry and the buttons, gallery and autopilot pick it up automatically. Want an AI agent to invent new characters (even new body shapes)? Give it docs/AGENT_GUIDE.md from the repo and import the JSON pack it returns via Code / Export.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {GUIDE.map((g) => (
            <div key={g.title} className="min-w-0 rounded-2xl border-2 border-ink bg-[#2B2233] text-[#F4E9FF] shadow-[5px_5px_0_#2A2433] overflow-hidden">
              <div className="border-b-2 border-ink bg-butter px-3 py-1.5 text-sm font-bold text-ink">{g.title}</div>
              <div className="px-3 pt-2 text-[11px] text-[#BFAFD6] font-mono">// {g.file}</div>
              <pre className="overflow-x-auto p-3 font-mono text-[12px] leading-relaxed">{g.code}</pre>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PARTS.map((part) => (
            <div key={part.label} className="rounded-xl border-2 border-ink bg-card p-3">
              <div className="text-sm font-bold">{part.label}</div>
              <div className="mt-1 text-[11px] leading-relaxed text-ink-soft">{part.values}</div>
            </div>
          ))}
        </div>
      </section>
  );
}
