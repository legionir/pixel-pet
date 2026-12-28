import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Cookie, Sparkles, Sun, Moon, Flower2, Gamepad2, Palette, Bot, Hand, Wand2, BedDouble, Keyboard } from 'lucide-react';
import type { ActionDef, PetNeeds, PetSpec, SceneId } from '../pets/types';
import { chooseAutonomousAction, describeCurrentAction, quoteFor } from '../pets/pets';
import { applyNeedDelta, BOOP_BONUS, defaultNeeds, moodLabel, sanitizeNeeds, tickNeeds, TREAT_BONUS, urgentNeed } from '../pets/needs';
import { PetSprite } from './PetSprite';
import { SceneBackground, SCENE_INFO } from './Scenes';
import { PixelHeart, StatMeter } from './uiBits';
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
  bond: Record<string, number>;
  onBondChange: (id: string, delta: number) => void;
  command: HabitatCommand | null;
  onEditSelected: () => void;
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
  bond,
  onBondChange,
  command,
  onEditSelected,
}: HabitatProps) {
  const [simPets, setSimPets] = useState<SimPet[]>(() => buildInitialSim(pets));
  const [autoMode, setAutoMode] = useState(true);
  const [targetAll, setTargetAll] = useState(false);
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
    const ro = new ResizeObserver(() => setStageW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const crowd = pets.length > 6 ? 0.82 : 1;
  const petSize = Math.round((stageW < 480 ? (pets.length > 6 ? 76 : 72) : stageW < 760 ? 92 : 116) * crowd);
  const k = petSize / 116;
  kRef.current = k;
  const laneBottom = (lane: number) => Math.round(LANE_BOTTOM[lane] * k);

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
              Click any character in the room picker below and they'll move in instantly. Click again any time to move them out.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const selectedPet = pets.find((p) => p.id === selectedPetId) ?? pets[0];
  const selectedSim = simPets.find((s) => s.id === selectedPet.id) ?? simPets[0];
  const selNeeds = needs[selectedPet.id] ?? defaultNeeds(selectedPet);
  const selMood = moodLabel(selNeeds);
  const currentSelectedAction = actionMap[selectedSim?.actionId ?? 'idle'] ?? allActions[0];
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
              <p className="text-xs text-ink-soft mt-0.5">Click a pet to boop · Click the floor to send {pets.find((p) => p.id === selectedPetId)?.name ?? 'your pet'} there!</p>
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
                onClick={(e) => {
                  e.stopPropagation();
                  boopPet(spec.id);
                }}
                className="absolute group cursor-pointer"
                style={{
                  left: `${s.x}%`,
                  bottom: laneBottom(s.lane),
                  transform: 'translateX(-50%)',
                  zIndex: 10 + s.lane * 4,
                  transition: 'left 120ms linear, bottom 200ms ease',
                }}
              >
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
                <div className="mx-auto mt-1 flex w-fit items-center justify-center rounded-md border px-1.5 py-0.5 font-pixel text-[11px] font-bold leading-none shadow-sm"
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

          {/* Speech bubbles overlay */}
          <div className="pointer-events-none absolute inset-0 z-[120]">
            {simPets.map((s) => {
              if (!s.bubble) return null;
              const clampedX = Math.min(82, Math.max(18, s.x));
              return (
                <div
                  key={s.id}
                  className="absolute animate-pop"
                  style={{
                    left: `${clampedX}%`,
                    bottom: laneBottom(s.lane) + Math.round(petSize * 1.16),
                    transform: 'translateX(-50%)',
                  }}
                >
                  <div className="relative whitespace-nowrap rounded-xl border-2 border-ink bg-[#FFFDF8] px-3 py-1 font-pixel text-sm font-bold text-ink shadow-[3px_3px_0_#2A2433]">
                    {s.bubble}
                    <span className="absolute left-1/2 -bottom-[7px] h-3 w-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-ink bg-[#FFFDF8]" />
                  </div>
                </div>
              );
            })}
          </div>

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

      {/* Control Deck below stage */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5 items-start">
        {/* Selected Pet Spotlight */}
        <div className="pixel-card p-4 space-y-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl border-2 border-ink bg-paper flex items-center justify-center overflow-hidden shrink-0" style={{ width: 84, height: 90 }}>
              <PetSprite pet={selectedPet} action={currentSelectedAction} size={70} showShadow={false} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-pixel text-2xl font-bold leading-none">{selectedPet.name}</h3>
                <span className="rounded-md border border-ink bg-butter/60 px-1.5 py-0.5 text-[10px] font-bold">{selectedPet.title}</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-ink-soft">
                {currentSelectedAction.category === 'builtin'
                  ? describeCurrentAction(selectedSim?.actionId ?? 'idle')
                  : `Doing ${currentSelectedAction.name}!`}
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                <PixelHeart size={16} />
                <span className="text-xs font-bold">Bond Lv. {bond[selectedPet.id] ?? 0}</span>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    onEditSelected();
                  }}
                  className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-ink underline decoration-pinky decoration-2 underline-offset-2 hover:text-pinky"
                >
                  <Palette size={12} /> Customize
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-ink-soft bg-paper rounded-lg p-2.5 border border-ink/15">{selectedPet.bio}</p>

          <div className="flex flex-wrap gap-1.5">
            {selectedPet.traits.map((t) => (
              <span key={t} className="rounded-full border border-ink/40 bg-white px-2 py-0.5 text-[11px] font-semibold text-ink">
                {t}
              </span>
            ))}
          </div>

          {/* Mini personality stats */}
          <div className="grid grid-cols-2 gap-x-5 gap-y-3 rounded-xl border-2 border-ink/15 bg-paper/70 p-3">
            <StatMeter compact label="Energy" value={selectedPet.stats.energy} color="#FF8A5B" />
            <StatMeter compact label="Focus" value={selectedPet.stats.focus} color="#5B8DEF" />
            <StatMeter compact label="Chaos" value={selectedPet.stats.chaos} color="#B794F6" />
            <StatMeter compact label="Charm" value={selectedPet.stats.charm} color="#FF6B93" />
          </div>

          {/* Needs (Tamagotchi mode) */}
          <div className="rounded-xl border-2 border-ink bg-[#FFFDF8] p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-base font-bold leading-none">Needs</span>
              <span className="rounded-md border-2 border-ink bg-butter px-2 py-0.5 text-[11px] font-bold">
                {selMood.emoji} {selMood.label}
              </span>
            </div>
            <StatMeter compact label="Fullness" value={Math.round(selNeeds.fullness)} color={selNeeds.fullness < 25 ? '#FF5D73' : '#FF8A3D'} />
            <StatMeter compact label="Energy" value={Math.round(selNeeds.energy)} color={selNeeds.energy < 25 ? '#FF5D73' : '#52C77A'} />
            <StatMeter compact label="Joy" value={Math.round(selNeeds.joy)} color={selNeeds.joy < 25 ? '#FF5D73' : '#FF6B93'} />
            <p className="text-[11px] leading-snug text-ink-soft">Needs drift while pets play. Snacks fill tummies, naps recharge, boops & play spark joy.</p>
          </div>

          {/* Quick interactions */}
          <div className="grid grid-cols-3 gap-2.5">
            <button type="button" onClick={() => boopPet(selectedPet.id)} className="pixel-btn flex-col py-2.5 px-1 gap-1 bg-[#FFE3EC]">
              <Heart size={22} strokeWidth={2.5} className="text-[#FF3D7F]" />
              <span className="font-pixel text-base font-bold">Boop</span>
            </button>
            <button type="button" onClick={dropSnack} className="pixel-btn flex-col py-2.5 px-1 gap-1 bg-[#FFF3C4]">
              <Cookie size={22} strokeWidth={2.5} className="text-[#B97C4C]" />
              <span className="font-pixel text-base font-bold">Snack</span>
            </button>
            <button type="button" onClick={() => commandPet('play', false)} className="pixel-btn flex-col py-2.5 px-1 gap-1 bg-[#E4F1FF]">
              <Gamepad2 size={22} strokeWidth={2.5} className="text-[#3B7DD8]" />
              <span className="font-pixel text-base font-bold">Play</span>
            </button>
            <button type="button" onClick={() => commandPet('sleep', false)} className="pixel-btn flex-col py-2.5 px-1 gap-1 bg-[#EEE6FF]">
              <BedDouble size={22} strokeWidth={2.5} className="text-[#7C5CD6]" />
              <span className="font-pixel text-base font-bold">Nap</span>
            </button>
            <button type="button" onClick={partyAll} className="col-span-2 pixel-btn flex-col py-2.5 px-1 gap-1 bg-[#D9FBF3]">
              <Sparkles size={22} strokeWidth={2.5} className="text-[#0F9B8E]" />
              <span className="font-pixel text-base font-bold">Party!</span>
            </button>
          </div>
          <p className="hidden sm:flex items-center gap-1.5 text-[11px] text-ink-soft">
            <Keyboard size={13} /> Tip: use ← → or A / D to steer {selectedPet.name}.
          </p>
        </div>

        {/* Action Command Deck */}
        <div className="pixel-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-pixel text-xl font-bold leading-tight">Action Command Pad</h3>
              <p className="text-xs text-ink-soft">Trigger any built-in or custom action on the spot.</p>
            </div>

            <div className="flex items-center rounded-xl border-2 border-ink bg-paper p-1">
              <button
                type="button"
                onClick={() => {
                  setTargetAll(false);
                  playSfx('click');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${!targetAll ? 'bg-ink text-white' : 'text-ink hover:bg-white'}`}
              >
                Only {selectedPet.name}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTargetAll(true);
                  playSfx('click');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${targetAll ? 'bg-pinky text-ink' : 'text-ink hover:bg-white'}`}
              >
                All {pets.length} Pets!
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {allActions.map((a) => {
              const isCustom = a.category === 'custom';
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => commandPet(a.id, targetAll)}
                  title={`${a.name} — ${a.description}`}
                  className={`relative flex flex-col items-center justify-between rounded-xl border-2 border-ink px-1 pt-1 pb-1.5 transition-all hover:-translate-y-0.5 active:translate-y-0.5 ${
                    isCustom
                      ? 'bg-[#FFF0D4] shadow-[3px_3px_0_#2A2433]'
                      : 'bg-paper shadow-[2px_2px_0_#2A2433] hover:bg-[#FFF6E5]'
                  }`}
                >
                  {isCustom && (
                    <span className="absolute top-1 right-1 rounded bg-butter px-1 font-silk text-[8px] font-bold border border-ink leading-tight">NEW</span>
                  )}
                  <PetSprite pet={selectedPet} action={a} size={48} showShadow={false} />
                  <span className="font-pixel text-sm font-bold leading-tight text-ink line-clamp-1 max-w-full truncate px-0.5">{a.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-paper px-3 py-2 text-xs text-ink-soft border border-ink/10">
            <span className="flex items-center gap-1.5">
              <Hand size={13} className="text-ink" />
              {targetAll
                ? `Every pet will perform this action together for ~8 seconds (or stroll if it moves)!`
                : `${selectedPet.name} loves ${selectedPet.traits[0].toLowerCase()} vibes — pets return to personality instincts after ~8s.`}
            </span>
            <span className="font-semibold">{allActions.filter((a) => a.category === 'custom').length} custom action(s)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
