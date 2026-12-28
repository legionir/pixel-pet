import { useState } from 'react';
import { Play, Pause, BookOpen, Home } from 'lucide-react';
import type { ActionDef, PetSpec } from '../pets/types';
import { getRosterIdleAction } from '../pets/pets';
import { BUILTIN_ACTIONS } from '../pets/actions';
import { PetSprite } from './PetSprite';
import { PetDialog } from './PetDialog';
import { ActionIconGlyph, StatMeter } from './uiBits';
import { playActionSfx, playSfx } from '../utils/sound';

interface GalleryProps {
  pets: PetSpec[];
  allActions: ActionDef[];
  onCustomize: (petId: string) => void;
  onMakeAction?: (petId: string) => void;
  habitatIds: Set<string>;
  onToggleHabitat: (petId: string) => void;
}

const BUILTIN_ACTION_ID_SET = new Set(BUILTIN_ACTIONS.map((a) => a.id));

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

export function Gallery({ pets, allActions, onCustomize, onMakeAction, habitatIds, onToggleHabitat }: GalleryProps) {
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [playing, setPlaying] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const actionById = (id: string) => allActions.find((a) => a.id === id) ?? allActions[0];

  const setAll = (actionId: string) => {
    playActionSfx(actionId);
    setOverrides(Object.fromEntries(pets.map((p) => [p.id, actionId])));
  };

  return (
    <div className="space-y-6">
      {/* Everyone bar */}
      <div className="pixel-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-pixel text-2xl font-bold leading-none">All Pets</h2>
            <p className="text-xs text-ink-soft mt-1">
              {pets.length} pets · {habitatIds.size} in the room. Click any pet to open its full profile — details,
              every action and its images (frames, sprite sheet, portrait). The house button invites them into the room.
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => { playSfx('click'); setPlaying((p) => !p); }} className="pixel-btn px-3 py-1.5 text-xs font-bold bg-white">
              {playing ? <Pause size={14} /> : <Play size={14} />} {playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" onClick={() => { playSfx('click'); setOverrides({}); }} className="pixel-btn px-3 py-1.5 text-xs font-bold bg-minty">
              Personality default
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-bold">Everyone:</span>
          {allActions.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAll(a.id)}
              className={`inline-flex items-center gap-1 rounded-lg border-2 border-ink px-2 py-1 text-xs font-bold shadow-[2px_2px_0_#2A2433] hover:-translate-y-0.5 transition ${a.category === 'custom' ? 'bg-[#FFF0D4]' : 'bg-paper'}`}
            >
              <ActionIconGlyph icon={a.icon} size={13} /> {a.name}
            </button>
          ))}
        </div>
      </div>

      {/* Pet cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {pets.map((p, petIndex) => {
          const actionId = overrides[p.id] ?? getRosterIdleAction(p);
          const act = actionById(actionId);
          const inHabitat = habitatIds.has(p.id);
          const referencedActions = new Set([p.onPetAction, p.onFeedAction, ...Object.keys(p.actionQuotes ?? {})]);
          const petActions = allActions.filter((a) => BUILTIN_ACTION_ID_SET.has(a.id) || referencedActions.has(a.id));
          const zipMatch = p.id.match(/^z(\d)-/);
          const zipLabel = zipMatch ? `ZIP ${zipMatch[1]}` : null;
          return (
            <div key={p.id} className="pixel-card overflow-hidden">
              <div
                onClick={() => setSelectedIndex(petIndex)}
                title={`View ${p.name} — spotlight, actions & frames`}
                className="relative flex cursor-pointer items-center justify-center border-b-2 border-ink hover:brightness-[1.03] transition"
                style={{ backgroundImage: `linear-gradient(180deg, ${p.palette.body} 0%, #FFFDF8 100%)`, minHeight: 190 }}
              >
                <PetSprite pet={p} action={act} size={150} playing={playing} />
                <span className="absolute left-2 top-2 rounded-md border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold">
                  {act.name}
                </span>
                {zipLabel && (
                  <span
                    title={`${p.species} — from uploaded zip pack ${zipLabel.slice(-1)}`}
                    className="absolute right-2 top-2 rounded-md border-2 border-ink bg-ink px-2 py-0.5 font-silk text-[9px] font-bold tracking-wider text-white"
                  >
                    {zipLabel}
                  </span>
                )}
              </div>
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-pixel text-2xl font-bold leading-none">{p.name}</h3>
                    <p className="text-xs font-bold text-pinky mt-1">{p.title}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      title={inHabitat ? 'Lives in the Habitat — click to move out' : 'Add to the Habitat'}
                      aria-label={inHabitat ? `Remove ${p.name} from the habitat` : `Add ${p.name} to the habitat`}
                      onClick={() => { playSfx('click'); onToggleHabitat(p.id); }}
                      className={`pixel-btn px-2 py-1 text-xs font-bold ${inHabitat ? 'bg-minty' : 'bg-white text-ink-soft'}`}
                    >
                      <Home size={14} />
                    </button>
                    <button type="button" onClick={() => onCustomize(p.id)} className="pixel-btn px-2.5 py-1 text-xs font-bold bg-butter">
                      Customize
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.traits.map((t) => (
                    <span key={t} className="rounded-full border border-ink/40 bg-white px-2 py-0.5 text-[11px] font-semibold">{t}</span>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <StatMeter compact label="Energy" value={p.stats.energy} color="#FF8A5B" />
                  <StatMeter compact label="Focus" value={p.stats.focus} color="#5B8DEF" />
                  <StatMeter compact label="Chaos" value={p.stats.chaos} color="#B794F6" />
                  <StatMeter compact label="Charm" value={p.stats.charm} color="#FF6B93" />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {petActions.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        playActionSfx(a.id);
                        setOverrides((o) => ({ ...o, [p.id]: a.id }));
                      }}
                      className={`rounded-md border-2 border-ink px-1.5 py-0.5 text-[11px] font-bold transition ${a.id === actionId ? 'bg-ink text-white' : 'bg-paper hover:bg-white'}`}
                    >
                      {a.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedIndex !== null && pets[selectedIndex] && (
        <PetDialog
          pets={pets}
          index={selectedIndex}
          allActions={allActions}
          onClose={() => setSelectedIndex(null)}
          onNavigate={(n) => setSelectedIndex(((n % pets.length) + pets.length) % pets.length)}
          onCustomize={(id) => { setSelectedIndex(null); onCustomize(id); }}
          onMakeAction={onMakeAction ? (id) => { setSelectedIndex(null); onMakeAction(id); } : undefined}
          inHabitat={habitatIds.has(pets[selectedIndex].id)}
          onToggleHabitat={onToggleHabitat}
        />
      )}

      {/* Make it yours */}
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
    </div>
  );
}
