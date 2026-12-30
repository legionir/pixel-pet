import { useEffect, useMemo, useState } from 'react';
import type { ActionDef, CustomSpeciesDef, PetSpec, SceneId } from './pets/types';
import { defineSpecies, getCustomSpecies, removeSpecies, validateSpecies } from './pets/sprites';
import { BUILTIN_ACTIONS, makeFrame } from './pets/actions';
import { DEFAULT_PETS } from './pets/pets';
import { Habitat, type HabitatCommand } from './components/Habitat';
import { CustomizeStudio } from './components/CustomizeStudio';
import { ActionLab } from './components/ActionLab';
import { Gallery } from './components/Gallery';
import { CodeModal } from './components/CodeModal';
import { Guide } from './components/Guide';
import { AgentPage } from './components/AgentPage';
import { ApiReference } from './components/ApiReference';
import { CharacterStudio } from './components/CharacterStudio';
import { RoomPicker } from './components/RoomPicker';
import { PetDragDemo } from './components/PetDragDemo';
import {
  CATALOG_PETS,
  CATALOG_SPECIES,
  createCatalogPets,
  createCatalogActions,
  registerCatalogSpecies,
} from './pets/catalog';
import { CATALOG_REVISION, migrateCatalogSave } from './pets/catalogMigration';
import { DemoShell, type DemoView } from './components/DemoShell';
import { playSfx, setSoundMuted } from './utils/sound';
import { useReducedMotion } from './hooks/useReducedMotion';

const STORAGE_KEY = 'bitbuddy-pet-lab-v1';
const HABITAT_KEY = 'bitbuddy-habitat-ids-v1';
const PARTY_KEY = 'bitbuddy-party-ids-v1';
const FAVORITES_KEY = 'bitbuddy-favorite-ids-v1';

/** Which pets live in the room (persisted). The room starts EMPTY on first visit —
 *  invite characters from the picker under the Habitat stage, the Pets page or a pet's profile.
 *  Migrates the old standalone Party picks (bitbuddy-party-ids-v1) when present. */
function loadHabitatIds(pets: PetSpec[]): string[] {
  const valid = new Set(pets.map((p) => p.id));
  const read = (key: string): string[] | null => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      const arr = JSON.parse(raw) as unknown;
      if (Array.isArray(arr)) return arr.filter((x): x is string => typeof x === 'string' && valid.has(x));
    } catch {
      /* ignore corrupted storage */
    }
    return null;
  };
  return read(HABITAT_KEY) ?? read(PARTY_KEY) ?? [];
}

function sanitizeCustomAction(raw: unknown): ActionDef | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || !Array.isArray(r.frames) || r.frames.length === 0) return null;
  const validIcons = BUILTIN_ACTIONS.map((b) => b.icon);
  const icon = (
    validIcons.includes(r.icon as ActionDef['icon']) || r.icon === 'star' ? r.icon : 'star'
  ) as ActionDef['icon'];
  return {
    id: r.id.slice(0, 60),
    name: typeof r.name === 'string' && r.name.trim() ? r.name.slice(0, 26) : 'Custom Move',
    icon,
    category: 'custom',
    description: typeof r.description === 'string' ? r.description.slice(0, 120) : 'Custom action',
    fps: typeof r.fps === 'number' ? Math.max(1, Math.min(16, r.fps)) : 6,
    loop: typeof r.loop === 'boolean' ? r.loop : true,
    moveSpeed: typeof r.moveSpeed === 'number' ? Math.max(0, Math.min(36, r.moveSpeed)) : 0,
    frames: (r.frames as unknown[]).slice(0, 64).map((f) => {
      const obj = (f && typeof f === 'object' ? f : {}) as Record<string, unknown>;
      return makeFrame({
        ...(obj as object),
        id: typeof obj.id === 'string' ? obj.id : undefined,
        overrides: (obj.overrides && typeof obj.overrides === 'object'
          ? obj.overrides
          : undefined) as ActionDef['frames'][number]['overrides'],
      });
    }),
  };
}

/** Fill a pet that is not built in (imported / agent-made) with safe defaults. */
function sanitizeExtraPet(raw: Partial<PetSpec>): PetSpec | null {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !raw.id.trim()) return null;
  const base = DEFAULT_PETS[0];
  const arr = (v: unknown, fb: string[]) =>
    Array.isArray(v) && v.every((x) => typeof x === 'string') && v.length ? (v as string[]) : fb;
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

function mergePets(saved: unknown, current: PetSpec[] = CATALOG_PETS): PetSpec[] {
  if (!Array.isArray(saved)) return current.map((p) => ({ ...p }));
  const merged = current.map((def) => {
    const found = saved.find((s) => s && typeof s === 'object' && (s as PetSpec).id === def.id) as
      Partial<PetSpec> | undefined;
    if (!found) return { ...def };
    return {
      ...def,
      ...found,
      palette: { ...def.palette, ...(found.palette ?? {}) },
      stats: { ...def.stats, ...(found.stats ?? {}) },
      pixelEdits:
        found.pixelEdits && typeof found.pixelEdits === 'object' ? found.pixelEdits : def.pixelEdits,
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
  // Register factory bodies before restoring user additions and overrides.
  registerCatalogSpecies();
  const basePets = createCatalogPets();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      const upgraded = migrateCatalogSave(data, basePets, CATALOG_SPECIES);
      registerSpeciesList(upgraded.species);
      const savedActions = (Array.isArray(data.customActions) ? data.customActions : [])
        .map(sanitizeCustomAction)
        .filter(Boolean) as ActionDef[];
      const savedActionIds = new Set(savedActions.map((a) => a.id));
      return {
        pets: mergePets(upgraded.pets, basePets),
        customActions: [...createCatalogActions().filter((a) => !savedActionIds.has(a.id)), ...savedActions],
        scene: (['lab', 'night', 'meadow', 'arcade'].includes(data.scene) ? data.scene : 'lab') as SceneId,
        bond: data.bond && typeof data.bond === 'object' ? data.bond : {},
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    pets: basePets,
    customActions: createCatalogActions(),
    scene: 'lab' as SceneId,
    bond: {} as Record<string, number>,
  };
}

const DEFAULT_BOND: Record<string, number> = {
  mochi: 8,
  byte: 3,
  pip: 11,
  bloop: 5,
  dot: 2,
  tora: 4,
  biscuit: 9,
  clover: 3,
  bamboo: 6,
  momo: 7,
  peep: 5,
};

export default function App() {
  const initial = useMemo(() => loadInitial(), []);
  const reducedMotion = useReducedMotion();
  const scrollToWorkspace = () =>
    document.getElementById('workspace')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
  const [pets, setPets] = useState<PetSpec[]>(initial.pets);
  const [customActions, setCustomActions] = useState<ActionDef[]>(initial.customActions);
  const [scene, setScene] = useState<SceneId>(initial.scene);
  const [bond, setBond] = useState<Record<string, number>>({ ...DEFAULT_BOND, ...initial.bond });
  const [habitatIds, setHabitatIds] = useState<string[]>(() => loadHabitatIds(initial.pets));
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]');
      const validIds = new Set(initial.pets.map((pet) => pet.id));
      return Array.isArray(saved)
        ? [...new Set(saved.filter((id): id is string => typeof id === 'string' && validIds.has(id)))]
        : [];
    } catch {
      return [];
    }
  });

  const readView = (): DemoView => {
    const candidate = window.location.hash.replace(/^#\//, '');
    return ['gallery', 'habitat', 'customize', 'actions', 'guide', 'studio', 'playground', 'api', 'agent'].includes(candidate) ? candidate as DemoView : 'gallery';
  };
  const [view, updateView] = useState<DemoView>(readView);
  const setView = (next: DemoView) => {
    updateView(next);
    if (window.location.hash !== `#/${next}`) window.history.pushState(null, '', `#/${next}`);
  };
  useEffect(() => {
    const restore = () => updateView(readView());
    window.addEventListener('hashchange', restore);
    window.addEventListener('popstate', restore);
    return () => { window.removeEventListener('hashchange', restore); window.removeEventListener('popstate', restore); };
  }, []);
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
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ catalogRevision: CATALOG_REVISION, species: getCustomSpecies(), pets, customActions, scene, bond }),
      );
    } catch {
      // ignore storage quota
    }
  }, [pets, customActions, scene, bond]);

  useEffect(() => {
    try {
      localStorage.setItem(HABITAT_KEY, JSON.stringify(habitatIds));
    } catch {
      /* ignore storage quota */
    }
  }, [habitatIds]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
    } catch {
      /* ignore storage quota */
    }
  }, [favoriteIds]);
  const favoriteIdSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const toggleFavorite = (id: string) => {
    setFavoriteIds((previous) =>
      previous.includes(id) ? previous.filter((value) => value !== id) : [...previous, id],
    );
  };

  const habitatIdSet = useMemo(() => new Set(habitatIds), [habitatIds]);
  const habitatPets = useMemo(() => pets.filter((p) => habitatIdSet.has(p.id)), [pets, habitatIdSet]);
  const toggleHabitat = (id: string) => {
    setHabitatIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  /** Register a user-painted Studio species + pet and jump to its Gallery card. */
  const createStudioPet = (speciesDef: CustomSpeciesDef, pet: PetSpec): string[] => {
    const errs = validateSpecies(speciesDef);
    if (errs.length) return errs;
    defineSpecies(speciesDef);
    setPets((prev) => (prev.some((p) => p.id === pet.id) ? prev : [...prev, pet]));
    setSelectedPetId(pet.id);
    setView('gallery');
    scrollToWorkspace();
    playSfx('happy');
    return [];
  };

  const allActions = useMemo(() => [...BUILTIN_ACTIONS, ...customActions], [customActions]);

  const updatePet = (id: string, patch: Partial<PetSpec>) => {
    setPets((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const resetPet = (id: string) => {
    const def = CATALOG_PETS.find((d) => d.id === id);
    if (!def) return;
    setPets((prev) => prev.map((p) => (p.id === id ? structuredClone(def) : p)));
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
    const pid = explicitPetId ?? selectedPetId;
    setHabitatIds((prev) => (prev.includes(pid) ? prev : [...prev, pid]));
    setHabitatCommand({
      nonce: Date.now() + Math.random(),
      actionId,
      all: target === 'all',
      petId: pid,
    });
    setView('habitat');
    scrollToWorkspace();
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
      const clean = (d.customActions as unknown[]).map(sanitizeCustomAction).filter(Boolean) as ActionDef[];
      addedActions = clean.length;
      setCustomActions((prev) => {
        const map = new Map(prev.map((p) => [p.id, p]));
        // Pack IDs are stable references from pets and authored species animations.
        // Upsert in place so round trips and repeated imports cannot duplicate or orphan moves.
        for (const action of clean) map.set(action.id, action);
        return Array.from(map.values());
      });
    }
    if (Array.isArray(d.pets)) {
      updatedPets = (d.pets as unknown[]).length;
      setPets((prev) => mergePets(d.pets, prev));
    }

    if (addedActions === 0 && updatedPets === 0 && sp.added === 0) {
      return {
        ok: false,
        message: sp.errors.length
          ? `Species rejected: ${sp.errors.join(' | ')}`
          : 'No species, pets or customActions found. Try exporting a pack from BitBuddy first!',
      };
    }
    const warn = sp.errors.length ? ` (skipped: ${sp.errors.join(' | ')})` : '';
    return {
      ok: true,
      message: `Imported ${sp.added} species, ${updatedPets} pet(s) and ${addedActions} custom action(s)!${warn}`,
    };
  };

  const resetAll = () => {
    for (const c of getCustomSpecies()) removeSpecies(c.id);
    registerCatalogSpecies();
    setPets(createCatalogPets());
    setCustomActions(createCatalogActions());
    setScene('lab');
    setBond({ ...DEFAULT_BOND });
    setHabitatIds([]);
    setFavoriteIds([]);
    setSelectedPetId('mochi');
    setView('gallery');
  };

  const handleBondChange = (id: string, delta: number) => {
    setBond((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + delta }));
  };

  return (
    <>
      <DemoShell
        view={view}
        onViewChange={setView}
        pets={pets}
        allActions={allActions}
        roomCount={habitatIds.length}
        muted={muted}
        onToggleSound={() => setMuted((value) => !value)}
        onOpenCode={() => setShowCode(true)}
        getPack={() => ({ app: 'bitbuddy', version: 2, species: getCustomSpecies(), pets, customActions })}
      >
        {view === 'habitat' && (
          <>
            <Habitat
              pets={habitatPets}
              allActions={allActions}
              selectedPetId={selectedPetId}
              onSelectPet={setSelectedPetId}
              scene={scene}
              onSceneChange={setScene}
              onBondChange={handleBondChange}
              command={habitatCommand}
            />
            <div className="mt-6">
              <RoomPicker
                pets={pets}
                allActions={allActions}
                roomIds={habitatIdSet}
                onToggleRoom={toggleHabitat}
                onSetRoom={setHabitatIds}
                onCustomize={(id) => {
                  setSelectedPetId(id);
                  setView('customize');
                  scrollToWorkspace();
                }}
                onMakeAction={(id) => {
                  setSelectedPetId(id);
                  setView('actions');
                  scrollToWorkspace();
                }}
              />
            </div>
          </>
        )}

        {view === 'playground' && <PetDragDemo pets={pets} allActions={allActions} />}
        {view === 'api' && <ApiReference />}
        {view === 'agent' && <AgentPage />}

        {view === 'gallery' && (
          <Gallery
            pets={pets}
            allActions={allActions}
            habitatIds={habitatIdSet}
            favoriteIds={favoriteIdSet}
            onToggleFavorite={toggleFavorite}
            onToggleHabitat={toggleHabitat}
            onMakeAction={(id) => {
              setSelectedPetId(id);
              setView('actions');
              scrollToWorkspace();
            }}
            onCustomize={(id) => {
              setSelectedPetId(id);
              setView('customize');
              scrollToWorkspace();
            }}
          />
        )}

        {view === 'customize' && (
          <>
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                setView('gallery');
                scrollToWorkspace();
              }}
              className="pixel-btn px-3 py-1.5 text-sm font-bold bg-white mb-4"
            >
              ← Back to all pets
            </button>
            <CustomizeStudio
              pets={pets}
              selectedPetId={selectedPetId}
              onSelectPet={setSelectedPetId}
              allActions={allActions}
              onUpdatePet={updatePet}
              onResetPet={resetPet}
            />
          </>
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
      </DemoShell>

      {showCode && (
        <CodeModal
          pets={pets}
          customActions={customActions}
          onImportData={importData}
          onResetAll={resetAll}
          onClose={() => setShowCode(false)}
        />
      )}
    </>
  );
}
