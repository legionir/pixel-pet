import { useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX, Code2, Palette, Wand2, Home, Sparkles, LayoutGrid, BookOpen, Brush } from 'lucide-react';
import type { ActionDef, CustomSpeciesDef, PetSpec, SceneId } from './pets/types';
import { defineSpecies, getCustomSpecies, removeSpecies, validateSpecies } from './pets/sprites';
import { BUILTIN_ACTIONS, makeFrame } from './pets/actions';
import { DEFAULT_PETS, getRosterIdleAction } from './pets/pets';
import { PetSprite } from './components/PetSprite';
import { Habitat, type HabitatCommand } from './components/Habitat';
import { CustomizeStudio } from './components/CustomizeStudio';
import { ActionLab } from './components/ActionLab';
import { Gallery } from './components/Gallery';
import { CodeModal } from './components/CodeModal';
import { Guide } from './components/Guide';
import { CharacterStudio } from './components/CharacterStudio';
import zipPackRaw from '../examples/from-zips-pack.json';
import { PixelHeart } from './components/uiBits';
import { playSfx, setSoundMuted } from './utils/sound';

const STORAGE_KEY = 'bitbuddy-pet-lab-v1';
const HABITAT_KEY = 'bitbuddy-habitat-ids-v1';

/** The six uploaded zip packs merged into one (60 pets / 60 species / 48 actions, ids prefixed z1-…z6-).
 *  Auto-loaded at startup so the characters are part of the project roster & gallery. */
const ZIP_PACK = zipPackRaw as unknown as { species: CustomSpeciesDef[]; pets: Partial<PetSpec>[]; customActions: Partial<ActionDef>[] };
const ZIP_PET_IDS = new Set(ZIP_PACK.pets.map((p) => p.id as string));
function zipBasePets(): PetSpec[] {
  return ZIP_PACK.pets.map((p) => sanitizeExtraPet(p)).filter((p): p is PetSpec => p !== null).map((p) => ({ ...p }));
}
function zipBaseActions(): ActionDef[] {
  return ZIP_PACK.customActions.map((a) => sanitizeCustomAction(a)).filter((a): a is ActionDef => a !== null);
}
/** Which pets live in the Habitat (persisted). Default: built-ins + previously imported pets (zip pets start in the Gallery). */
function loadHabitatIds(pets: PetSpec[]): string[] {
  const valid = new Set(pets.map((p) => p.id));
  try {
    const raw = localStorage.getItem(HABITAT_KEY);
    if (raw) {
      const arr = JSON.parse(raw) as unknown;
      if (Array.isArray(arr)) {
        const ids = arr.filter((x): x is string => typeof x === 'string' && valid.has(x));
        if (ids.length) return ids;
      }
    }
  } catch { /* ignore corrupted storage */ }
  return pets.filter((p) => !ZIP_PET_IDS.has(p.id)).map((p) => p.id);
}

type ViewId = 'habitat' | 'gallery' | 'customize' | 'actions' | 'guide' | 'studio';

function sanitizeCustomAction(raw: unknown): ActionDef | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || !Array.isArray(r.frames) || r.frames.length === 0) return null;
  const validIcons = BUILTIN_ACTIONS.map((b) => b.icon);
  const icon = (validIcons.includes(r.icon as ActionDef['icon']) || r.icon === 'star' ? r.icon : 'star') as ActionDef['icon'];
  return {
    id: r.id.slice(0, 60),
    name: typeof r.name === 'string' && r.name.trim() ? r.name.slice(0, 26) : 'Custom Move',
    icon,
    category: 'custom',
    description: typeof r.description === 'string' ? r.description.slice(0, 120) : 'Custom action',
    fps: typeof r.fps === 'number' ? Math.max(1, Math.min(16, r.fps)) : 6,
    loop: true,
    moveSpeed: typeof r.moveSpeed === 'number' ? Math.max(0, Math.min(36, r.moveSpeed)) : 0,
    frames: (r.frames as unknown[]).slice(0, 12).map((f) => {
      const obj = (f && typeof f === 'object' ? f : {}) as Record<string, unknown>;
      return makeFrame({
        ...(obj as object),
        id: typeof obj.id === 'string' ? obj.id : undefined,
        overrides: (obj.overrides && typeof obj.overrides === 'object' ? obj.overrides : undefined) as ActionDef['frames'][number]['overrides'],
      });
    }),
  };
}

/** Fill a pet that is not built in (imported / agent-made) with safe defaults. */
function sanitizeExtraPet(raw: Partial<PetSpec>): PetSpec | null {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !raw.id.trim()) return null;
  const base = DEFAULT_PETS[0];
  const arr = (v: unknown, fb: string[]) => (Array.isArray(v) && v.every((x) => typeof x === 'string') && v.length ? (v as string[]) : fb);
  return {
    ...base,
    ...raw,
    id: raw.id.slice(0, 40),
    species: typeof raw.species === 'string' ? raw.species : 'mochi',
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.slice(0, 24) : raw.id,
    title: typeof raw.title === 'string' ? raw.title : 'The New Friend',
    bio: typeof raw.bio === 'string' ? raw.bio : '',
    traits: arr(raw.traits, ['Curious']),
    quotes: arr(raw.quotes, ['hi!']),
    petQuotes: arr(raw.petQuotes, ['hehe!']),
    feedQuotes: arr(raw.feedQuotes, ['yum!']),
    palette: { ...base.palette, ...(raw.palette ?? {}) },
    stats: { ...base.stats, ...(raw.stats ?? {}) },
    accessory: raw.accessory ?? 'none',
    personalityId: raw.personalityId ?? 'sweetheart',
    onPetAction: raw.onPetAction ?? 'happy',
    onFeedAction: raw.onFeedAction ?? 'eat',
    pixelEdits: raw.pixelEdits && typeof raw.pixelEdits === 'object' ? raw.pixelEdits : undefined,
    actionQuotes: raw.actionQuotes && typeof raw.actionQuotes === 'object' ? raw.actionQuotes : undefined,
  };
}

function mergePets(saved: unknown, current: PetSpec[] = DEFAULT_PETS): PetSpec[] {
  if (!Array.isArray(saved)) return current.map((p) => ({ ...p }));
  const merged = current.map((def) => {
    const found = saved.find((s) => s && typeof s === 'object' && (s as PetSpec).id === def.id) as Partial<PetSpec> | undefined;
    if (!found) return { ...def };
    return {
      ...def,
      ...found,
      palette: { ...def.palette, ...(found.palette ?? {}) },
      stats: { ...def.stats, ...(found.stats ?? {}) },
      pixelEdits: found.pixelEdits && typeof found.pixelEdits === 'object' ? found.pixelEdits : def.pixelEdits,
    };
  });
  // Append pets that aren't in the current list (imported or agent-made)
  for (const raw of saved as Partial<PetSpec>[]) {
    if (!raw || merged.some((m) => m.id === raw.id)) continue;
    const extra = sanitizeExtraPet(raw);
    if (extra) merged.push(extra);
  }
  return merged;
}

function registerSpeciesList(list: unknown): { added: number; errors: string[] } {
  let added = 0;
  const errors: string[] = [];
  if (!Array.isArray(list)) return { added, errors };
  for (const sp of list as CustomSpeciesDef[]) {
    const errs = validateSpecies(sp);
    if (errs.length) {
      errors.push(`${sp?.id ?? 'species'}: ${errs[0]}`);
      continue;
    }
    defineSpecies(sp);
    added++;
  }
  return { added, errors };
}

function loadInitial() {
  // Zip-pack species are always registered so their pets render with the right body shape.
  registerSpeciesList(ZIP_PACK.species);
  const basePets: PetSpec[] = [...DEFAULT_PETS.map((p) => ({ ...p })), ...zipBasePets()];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      registerSpeciesList(data.species);
      const savedActions = (Array.isArray(data.customActions) ? data.customActions : [])
        .map(sanitizeCustomAction)
        .filter(Boolean) as ActionDef[];
      const savedActionIds = new Set(savedActions.map((a) => a.id));
      return {
        pets: mergePets(data.pets, basePets),
        customActions: [...zipBaseActions().filter((a) => !savedActionIds.has(a.id)), ...savedActions],
        scene: (['lab', 'night', 'meadow', 'arcade'].includes(data.scene) ? data.scene : 'lab') as SceneId,
        bond: data.bond && typeof data.bond === 'object' ? data.bond : {},
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return { pets: basePets, customActions: zipBaseActions(), scene: 'lab' as SceneId, bond: {} as Record<string, number> };
}

const DEFAULT_BOND: Record<string, number> = { mochi: 8, byte: 3, pip: 11, bloop: 5, dot: 2, tora: 4, biscuit: 9, clover: 3, bamboo: 6, momo: 7, peep: 5 };

export default function App() {
  const initial = useMemo(() => loadInitial(), []);
  const [pets, setPets] = useState<PetSpec[]>(initial.pets);
  const [customActions, setCustomActions] = useState<ActionDef[]>(initial.customActions);
  const [scene, setScene] = useState<SceneId>(initial.scene);
  const [bond, setBond] = useState<Record<string, number>>({ ...DEFAULT_BOND, ...initial.bond });
  const [habitatIds, setHabitatIds] = useState<string[]>(() => loadHabitatIds(initial.pets));

  const [view, setView] = useState<ViewId>('habitat');
  const [selectedPetId, setSelectedPetId] = useState<string>('mochi');
  const [muted, setMuted] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [habitatCommand, setHabitatCommand] = useState<HabitatCommand | null>(null);

  useEffect(() => {
    setSoundMuted(muted);
  }, [muted]);

  // Persist changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ species: getCustomSpecies(), pets, customActions, scene, bond }));
    } catch {
      // ignore storage quota
    }
  }, [pets, customActions, scene, bond]);

  useEffect(() => {
    try {
      localStorage.setItem(HABITAT_KEY, JSON.stringify(habitatIds));
    } catch { /* ignore storage quota */ }
  }, [habitatIds]);

  const habitatIdSet = useMemo(() => new Set(habitatIds), [habitatIds]);
  const habitatPets = useMemo(() => {
    const filtered = pets.filter((p) => habitatIdSet.has(p.id));
    return filtered.length ? filtered : pets;
  }, [pets, habitatIdSet]);
  const toggleHabitat = (id: string) => {
    setHabitatIds((prev) => (prev.includes(id) ? (prev.length <= 1 ? prev : prev.filter((x) => x !== id)) : [...prev, id]));
  };

  /** Register a user-painted Studio species + pet and jump to its Gallery card. */
  const createStudioPet = (speciesDef: CustomSpeciesDef, pet: PetSpec): string[] => {
    const errs = validateSpecies(speciesDef);
    if (errs.length) return errs;
    defineSpecies(speciesDef);
    setPets((prev) => (prev.some((p) => p.id === pet.id) ? prev : [...prev, pet]));
    setSelectedPetId(pet.id);
    setView('gallery');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    playSfx('happy');
    return [];
  };

  const allActions = useMemo(() => [...BUILTIN_ACTIONS, ...customActions], [customActions]);

  const updatePet = (id: string, patch: Partial<PetSpec>) => {
    setPets((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const resetPet = (id: string) => {
    const def = DEFAULT_PETS.find((d) => d.id === id);
    if (!def) return;
    setPets((prev) => prev.map((p) => (p.id === id ? { ...def, palette: { ...def.palette }, stats: { ...def.stats }, pixelEdits: undefined } : p)));
  };

  const saveCustomAction = (a: ActionDef) => {
    setCustomActions((prev) => {
      const exists = prev.some((x) => x.id === a.id);
      return exists ? prev.map((x) => (x.id === a.id ? a : x)) : [...prev, a];
    });
  };

  const deleteCustomAction = (id: string) => {
    setCustomActions((prev) => prev.filter((x) => x.id !== id));
  };

  const tryInHabitat = (actionId: string, target: 'model' | 'all', explicitPetId?: string) => {
    setHabitatCommand({
      nonce: Date.now() + Math.random(),
      actionId,
      all: target === 'all',
      petId: explicitPetId ?? selectedPetId,
    });
    setView('habitat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const importData = (data: unknown): { ok: boolean; message: string } => {
    if (!data || typeof data !== 'object') return { ok: false, message: 'Invalid JSON object.' };
    const d = data as Record<string, unknown>;

    // Support a single action JSON directly
    if (Array.isArray(d.frames)) {
      const single = sanitizeCustomAction({ ...d, id: `custom-${Date.now().toString(36)}` });
      if (single) {
        setCustomActions((prev) => [...prev, single]);
        return { ok: true, message: `Imported action “${single.name}”!` };
      }
      return { ok: false, message: 'Action object needs at least one frame.' };
    }

    let addedActions = 0;
    let updatedPets = 0;
    const sp = registerSpeciesList(d.species);
    if (Array.isArray(d.customActions)) {
      const clean = (d.customActions as unknown[])
        .map(sanitizeCustomAction)
        .filter(Boolean) as ActionDef[];
      addedActions = clean.length;
      setCustomActions((prev) => {
        const map = new Map(prev.map((p) => [p.id, p]));
        for (const c of clean) {
          const key = map.has(c.id) ? `${c.id}-${Date.now().toString(36)}-${Math.floor(Math.random() * 99)}` : c.id;
          map.set(key, { ...c, id: key });
        }
        return Array.from(map.values());
      });
    }
    if (Array.isArray(d.pets)) {
      updatedPets = (d.pets as unknown[]).length;
      setPets((prev) => mergePets(d.pets, prev));
    }

    if (addedActions === 0 && updatedPets === 0 && sp.added === 0) {
      return { ok: false, message: sp.errors.length ? `Species rejected: ${sp.errors.join(' | ')}` : 'No species, pets or customActions found. Try exporting a pack from BitBuddy first!' };
    }
    const warn = sp.errors.length ? ` (skipped: ${sp.errors.join(' | ')})` : '';
    return { ok: true, message: `Imported ${sp.added} species, ${updatedPets} pet(s) and ${addedActions} custom action(s)!${warn}` };
  };

  const resetAll = () => {
    for (const c of getCustomSpecies()) removeSpecies(c.id);
    setPets(DEFAULT_PETS.map((p) => ({ ...p, palette: { ...p.palette }, stats: { ...p.stats } })));
    setCustomActions([]);
    setScene('lab');
    setBond({ ...DEFAULT_BOND });
    setHabitatIds(DEFAULT_PETS.map((p) => p.id));
    setSelectedPetId('mochi');
  };

  const handleBondChange = (id: string, delta: number) => {
    setBond((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + delta }));
  };

  const idleFallback = allActions.find((a) => a.id === 'idle') ?? allActions[0];

  return (
    <div className="min-h-screen font-sans text-ink">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 pb-14 pt-4 sm:pt-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-ink bg-[#FFB3C7] shadow-[4px_4px_0_#2A2433]">
              {/* Cute pixel heart-robot mark */}
              <svg width={40} height={40} viewBox="0 0 16 16" shapeRendering="crispEdges">
                <rect x={7} y={1} width={2} height={2} fill="#2A2433" />
                <rect x={6} y={0} width={4} height={2} fill="#FF5D73" />
                <rect x={2} y={3} width={12} height={10} fill="#2A2433" />
                <rect x={3} y={4} width={10} height={8} fill="#FFFDF8" />
                <rect x={4} y={6} width={3} height={3} fill="#2A2433" />
                <rect x={9} y={6} width={3} height={3} fill="#2A2433" />
                <rect x={4} y={6} width={1} height={1} fill="#FFFFFF" />
                <rect x={9} y={6} width={1} height={1} fill="#FFFFFF" />
                <rect x={3} y={9} width={1} height={1} fill="#FF6B93" />
                <rect x={12} y={9} width={1} height={1} fill="#FF6B93" />
                <rect x={6} y={10} width={4} height={1} fill="#2A2433" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-pixel text-3xl sm:text-4xl font-bold tracking-tight leading-none">BitBuddy</h1>
                <span className="rounded-md border-2 border-ink bg-butter px-2 py-0.5 font-silk text-[10px] font-bold shadow-[2px_2px_0_#2A2433]">
                  PET LAB v2.0
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-ink-soft mt-1">
                Pixel pets with personalities & needs · Easy custom sprites & actions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className={`pixel-btn px-3 py-2 text-xs ${muted ? 'bg-paper' : 'bg-minty'}`}
              title={muted ? 'Turn sound on' : 'Mute sound'}
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              <span className="hidden sm:inline font-semibold">{muted ? 'Muted' : 'Chiptune On'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                setShowCode(true);
              }}
              className="pixel-btn px-3 py-2 text-xs bg-card"
            >
              <Code2 size={16} /> <span className="font-semibold">Code / Export</span>
            </button>
          </div>
        </header>

        {/* Main nav tabs */}
        <nav className="flex flex-wrap items-center gap-3 mb-5">
          {(
              [
                ['habitat', 'Habitat', Home, 'bg-pinky'],
                ['gallery', 'Gallery', LayoutGrid, 'bg-skysoft'],
                ['customize', 'Customize', Palette, 'bg-butter'],
                ['actions', `Action Lab${customActions.length ? ` · ${customActions.length}` : ''}`, Wand2, 'bg-minty'],
                ['guide', 'Guide', BookOpen, 'bg-[#E8F4FF]'],
                ['studio', 'Studio', Brush, 'bg-[#FFE8F3]'],
              ] as [ViewId, string, typeof Home, string][]
            ).map(([id, label, Icon, activeBg]) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setView(id);
                  }}
                  className={`pixel-btn px-3 sm:px-5 py-2 sm:py-2.5 font-pixel text-base sm:text-xl ${active ? `${activeBg} text-ink -translate-y-0.5 shadow-[5px_5px_0_#2A2433]` : 'bg-card text-ink'}`}
                >
                <Icon size={20} strokeWidth={2.5} />
                {label}
                {id === 'habitat' && (
                  <span className={`ml-1 h-2.5 w-2.5 rounded-full border border-ink ${active ? 'bg-[#2EE59D]' : 'bg-[#2EE59D]/60'}`} />
                )}
              </button>
            );
          })}
          <div className="ml-auto hidden xl:flex items-center gap-2 text-xs font-semibold text-ink-soft">
            <Sparkles size={14} className="text-pinky" />
            <span>Selected pet:</span>
            <span className="rounded-md border border-ink bg-card px-2 py-0.5 font-pixel text-sm text-ink">
              {pets.find((p) => p.id === selectedPetId)?.name}
            </span>
          </div>
        </nav>

        {/* Five Pet Roster */}
        <section aria-label="Choose a pet" className="mb-7">
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 pt-1 snap-x sm:mx-0 sm:px-0">
            {pets.map((p) => {
              const selected = p.id === selectedPetId;
              const rosterAct = allActions.find((a) => a.id === getRosterIdleAction(p)) ?? idleFallback;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    if (selectedPetId !== p.id) playSfx('click');
                    setSelectedPetId(p.id);
                  }}
                  className={`relative flex flex-col items-center rounded-2xl border-2 border-ink px-3 pt-2 pb-3 text-left transition-all ${
                    'w-36 shrink-0 snap-start sm:w-auto'
                  } ${selected ? 'bg-[#FFFDF8] -translate-y-1 shadow-[5px_5px_0_#2A2433] ring-2 ring-pinky' : 'bg-card shadow-[3px_3px_0_#2A2433] hover:-translate-y-0.5'}`}
                >
                  {/* Pastel stage band */}
                  <div
                    className="relative flex w-full items-center justify-center rounded-xl border-2 border-ink/15 overflow-hidden"
                    style={{
                      backgroundColor: p.palette.body,
                      backgroundImage: `linear-gradient(180deg, ${p.palette.body} 0%, rgba(255,255,255,0.78) 100%)`,
                      minHeight: 118,
                    }}
                  >
                    <div className="pointer-events-none absolute inset-0 opacity-20" style={{ background: 'radial-gradient(circle at 50% 35%, #FFFFFF 0%, transparent 70%)' }} />
                    <div className="relative my-1">
                      <PetSprite pet={p} action={rosterAct} size={88} showShadow={true} />
                    </div>
                    {selected && (
                      <span className="absolute left-1.5 top-1.5 rounded bg-ink px-1.5 py-0.5 font-silk text-[8px] font-bold text-white tracking-wider">
                        ACTIVE
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex w-full items-center justify-between gap-1">
                    <h3 className="font-pixel text-xl font-bold leading-none truncate">{p.name}</h3>
                    <div className="flex items-center gap-1 shrink-0">
                      <PixelHeart size={13} />
                      <span className="text-xs font-bold">{bond[p.id] ?? 0}</span>
                    </div>
                  </div>
                  <p className="w-full text-[11px] font-bold text-pinky leading-tight mt-1 truncate">{p.title}</p>
                  <p className="w-full text-[10px] text-ink-soft leading-tight mt-0.5 truncate">{p.traits.slice(0, 2).join(' · ')}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active workspace */}
        <main>
          {view === 'habitat' && (
            <Habitat
              pets={habitatPets}
              allActions={allActions}
              selectedPetId={selectedPetId}
              onSelectPet={setSelectedPetId}
              scene={scene}
              onSceneChange={setScene}
              bond={bond}
              onBondChange={handleBondChange}
              command={habitatCommand}
              onEditSelected={() => setView('customize')}
            />
          )}

          {view === 'gallery' && (
            <Gallery
              pets={pets}
              allActions={allActions}
              habitatIds={habitatIdSet}
              onToggleHabitat={toggleHabitat}
              onCustomize={(id) => {
                setSelectedPetId(id);
                setView('customize');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {view === 'customize' && (
            <CustomizeStudio
              pets={pets}
              selectedPetId={selectedPetId}
              onSelectPet={setSelectedPetId}
              allActions={allActions}
              onUpdatePet={updatePet}
              onResetPet={resetPet}
            />
          )}

          {view === 'guide' && <Guide />}

          {view === 'studio' && (
            <CharacterStudio pets={pets} allActions={allActions} onCreate={createStudioPet} />
          )}

          {view === 'actions' && (
            <ActionLab
              pets={pets}
              selectedPetId={selectedPetId}
              onSelectPet={setSelectedPetId}
              allActions={allActions}
              onSaveCustomAction={saveCustomAction}
              onDeleteCustomAction={deleteCustomAction}
              onTryInHabitat={(actionId, target) => tryInHabitat(actionId, target)}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/15 pt-5 text-xs text-ink-soft">
          <div className="flex items-center gap-2">
            <PixelHeart size={15} />
            <span className="font-pixel text-base font-bold text-ink">BitBuddy Pet Lab</span>
            <span>— Crafted in crisp 24×24 pixels. Your custom pets & actions save automatically.</span>
          </div>
          <div className="font-semibold">
            {pets.length} pets · {BUILTIN_ACTIONS.length} built-in actions · {customActions.length} custom action(s)
          </div>
        </footer>
      </div>

      {showCode && (
        <CodeModal
          pets={pets}
          customActions={customActions}
          onImportData={importData}
          onResetAll={resetAll}
          onClose={() => setShowCode(false)}
        />
      )}
    </div>
  );
}
