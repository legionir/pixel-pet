import { useEffect, useMemo, useRef, useState } from 'react';
import { Cookie, Sparkles, Sun, Moon, Flower2, Gamepad2, Bot, Wand2 } from 'lucide-react';
import type { ActionDef, PetNeeds, PetSpec, SceneId } from '../pets/types';
import { chooseAutonomousAction, quoteFor } from '../pets/pets';
import { applyNeedDelta, BOOP_BONUS, defaultNeeds, sanitizeNeeds, tickNeeds, TREAT_BONUS, urgentNeed } from '../pets/needs';
import { PetSprite } from './PetSprite';
import { SceneBackground, SCENE_INFO } from './Scenes';
import { PixelHeart } from './uiBits';
import { playActionSfx, playSfx } from '../utils/sound';

export interface HabitatCommand {
  nonce: number;
  actionId: string;
  all: boolean;
  petId?: string;
}

interface HabitatProps {
  pets: PetSpec[];
  allActions: ActionDef[];
  selectedPetId: string;
  onSelectPet: (id: string) => void;
  scene: SceneId;
  onSceneChange: (s: SceneId) => void;
  onBondChange: (id: string, delta: number) => void;
  command: HabitatCommand | null;
}

interface SimPet {
  id: string;
  x: number; // % position 12..88
  lane: number; // depth lane 0..3
  dir: 1 | -1;
  actionId: string;
  until: number; // autonomous re-roll timestamp
  manualUntil: number; // manual override lock
  walkTarget: number | null;
  bubble: string | null;
  bubbleUntil: number;
}

interface Treat {
  id: number;
  x: number;
}

interface FloatFx {
  id: number;
  x: number; // %
  bottom: number; // px
  kind: 'heart' | 'star' | 'text';
  text?: string;
  delay: number;
}

const INITIAL_X = [20, 37, 52, 68, 83];
const INITIAL_LANES = [1, 3, 0, 2, 1];
const LANE_BOTTOM = [10, 20, 30, 40];
const NEEDS_KEY = 'bitbuddy-needs-v1';
const NEED_LINES: Record<keyof PetNeeds, string[]> = {
  fullness: ['so hungry...', 'snack please?', '*tummy rumbles*'],
  energy: ['so... sleepy...', 'need a nap...', '*yawns*'],
  joy: ['play with me?', 'feeling lonely...', 'a boop would help...'],
};

function loadNeeds(pets: PetSpec[]): Record<string, PetNeeds> {
  let saved: Record<string, unknown> = {};
  try {
    saved = JSON.parse(localStorage.getItem(NEEDS_KEY) || '{}') ?? {};
  } catch {
    saved = {};
  }
  const out: Record<string, PetNeeds> = {};
  for (const p of pets) out[p.id] = saved[p.id] ? sanitizeNeeds(saved[p.id], p) : defaultNeeds(p);
  return out;
}

function buildInitialSim(pets: PetSpec[]): SimPet[] {
  const now = Date.now();
  const starterActions = ['happy', 'walk', 'sleep', 'idle', 'typing'];
  const starterBubbles: (string | null)[] = ['you’re here!!', null, null, 'hi...', null];
  return pets.map((p, i) => ({
    id: p.id,
    x: pets.length <= INITIAL_X.length ? INITIAL_X[i] : Math.round(12 + (i * 76) / Math.max(1, pets.length - 1)),
    lane: INITIAL_LANES[i % INITIAL_LANES.length],
    dir: i % 2 === 0 ? 1 : -1,
    actionId: starterActions[i % starterActions.length],
    until: now + 5000 + i * 900,
    manualUntil: 0,
    walkTarget: null,
    bubble: starterBubbles[i] ?? null,
    bubbleUntil: now + 4600,
  }));
}

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function Habitat({
  pets,
  allActions,
  selectedPetId,
  onSelectPet,
  scene,
  onSceneChange,
  onBondChange,
  command,
}: HabitatProps) {
  const [simPets, setSimPets] = useState<SimPet[]>(() => buildInitialSim(pets));
  const [autoMode, setAutoMode] = useState(true);
  const [treats, setTreats] = useState<Treat[]>([]);
  const [effects, setEffects] = useState<FloatFx[]>([]);
  const [clickMark, setClickMark] = useState<{ id: number; x: number } | null>(null);
  const [needs, setNeeds] = useState<Record<string, PetNeeds>>(() => loadNeeds(pets));
  const [stageW, setStageW] = useState(1000);
  const needsRef = useRef<Record<string, PetNeeds>>(needs);

  const simRef = useRef<SimPet[]>(simPets);
  const treatsRef = useRef<Treat[]>(treats);
  const petsRef = useRef(pets);
  const actionsRef = useRef(allActions);
  const autoRef = useRef(autoMode);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const timeoutsRef = useRef<number[]>([]);
  const seqRef = useRef(1);
  const kRef = useRef(1);

  useEffect(() => {
    petsRef.current = pets;
    // Keep the simulation in sync when pets are imported or removed
    const ids = new Set(pets.map((p) => p.id));
    const have = new Set(simRef.current.map((s) => s.id));
    const added = pets.filter((p) => !have.has(p.id));
    if (added.length || simRef.current.some((s) => !ids.has(s.id))) {
      const now = Date.now();
      simRef.current = [
        ...simRef.current.filter((s) => ids.has(s.id)),
        ...added.map((p, i) => ({
          id: p.id,
          x: 20 + Math.random() * 60,
          lane: i % 4,
          dir: 1 as const,
          actionId: 'wave',
          until: now + 4000,
          manualUntil: now + 4000,
          walkTarget: null,
          bubble: 'hi! i’m new!',
          bubbleUntil: now + 3500,
        })),
      ];
      for (const p of added) if (!needsRef.current[p.id]) needsRef.current = { ...needsRef.current, [p.id]: defaultNeeds(p) };
      setSimPets(simRef.current.map((s) => ({ ...s })));
    }
  }, [pets]);
  useEffect(() => {
    actionsRef.current = allActions;
  }, [allActions]);
  useEffect(() => {
    autoRef.current = autoMode;
  }, [autoMode]);

  // Responsive pet size so pets don't pile up on phones
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    setStageW(el.clientWidth);
    const ro = new ResizeObserver(() => setStageW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [pets.length > 0]);
  const crowd = pets.length > 6 ? 0.82 : 1;
  const petSize = Math.round((stageW < 480 ? (pets.length > 6 ? 76 : 72) : stageW < 760 ? 92 : 116) * crowd);
  const k = petSize / 116;
  kRef.current = k;
  // Depth changes stacking, not standing height: all pets share the same floor.
  const laneBottom = (_lane: number) => Math.round(28 + 4 * k);

  // Persist needs every few seconds
  useEffect(() => {
    const id = window.setInterval(() => {
      try {
        localStorage.setItem(NEEDS_KEY, JSON.stringify(needsRef.current));
      } catch {
        // ignore
      }
    }, 3000);
    return () => window.clearInterval(id);
  }, []);

  const bumpNeeds = (petId: string, effect: Partial<PetNeeds>) => {
    const cur = needsRef.current[petId] ?? defaultNeeds();
    needsRef.current = { ...needsRef.current, [petId]: applyNeedDelta(cur, effect) };
    setNeeds(needsRef.current);
  };

  const actionMap = useMemo(() => {
    const m: Record<string, ActionDef> = {};
    for (const a of allActions) m[a.id] = a;
    if (!m.idle) m.idle = allActions[0];
    return m;
  }, [allActions]);

  const spawnFx = (fx: Omit<FloatFx, 'id'>[]) => {
    const items = fx.map((f) => ({ ...f, id: seqRef.current++ }));
    setEffects((prev) => [...prev.slice(-30), ...items]);
    const id = window.setTimeout(() => {
      setEffects((prev) => prev.filter((e) => !items.some((it) => it.id === e.id)));
    }, 1700);
    timeoutsRef.current.push(id);
  };

  const spawnHearts = (x: number, lane: number, count = 3) => {
    const b = Math.round((LANE_BOTTOM[lane] + 92) * kRef.current);
    const items: Omit<FloatFx, 'id'>[] = [];
    for (let i = 0; i < count; i++) {
      items.push({ x: x + (i - (count - 1) / 2) * 5, bottom: b + (i % 2) * 10, kind: i === 1 ? 'text' : 'heart', text: i === 1 ? '♥' : undefined, delay: i * 120 });
    }
    spawnFx(items);
  };

  // Main simulation loop
  useEffect(() => {
    let last = performance.now();
    const interval = window.setInterval(() => {
      const nowPerf = performance.now();
      const dt = Math.min(0.35, (nowPerf - last) / 1000);
      last = nowPerf;
      const now = Date.now();

      const curPets = petsRef.current;
      const curActions = actionsRef.current;
      const actLookup: Record<string, ActionDef> = {};
      for (const a of curActions) actLookup[a.id] = a;

      const nextNeeds: Record<string, PetNeeds> = { ...needsRef.current };
      for (const s of simRef.current) {
        const spec = curPets.find((p) => p.id === s.id);
        if (!spec) continue;

        // Bubble expiry
        if (s.bubble && now > s.bubbleUntil) s.bubble = null;

        // Needs slowly change based on what the pet is doing
        const curNeeds = needsRef.current[s.id] ?? defaultNeeds(spec);
        nextNeeds[s.id] = tickNeeds(curNeeds, s.walkTarget !== null ? 'walk' : s.actionId, dt);

        // Walking toward a specific point
        if (s.walkTarget !== null) {
          const diff = s.walkTarget - s.x;
          const speed = s.actionId === 'run' ? 34 : 20;
          s.dir = diff >= 0 ? 1 : -1;
          if (Math.abs(diff) <= Math.max(1.8, speed * dt)) {
            s.x = s.walkTarget;
            s.walkTarget = null;
            // Check if a treat is near
            const treatHere = treatsRef.current.find((t) => Math.abs(t.x - s.x) < 6);
            if (treatHere) {
              treatsRef.current = treatsRef.current.filter((t) => t.id !== treatHere.id);
              setTreats(treatsRef.current);
              s.actionId = 'eat';
              nextNeeds[s.id] = applyNeedDelta(nextNeeds[s.id] ?? defaultNeeds(spec), TREAT_BONUS);
              s.manualUntil = now + 2300;
              s.until = now + 2300;
              spawnFx([{ x: s.x, bottom: Math.round((LANE_BOTTOM[s.lane] + 90) * kRef.current), kind: 'text', text: '+Full', delay: 0 }]);
              spawnHearts(s.x, s.lane, 2);
            } else {
              s.actionId = 'happy';
              s.manualUntil = now + 1800;
              s.until = now + 1800;
            }
          } else {
            s.x += Math.sign(diff) * speed * dt;
          }
          continue;
        }

        const act = actLookup[s.actionId];
        const spd = act?.moveSpeed ?? 0;
        if (spd > 0) {
          s.x += s.dir * spd * dt;
          if (s.x > 88) {
            s.x = 88;
            s.dir = -1;
          } else if (s.x < 12) {
            s.x = 12;
            s.dir = 1;
          } else if (Math.random() < 0.004) {
            s.dir = s.dir === 1 ? -1 : 1;
          }
        }

        // Autonomous personality brain
        if (autoRef.current && now > s.manualUntil && now > s.until) {
          const petNeeds = nextNeeds[s.id];
          const nextId = chooseAutonomousAction(spec, curActions, s.actionId, petNeeds);
          s.actionId = nextId;
          const nextAct = actLookup[nextId];
          s.dir = nextAct && nextAct.moveSpeed > 0 ? (Math.random() < 0.5 ? 1 : -1) : s.dir;
          s.until = now + 3000 + Math.random() * 5200;
          s.manualUntil = now; // ensure manual never blocks auto after expiry
          const urgent = petNeeds ? urgentNeed(petNeeds) : null;
          if (urgent && Math.random() < 0.45) {
            s.bubble = pick(NEED_LINES[urgent]);
            s.bubbleUntil = now + 3400;
          } else if (Math.random() < 0.22) {
            s.bubble = quoteFor(spec, nextId);
            s.bubbleUntil = now + 3400;
          }
        }

        // When not in auto mode and manual lock expired, settle to idle
        if (!autoRef.current && now > s.manualUntil && s.actionId !== 'idle') {
          s.actionId = 'idle';
        }
      }

      needsRef.current = nextNeeds;
      setNeeds(needsRef.current);
      setSimPets(simRef.current.map((s) => ({ ...s })));
    }, 110);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    const tList = timeoutsRef.current;
    return () => {
      for (const id of tList) window.clearTimeout(id);
    };
  }, []);

  // External command from Action Lab
  useEffect(() => {
    if (!command) return;
    commandPet(command.actionId, command.all, command.petId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command?.nonce]);

  const commandPet = (actionId: string, all: boolean, specificPetId?: string) => {
    const now = Date.now();
    const targetId = specificPetId ?? selectedPetId;
    playActionSfx(actionId);
    const dur = 7500;
    simRef.current = simRef.current.map((s) => {
      if (all || s.id === targetId) {
        const spec = petsRef.current.find((p) => p.id === s.id);
        return {
          ...s,
          actionId,
          walkTarget: null,
          manualUntil: now + dur,
          until: now + dur,
          dir: actionId === 'run' ? (s.dir || 1) : (Math.random() < 0.5 ? 1 : -1) as 1 | -1,
          bubble: spec && Math.random() < 0.45 ? quoteFor(spec, actionId) : s.bubble,
          bubbleUntil: now + 3000,
        };
      }
      return s;
    });
    setSimPets(simRef.current.map((s) => ({ ...s })));
  };

  const boopPet = (petId: string) => {
    const spec = pets.find((p) => p.id === petId);
    if (!spec) return;
    onSelectPet(petId);
    onBondChange(petId, 1);
    bumpNeeds(petId, BOOP_BONUS);
    playSfx('boop');
    playActionSfx(spec.onPetAction);
    const now = Date.now();
    const s = simRef.current.find((p) => p.id === petId);
    simRef.current = simRef.current.map((p) =>
      p.id === petId
        ? {
            ...p,
            actionId: spec.onPetAction,
            walkTarget: null,
            manualUntil: now + 4200,
            until: now + 4200,
            bubble: pick(spec.petQuotes),
            bubbleUntil: now + 3500,
          }
        : p,
    );
    setSimPets(simRef.current.map((p) => ({ ...p })));
    if (s) spawnHearts(s.x, s.lane, 3);
  };

  const dropSnack = () => {
    playSfx('pop');
    const selSim = simRef.current.find((s) => s.id === selectedPetId) ?? simRef.current[0];
    const tx = Math.max(16, Math.min(84, selSim.x + (Math.random() * 34 - 17)));
    const newTreat: Treat = { id: seqRef.current++, x: tx };
    treatsRef.current = [...treatsRef.current.slice(-7), newTreat];
    setTreats(treatsRef.current);
    const now = Date.now();
    simRef.current = simRef.current.map((s) =>
      s.id === selSim.id
        ? {
            ...s,
            actionId: 'walk',
            walkTarget: tx,
            manualUntil: now + 12000,
            until: now + 12000,
            dir: tx >= s.x ? 1 : -1,
          }
        : s,
    );
    setSimPets(simRef.current.map((s) => ({ ...s })));
  };

  const partyAll = () => {
    playSfx('save');
    const now = Date.now();
    const partyChoices = ['dance', 'happy', 'love', 'run'];
    simRef.current = simRef.current.map((s, i) => ({
      ...s,
      actionId: partyChoices[i % partyChoices.length],
      walkTarget: null,
      manualUntil: now + 7000,
      until: now + 7000,
      bubble: i === 0 ? 'PARTY TIME!!' : s.bubble,
      bubbleUntil: i === 0 ? now + 3500 : s.bubbleUntil,
    }));
    setSimPets(simRef.current.map((s) => ({ ...s })));
    for (const s of simRef.current) spawnHearts(s.x, s.lane, 2);
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const rawX = ((e.clientX - r.left) / r.width) * 100;
    const tx = Math.max(12, Math.min(88, rawX));
    playSfx('click');
    setClickMark({ id: seqRef.current++, x: tx });
    window.setTimeout(() => setClickMark(null), 650);

    const now = Date.now();
    simRef.current = simRef.current.map((s) =>
      s.id === selectedPetId
        ? {
            ...s,
            actionId: 'walk',
            walkTarget: tx,
            manualUntil: now + 10000,
            until: now + 10000,
            dir: tx >= s.x ? 1 : -1,
            bubble: Math.random() < 0.35 ? 'coming~' : s.bubble,
            bubbleUntil: now + 2000,
          }
        : s,
    );
    setSimPets(simRef.current.map((s) => ({ ...s })));
  };

  // Keyboard steering (← → or A / D) for the selected pet
  const selectedRef = useRef(selectedPetId);
  useEffect(() => {
    selectedRef.current = selectedPetId;
  }, [selectedPetId]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.defaultPrevented || t?.closest?.('#pet-playground')) return;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      const key = e.key.toLowerCase();
      const dir = key === 'arrowleft' || key === 'a' ? -1 : key === 'arrowright' || key === 'd' ? 1 : 0;
      if (!dir) return;
      e.preventDefault();
      const now = Date.now();
      simRef.current = simRef.current.map((s) => {
        if (s.id !== selectedRef.current) return s;
        const base = s.walkTarget ?? s.x;
        const tx = Math.max(12, Math.min(88, base + dir * 9));
        return { ...s, actionId: 'walk', walkTarget: tx, dir: dir as 1 | -1, manualUntil: now + 6000, until: now + 6000 };
      });
      setSimPets(simRef.current.map((s) => ({ ...s })));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Empty room (fresh start — nobody invited yet): friendly placeholder instead of the stage panels.
  if (pets.length === 0) {
    return (
      <div className="pixel-card overflow-hidden">
        <div className="relative flex h-[300px] items-center justify-center overflow-hidden sm:h-[340px]">
          <SceneBackground scene={scene} />
          <div className="relative rounded-2xl border-2 border-ink bg-[#FFFDF8]/95 px-6 py-5 text-center shadow-[4px_4px_0_#2A2433]">
            <p className="font-pixel text-2xl font-bold">🎈 The room is empty… for now!</p>
            <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-relaxed text-ink-soft">
              Click any character below to open their profile — or tap “Add to room” and they'll move in instantly.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const isNight = scene === 'night';
  const shadowColor = isNight ? 'rgba(10,8,25,0.5)' : 'rgba(42,36,51,0.18)';

  return (
    <div className="space-y-5">
      {/* Habitat Stage Card */}
      <div className="pixel-card overflow-hidden">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-card px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-ink bg-minty">
              <Bot size={18} strokeWidth={2.4} />
            </span>
            <div>
              <h2 className="font-pixel text-xl font-bold leading-none">Live Pet Habitat</h2>
              <p className="text-xs text-ink-soft mt-0.5">Click a pet to boop · Click the floor to send {pets.find((p) => p.id === selectedPetId)?.name ?? 'your pet'} there · Profiles open from the picker below</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Scene switcher */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border-2 border-ink bg-paper p-1">
              {SCENE_INFO.map((sc) => {
                const Icon = sc.id === 'lab' ? Sun : sc.id === 'night' ? Moon : sc.id === 'meadow' ? Flower2 : Gamepad2;
                const active = scene === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      playSfx('click');
                      onSceneChange(sc.id);
                    }}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all ${
                      active ? 'bg-ink text-white shadow-sm' : 'text-ink hover:bg-white'
                    }`}
                  >
                    <Icon size={13} /> <span className="hidden sm:inline">{sc.name}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={dropSnack}
              className="pixel-btn px-3 py-1.5 text-xs font-bold bg-[#FFF3C4]"
              title="Drop a snack for the selected pet"
            >
              <Cookie size={14} /> Snack
            </button>
            <button
              type="button"
              onClick={partyAll}
              className="pixel-btn px-3 py-1.5 text-xs font-bold bg-[#D9FBF3]"
              title="Everyone dances!"
            >
              <Sparkles size={14} /> Party!
            </button>

            {/* Auto AI toggle */}
            <button
              type="button"
              onClick={() => {
                setAutoMode((a) => !a);
                playSfx('click');
              }}
              className={`pixel-btn px-3 py-1.5 text-xs font-bold ${autoMode ? 'bg-minty' : 'bg-white'}`}
              title="When on, pets decide actions from their own personality!"
            >
              <Wand2 size={14} />
              Personality AI: {autoMode ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Stage */}
        <div
          ref={stageRef}
          onClick={handleStageClick}
          className="relative h-[320px] sm:h-[360px] md:h-[390px] w-full cursor-pointer overflow-hidden border-b-2 border-ink select-none"
        >
          <SceneBackground scene={scene} />



          {/* Treats on floor */}
          {treats.map((t) => (
            <div
              key={t.id}
              className="absolute z-[5] pointer-events-none"
              style={{ left: `${t.x}%`, bottom: 26, transform: 'translateX(-50%)' }}
            >
              <svg width={34} height={30} viewBox="0 0 11 10" shapeRendering="crispEdges" className="animate-floaty">
                <path d="M4 0h3v1h1v1h1v1h1v5H1V3h1V2h1V1h1z" fill="#2A2433" />
                <path d="M4 1h3v1h1v1h1v2H2V3h1V2h1z" fill="#FFFFFF" />
                <rect x={3} y={6} width={5} height={3} fill="#2E2940" />
              </svg>
            </div>
          ))}

          {/* Pets */}
          {simPets.map((s) => {
            const spec = pets.find((p) => p.id === s.id);
            if (!spec) return null;
            const act = actionMap[s.actionId] ?? allActions[0];
            const selected = spec.id === selectedPetId;
            return (
              <div
                key={s.id}
                data-habitat-pet={s.id}
                onClick={(e) => {
                  e.stopPropagation();
                  boopPet(spec.id);
                }}
                className="absolute group cursor-pointer"
                style={{
                  left: `${s.x}%`,
                  bottom: laneBottom(s.lane),
                  transform: 'translateX(-50%)',
                  zIndex: s.bubble ? 120 + s.lane : 10 + s.lane * 4,
                  transition: 'left 120ms linear, bottom 200ms ease',
                }}
              >
                {/* One moving anchor for pet, tail and speech: never separate timelines. */}
                {s.bubble && (() => {
                  const width = Math.min(220, Math.max(80, stageW - 16));
                  const center = stageW * s.x / 100;
                  const offset = Math.max(width / 2 + 8 - center, Math.min(0, stageW - 8 - width / 2 - center));
                  return (
                    <div data-pet-speech={s.id} className="pointer-events-none absolute bottom-full left-1/2 mb-2" style={{ width, transform: 'translateX(-50%)' }}>
                      <div style={{ position: 'relative', left: offset, transition: 'left 120ms linear' }}>
                        <div className="animate-pop rounded-xl border-2 border-ink bg-[#FFFDF8] px-3 py-1 text-center font-pixel text-sm font-bold text-ink shadow-[3px_3px_0_#2A2433] break-words">
                          {s.bubble}
                        </div>
                      </div>
                      <span data-speech-tail className="absolute left-1/2 -bottom-[5px] h-3 w-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-ink bg-[#FFFDF8]" />
                    </div>
                  );
                })()}
                {/* Selection ring on floor */}
                {selected && (
                  <div
                    className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%] border-2 border-dashed"
                    style={{
                      bottom: -2,
                      width: Math.round(74 * k),
                      height: 14,
                      borderColor: isNight ? '#5EEAD4' : '#FF6B93',
                    }}
                  />
                )}
                <div className="transition-transform duration-150 group-hover:scale-105">
                  <PetSprite pet={spec} action={act} size={petSize} facing={s.dir} showShadow={true} shadowColor={shadowColor} />
                </div>
                {/* Tiny name tag */}
                <div className="pointer-events-none absolute left-1/2 top-full mt-1 w-max max-w-[130px] -translate-x-1/2 truncate rounded-md border px-1.5 py-0.5 text-center font-pixel text-[11px] font-bold leading-none shadow-sm"
                  style={{
                    backgroundColor: selected ? '#FF6B93' : isNight ? 'rgba(30,26,55,0.85)' : 'rgba(255,253,248,0.9)',
                    color: selected ? '#2A2433' : isNight ? '#EAE6FF' : '#2A2433',
                    borderColor: isNight ? '#5C4F96' : '#2A2433',
                    borderWidth: 1.5,
                  }}
                >
                  {spec.name}
                </div>
              </div>
            );
          })}

          {/* Click marker */}
          {clickMark && (
            <div
              className="pointer-events-none absolute z-[60]"
              style={{ left: `${clickMark.x}%`, bottom: 22, transform: 'translateX(-50%)' }}
            >
              <svg width={30} height={30} viewBox="0 0 10 10" shapeRendering="crispEdges" className="animate-ping">
                <path d="M4 0h2v4h4v2H6v4H4V6H0V4h4z" fill="#FF6B93" />
              </svg>
            </div>
          )}

          {/* Floating heart / text effects */}
          <div className="pointer-events-none absolute inset-0 z-[130]">
            {effects.map((ef) => (
              <div
                key={ef.id}
                className="absolute animate-float-up"
                style={{ left: `${ef.x}%`, bottom: ef.bottom, animationDelay: `${ef.delay}ms` }}
              >
                {ef.kind === 'heart' ? (
                  <PixelHeart size={24} />
                ) : (
                  <span className="font-pixel text-lg font-bold text-[#FF3D7F] drop-shadow-[0_1px_0_#fff]">{ef.text ?? '♥'}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
