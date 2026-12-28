import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Play,
  Copy,
  Pencil,
  Trash2,
  Download,
  Sparkles,
  Layers,
  Paintbrush,
  ChevronLeft,
  ChevronRight,
  Check,
  Wand2,
} from 'lucide-react';
import type {
  ActionDef,
  ActionIcon,
  ArmPose,
  EarMood,
  EmoteType,
  EyeStyle,
  FrameSpec,
  LegPose,
  MouthStyle,
  PetSpec,
  PropType,
} from '../pets/types';
import { ACTION_TEMPLATES, BUILTIN_ACTIONS, fid, makeFrame, type ActionTemplate } from '../pets/actions';
import { PetSprite } from './PetSprite';
import { PixelEditor } from './PixelEditor';
import { getFrameMatrixForEditor } from '../pets/sprites';
import { exportSpriteSheetPNG } from '../utils/export';
import { playSfx, playActionSfx } from '../utils/sound';

interface ActionLabProps {
  pets: PetSpec[];
  selectedPetId: string;
  onSelectPet: (id: string) => void;
  allActions: ActionDef[];
  onSaveCustomAction: (a: ActionDef) => void;
  onDeleteCustomAction: (id: string) => void;
  onTryInHabitat: (actionId: string, target: 'model' | 'all') => void;
}

interface Draft {
  id: string;
  editingExisting: boolean;
  name: string;
  icon: ActionIcon;
  fps: number;
  moveSpeed: number;
  frames: FrameSpec[];
}

const EYE_OPTIONS: { value: EyeStyle; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'wide', label: 'Sparkly' },
  { value: 'happy', label: 'Happy ^^' },
  { value: 'closed', label: 'Sleepy' },
  { value: 'sad', label: 'Puppy' },
  { value: 'heart', label: 'Hearts ♥' },
  { value: 'wink', label: 'Wink' },
  { value: 'focus', label: 'Focus' },
];

const MOUTH_OPTIONS: { value: string; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'smile', label: 'Smile ∪' },
  { value: 'cat', label: 'Kitty ω' },
  { value: 'open', label: 'Excited :D' },
  { value: 'o', label: 'Small o' },
  { value: 'sad', label: 'Frown ∩' },
  { value: 'flat', label: 'Flat –' },
  { value: 'yum', label: 'Yum :P' },
];

const PROP_OPTIONS: { value: PropType; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'hammer', label: 'Hammer+Hat' },
  { value: 'coffee', label: 'Coffee' },
  { value: 'onigiri', label: 'Onigiri' },
  { value: 'book', label: 'Book' },
  { value: 'gamepad', label: 'Gamepad' },
  { value: 'flower', label: 'Bouquet' },
  { value: 'ball', label: 'Beach Ball' },
];

const EMOTE_OPTIONS: { value: EmoteType; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'hearts', label: 'Hearts' },
  { value: 'tear', label: 'Tears' },
  { value: 'zzz', label: 'Zzz' },
  { value: 'note', label: 'Notes' },
  { value: 'spark', label: 'Sparks' },
  { value: 'sparkle', label: 'Sparkles' },
  { value: 'code', label: 'Code { }' },
  { value: 'steam', label: 'Steam' },
  { value: 'question', label: 'Question ?' },
];

const ICON_OPTIONS: ActionIcon[] = ['sparkles', 'heart', 'zap', 'music', 'laptop', 'hammer', 'moon', 'cookie', 'footprints', 'hand', 'star'];

function cloneFrames(frames: FrameSpec[]): FrameSpec[] {
  return frames.map((f) => ({
    ...JSON.parse(JSON.stringify(f)),
    id: fid('kf'),
  }));
}

function makeStarterDraft(): Draft {
  return {
    id: `custom-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`,
    editingExisting: false,
    name: 'Happy Spin',
    icon: 'sparkles',
    fps: 8,
    moveSpeed: 0,
    frames: cloneFrames([
      makeFrame({ dy: 0, armL: 'out', armR: 'out', eye: 'happy', mouth: 'open', emote: 'sparkle' }),
      makeFrame({ dx: -1, dy: -3, leg: 'tuck', earMood: 'up', armL: 'up', armR: 'up', eye: 'wink', mouth: 'open', emote: 'hearts' }),
      makeFrame({ dx: 0, dy: 0, leg: 'stand', armL: 'out', armR: 'out', eye: 'happy', mouth: 'smile', emote: 'sparkle' }),
    ]),
  };
}

export function ActionLab({
  pets,
  selectedPetId,
  onSelectPet,
  allActions,
  onSaveCustomAction,
  onDeleteCustomAction,
  onTryInHabitat,
}: ActionLabProps) {
  const [filter, setFilter] = useState<'all' | 'builtin' | 'custom'>('all');
  const [draft, setDraft] = useState<Draft>(makeStarterDraft);
  const [selFrame, setSelFrame] = useState(0);
  const [showFramePaint, setShowFramePaint] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmDelId, setConfirmDelId] = useState<string | null>(null);
  const builderRef = useRef<HTMLDivElement | null>(null);

  const modelPet = pets.find((p) => p.id === selectedPetId) ?? pets[0];

  useEffect(() => {
    if (selFrame >= draft.frames.length) setSelFrame(Math.max(0, draft.frames.length - 1));
  }, [draft.frames.length, selFrame]);

  useEffect(() => {
    if (!confirmDelId) return;
    const id = window.setTimeout(() => setConfirmDelId(null), 3200);
    return () => window.clearTimeout(id);
  }, [confirmDelId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 3200);
  };

  const draftAction: ActionDef = useMemo(
    () => ({
      id: draft.id,
      name: draft.name || 'Custom Move',
      icon: draft.icon,
      category: 'custom',
      description: 'Your custom creation',
      fps: draft.fps,
      loop: true,
      moveSpeed: draft.moveSpeed,
      frames: draft.frames,
    }),
    [draft],
  );

  const currentFrame = draft.frames[Math.min(selFrame, draft.frames.length - 1)] ?? makeFrame();

  const frameBaseForEditor = useMemo(
    () => getFrameMatrixForEditor(modelPet, currentFrame, selFrame * 2 + 1),
    [modelPet, currentFrame, selFrame],
  );

  const scrollToBuilder = () => {
    window.setTimeout(() => {
      builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const loadTemplate = (t: ActionTemplate) => {
    setDraft({
      id: `custom-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`,
      editingExisting: false,
      name: t.name,
      icon: t.icon,
      fps: t.fps,
      moveSpeed: t.moveSpeed,
      frames: t.frames.map((f) => makeFrame(f)),
    });
    setSelFrame(0);
    playSfx('pop');
    scrollToBuilder();
  };

  const remixAction = (a: ActionDef) => {
    setDraft({
      id: `custom-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`,
      editingExisting: false,
      name: `${a.name} Remix`.slice(0, 24),
      icon: a.icon,
      fps: a.fps,
      moveSpeed: a.moveSpeed,
      frames: cloneFrames(a.frames),
    });
    setSelFrame(0);
    playSfx('pop');
    scrollToBuilder();
  };

  const editCustom = (a: ActionDef) => {
    setDraft({
      id: a.id,
      editingExisting: true,
      name: a.name,
      icon: a.icon,
      fps: a.fps,
      moveSpeed: a.moveSpeed,
      frames: cloneFrames(a.frames),
    });
    setSelFrame(0);
    playSfx('click');
    scrollToBuilder();
  };

  const patchFrame = (patch: Partial<FrameSpec>) => {
    const idx = Math.min(selFrame, draft.frames.length - 1);
    setDraft((d) => ({
      ...d,
      frames: d.frames.map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    }));
  };

  const addFrame = () => {
    if (draft.frames.length >= 12) return;
    const copy = { ...JSON.parse(JSON.stringify(currentFrame)), id: fid('kf') };
    setDraft((d) => ({ ...d, frames: [...d.frames, copy] }));
    setSelFrame(draft.frames.length);
    playSfx('click');
  };

  const duplicateFrameAt = (idx: number) => {
    if (draft.frames.length >= 12) return;
    const copy = { ...JSON.parse(JSON.stringify(draft.frames[idx])), id: fid('kf') };
    const next = [...draft.frames];
    next.splice(idx + 1, 0, copy);
    setDraft((d) => ({ ...d, frames: next }));
    setSelFrame(idx + 1);
    playSfx('click');
  };

  const deleteFrameAt = (idx: number) => {
    if (draft.frames.length <= 1) return;
    setDraft((d) => ({ ...d, frames: d.frames.filter((_, i) => i !== idx) }));
    setSelFrame(Math.max(0, idx - 1));
    playSfx('click');
  };

  const moveFrame = (dir: -1 | 1) => {
    const from = selFrame;
    const to = from + dir;
    if (to < 0 || to >= draft.frames.length) return;
    const next = [...draft.frames];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setDraft((d) => ({ ...d, frames: next }));
    setSelFrame(to);
    playSfx('click');
  };

  const saveDraft = (goToHabitat?: 'model' | 'all') => {
    const name = draft.name.trim() || 'Custom Move';
    const action: ActionDef = {
      id: draft.id,
      name,
      icon: draft.icon,
      category: 'custom',
      description: `Custom move made in Action Lab (${draft.frames.length} frames, ${draft.fps} FPS).`,
      fps: draft.fps,
      loop: true,
      moveSpeed: draft.moveSpeed,
      frames: draft.frames.map((f) => JSON.parse(JSON.stringify(f))),
      createdAt: Date.now(),
    };
    onSaveCustomAction(action);
    setDraft((d) => ({ ...d, name, editingExisting: true }));
    playSfx('save');
    showToast(`“${name}” is now in your Action Library & Habitat!`);
    if (goToHabitat) onTryInHabitat(action.id, goToHabitat);
  };

  const visibleLibrary = allActions.filter((a) =>
    filter === 'all' ? true : filter === 'builtin' ? a.category === 'builtin' : a.category === 'custom',
  );

  const moveLabel =
    draft.moveSpeed === 0
      ? 'Stays in place'
      : draft.moveSpeed < 12
        ? 'Gentle stroll around room'
        : draft.moveSpeed < 26
          ? 'Brisk happy walk'
          : 'Full-speed zoomies!';

  return (
    <div className="space-y-8">
      {toast && (
        <div className="fixed top-20 right-4 z-50 pixel-card px-4 py-2.5 bg-minty font-pixel font-bold text-base animate-pop">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="pixel-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-pixel text-3xl font-bold leading-tight">Action Lab</h2>
          <p className="text-sm text-ink-soft mt-1 max-w-2xl">
            {BUILTIN_ACTIONS.length} hand-crafted pixel animations plus your own creations. Remix an existing move or build a brand-new one from keyframes, props, emotes and hand-painted pixels — then assign it to any personality!
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDraft(makeStarterDraft());
              setSelFrame(0);
              playSfx('pop');
              scrollToBuilder();
            }}
            className="pixel-btn pixel-btn-primary px-4 py-2.5 font-pixel text-lg"
          >
            <Plus size={18} /> Create New Action
          </button>
        </div>
      </div>

      {/* Library */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {(
              [
                ['all', `All (${allActions.length})`],
                ['builtin', `Built-in (${BUILTIN_ACTIONS.length})`],
                ['custom', `My Customs (${allActions.filter((a) => a.category === 'custom').length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setFilter(id);
                  playSfx('click');
                }}
                className={`pixel-btn px-3 py-1.5 font-pixel text-base ${filter === id ? 'bg-ink text-white' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Model selector */}
          <div className="flex items-center gap-1.5 rounded-xl border-2 border-ink bg-card px-2.5 py-1 shadow-[2px_2px_0_#2A2433]">
            <span className="text-xs font-bold text-ink-soft mr-1">Preview model:</span>
            {pets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectPet(p.id);
                  playSfx('click');
                }}
                className={`rounded-lg px-2 py-0.5 font-pixel text-sm font-bold transition ${p.id === modelPet.id ? 'bg-pinky text-ink' : 'hover:bg-paper text-ink-soft'}`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {visibleLibrary.length === 0 ? (
          <div className="pixel-card p-8 text-center space-y-3">
            <Wand2 size={32} className="mx-auto text-pinky" />
            <p className="font-pixel text-xl font-bold">No custom actions yet — let’s make one!</p>
            <p className="text-sm text-ink-soft">Pick a starter template below or click “Create New Action” to open the builder.</p>
            <button type="button" onClick={() => setFilter('all')} className="pixel-btn px-4 py-2 text-sm">Show Built-ins</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
            {visibleLibrary.map((a) => {
              const isCustom = a.category === 'custom';
              return (
                <div
                  key={a.id}
                  className={`flex flex-col rounded-2xl border-2 border-ink p-3 transition-all hover:-translate-y-0.5 ${
                    isCustom ? 'bg-[#FFF7E3] shadow-[4px_4px_0_#FF6B93]' : 'bg-card shadow-[4px_4px_0_#2A2433]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`rounded-md border px-1.5 py-0.5 font-silk text-[9px] font-bold ${
                        isCustom ? 'bg-butter border-ink text-ink' : 'bg-paper border-ink/20 text-ink-soft'
                      }`}
                    >
                      {isCustom ? 'CUSTOM' : `${a.fps} FPS`}
                    </span>
                    {a.moveSpeed > 0 && (
                      <span className="text-[10px] font-bold text-ink-soft">Moves ↔</span>
                    )}
                  </div>

                  <div className="mx-auto flex items-center justify-center py-1" style={{ minHeight: 100 }}>
                    <PetSprite pet={modelPet} action={a} size={78} showShadow={true} />
                  </div>

                  <h3 className="font-pixel text-lg font-bold leading-tight text-center truncate" title={a.name}>
                    {a.name}
                  </h3>
                  <p className="text-[11px] text-ink-soft text-center leading-snug mt-1 line-clamp-2 min-h-[28px]">{a.description}</p>

                  <div className="mt-3 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => onTryInHabitat(a.id, 'model')}
                      className="pixel-btn w-full py-1 text-xs bg-minty"
                      title={`Watch ${modelPet.name} do ${a.name} in the Habitat`}
                    >
                      <Play size={12} /> Try in Habitat
                    </button>
                    {isCustom ? (
                      <div className="grid grid-cols-[1fr_auto_auto] gap-1">
                        <button type="button" onClick={() => editCustom(a)} className="pixel-btn py-1 px-2 text-xs bg-white" title="Edit in builder">
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            exportSpriteSheetPNG(modelPet, a, 8);
                            playSfx('save');
                          }}
                          className="pixel-btn p-1.5 bg-white"
                          title={`Download ${modelPet.name} performing this action as PNG sprite sheet`}
                        >
                          <Download size={12} />
                        </button>
                        {confirmDelId === a.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCustomAction(a.id);
                              setConfirmDelId(null);
                              if (draft.id === a.id) {
                                setDraft((d) => ({ ...d, editingExisting: false, id: `custom-${Date.now().toString(36)}` }));
                              }
                              playSfx('sad');
                            }}
                            className="pixel-btn px-1.5 py-1 bg-[#FF5D73] text-white text-[10px] font-bold"
                          >
                            Sure?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDelId(a.id)}
                            className="pixel-btn p-1.5 bg-white text-[#D93D55]"
                            title="Delete custom action"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    ) : (
                      <button type="button" onClick={() => remixAction(a)} className="pixel-btn w-full py-1 text-xs bg-white" title="Duplicate into builder and customize!">
                        <Copy size={12} /> Remix
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ACTION BUILDER */}
      <section ref={builderRef} id="action-builder" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-pixel text-2xl font-bold flex items-center gap-2">
              <Wand2 size={24} className="text-pinky" />
              {draft.editingExisting ? `Editing: ${draft.name}` : 'Action Builder — Create Your Own Move'}
            </h2>
            <p className="text-sm text-ink-soft">No code needed! Stack keyframes, pick poses & props, adjust timing and save.</p>
          </div>
          {draft.editingExisting && (
            <button
              type="button"
              onClick={() => {
                setDraft(makeStarterDraft());
                setSelFrame(0);
              }}
              className="pixel-btn px-3 py-1.5 text-xs"
            >
              Close Editor & Start Fresh
            </button>
          )}
        </div>

        {/* Starter templates */}
        <div className="pixel-card p-4 bg-[#FFF8EB] space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink">
            <Sparkles size={15} className="text-pinky" /> Instant Starter Templates (loads into builder — customize & save!)
          </div>
          <div className="flex flex-wrap gap-2">
            {ACTION_TEMPLATES.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => loadTemplate(t)}
                className="pixel-btn px-3 py-2 text-sm bg-card hover:bg-butter"
              >
                <span className="font-pixel text-base">{t.name}</span>
                <span className="hidden md:inline text-[11px] font-normal text-ink-soft">· {t.frames.length} frames</span>
              </button>
            ))}
            <button type="button" onClick={() => { setDraft(makeStarterDraft()); setSelFrame(0); playSfx('click'); }} className="pixel-btn px-3 py-2 text-sm bg-butter">
              <Plus size={14} /> Fresh Demo Loop
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-5 items-start">
          {/* Left: Live preview & motion */}
          <div className="xl:sticky xl:top-24 pixel-card overflow-hidden">
            <div className="bg-paper border-b-2 border-ink px-4 py-2.5 flex items-center justify-between">
              <span className="font-pixel text-lg font-bold">Live Action Preview</span>
              <span className="font-silk text-[10px] bg-ink text-white px-2 py-0.5 rounded">{draftAction.frames.length} FRAMES</span>
            </div>

            <div
              className="checkerboard flex items-center justify-center py-7 border-b-2 border-ink relative cursor-pointer"
              title="Click to hear chiptune preview sound!"
              onClick={() => {
                const p = draft.frames[0]?.prop;
                if (p === 'laptop') playActionSfx('typing');
                else if (p === 'hammer') playActionSfx('working');
                else if (draft.name.toLowerCase().includes('coffee')) playSfx('eat');
                else playSfx('happy');
              }}
            >
              <PetSprite pet={modelPet} action={draftAction} size={176} showShadow={true} />
            </div>

            <div className="p-4 space-y-4">
              {/* Model picker */}
              <div>
                <div className="text-xs font-bold text-ink-soft mb-1.5">Test how it looks on each species:</div>
                <div className="flex items-center gap-1 rounded-xl border-2 border-ink bg-paper p-1 justify-between">
                  {pets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectPet(p.id);
                        playSfx('click');
                      }}
                      className={`flex-1 rounded-lg py-1 font-pixel text-xs font-bold transition ${p.id === modelPet.id ? 'bg-pinky text-ink' : 'hover:bg-white'}`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* FPS */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span>Speed (Frames Per Second)</span>
                  <span className="font-pixel text-base text-pinky">{draft.fps} FPS</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={16}
                  value={draft.fps}
                  onChange={(e) => setDraft((d) => ({ ...d, fps: Number(e.target.value) }))}
                  className="pixel-range"
                />
                <p className="text-[11px] text-ink-soft">
                  {draft.fps <= 3 ? 'Slow & dreamy (like Sleep)' : draft.fps <= 7 ? 'Cute bouncy pace (like Happy)' : draft.fps <= 11 ? 'Quick & energetic (like Typing)' : 'Ultra-fast hyper mode!'}
                </p>
              </div>

              {/* Move speed */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span>Habitat Movement</span>
                  <span className="font-pixel text-sm text-ink">{draft.moveSpeed}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={36}
                  value={draft.moveSpeed}
                  onChange={(e) => setDraft((d) => ({ ...d, moveSpeed: Number(e.target.value) }))}
                  className="pixel-range"
                />
                <p className="text-[11px] text-ink-soft">{moveLabel} — while doing this action in the Habitat, the pet strolls across the floor and turns around at walls!</p>
              </div>


            </div>
          </div>

          {/* Right: Timeline + Frame editor */}
          <div className="space-y-5">
            {/* Keyframe timeline */}
            <div className="pixel-card p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-pixel text-xl font-bold flex items-center gap-2">
                  <Layers size={20} /> Keyframe Timeline
                </h3>
                <span className="text-xs text-ink-soft">Click a frame to edit its pose · Plays in order left → right</span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {draft.frames.map((f, i) => {
                  const selected = i === selFrame;
                  return (
                    <div
                      key={f.id}
                      className={`relative rounded-xl border-2 p-1.5 transition-all cursor-pointer ${
                        selected ? 'border-ink bg-butter/40 shadow-[3px_3px_0_#2A2433] -translate-y-0.5' : 'border-ink/25 bg-white hover:border-ink'
                      }`}
                      onClick={() => {
                        setSelFrame(i);
                        playSfx('click');
                      }}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold px-0.5">
                        <span>#{i + 1}</span>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateFrameAt(i);
                            }}
                            className="p-0.5 rounded hover:bg-butter"
                            title="Duplicate frame"
                          >
                            <Copy size={11} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteFrameAt(i);
                            }}
                            disabled={draft.frames.length <= 1}
                            className="p-0.5 rounded hover:bg-[#FFD6DE] disabled:opacity-30"
                            title="Delete frame"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                      <div className="mx-auto w-fit">
                        <PetSprite pet={modelPet} action={draftAction} playing={false} frameIndex={i} size={64} showShadow={false} />
                      </div>
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={addFrame}
                  disabled={draft.frames.length >= 12}
                  className="w-[88px] min-h-[108px] rounded-xl border-2 border-dashed border-ink/50 hover:border-ink hover:bg-butter/20 flex flex-col items-center justify-center gap-1 text-xs font-bold disabled:opacity-40"
                >
                  <Plus size={22} />
                  <span className="font-pixel text-sm">Add Frame</span>
                  <span className="text-[9px] text-ink-soft font-normal">{draft.frames.length}/12</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft pt-1 border-t border-ink/10">
                <span>
                  Editing <strong className="text-ink">Frame #{selFrame + 1}</strong> (copies inherit previous frame’s pose — just tweak what changes!)
                </span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => moveFrame(-1)} disabled={selFrame === 0} className="pixel-btn px-2 py-1 text-xs disabled:opacity-40">
                    <ChevronLeft size={13} /> Move Left
                  </button>
                  <button type="button" onClick={() => moveFrame(1)} disabled={selFrame >= draft.frames.length - 1} className="pixel-btn px-2 py-1 text-xs disabled:opacity-40">
                    Move Right <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </div>

            {/* Frame pose properties */}
            <div className="pixel-card p-5 space-y-5">
              {/* Sliders dy & dx */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span>Hop / Crouch (Vertical)</span>
                    <span className="font-pixel text-base">{currentFrame.dy ?? 0}</span>
                  </div>
                  <input
                    type="range"
                    min={-5}
                    max={3}
                    value={currentFrame.dy ?? 0}
                    onChange={(e) => patchFrame({ dy: Number(e.target.value) })}
                    className="pixel-range"
                  />
                  <div className="flex justify-between text-[10px] text-ink-soft mt-1"><span>-5 (higher)</span><span>+3 (crouch)</span></div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span>Sway / Lean (Horizontal)</span>
                    <span className="font-pixel text-base">{currentFrame.dx ?? 0}</span>
                  </div>
                  <input
                    type="range"
                    min={-3}
                    max={3}
                    value={currentFrame.dx ?? 0}
                    onChange={(e) => patchFrame({ dx: Number(e.target.value) })}
                    className="pixel-range"
                  />
                </div>
              </div>

              {/* Selects */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <label className="block text-xs font-bold space-y-1">
                  <span>Ears</span>
                  <select
                    value={currentFrame.earMood ?? 'normal'}
                    onChange={(e) => patchFrame({ earMood: e.target.value as EarMood })}
                    className="pixel-input w-full px-2 py-2 text-xs font-semibold"
                  >
                    <option value="normal">Normal</option>
                    <option value="up">Perked Up</option>
                    <option value="droop">Droopy / Floppy</option>
                  </select>
                </label>

                <label className="block text-xs font-bold space-y-1">
                  <span>Legs / Feet</span>
                  <select
                    value={currentFrame.leg ?? 'stand'}
                    onChange={(e) => patchFrame({ leg: e.target.value as LegPose })}
                    className="pixel-input w-full px-2 py-2 text-xs font-semibold"
                  >
                    <option value="stand">Stand</option>
                    <option value="left">Step Left</option>
                    <option value="right">Step Right</option>
                    <option value="tuck">Hop Tuck</option>
                    <option value="sit">Sit Down</option>
                  </select>
                </label>

                <label className="block text-xs font-bold space-y-1">
                  <span>Mouth</span>
                  <select
                    value={currentFrame.mouth ?? 'default'}
                    onChange={(e) => patchFrame({ mouth: e.target.value === 'default' ? undefined : (e.target.value as MouthStyle) })}
                    className="pixel-input w-full px-2 py-2 text-xs font-semibold"
                  >
                    {MOUTH_OPTIONS.map((m) => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-bold space-y-1">
                  <span>Left Arm / Wing</span>
                  <select
                    value={currentFrame.armL ?? 'down'}
                    onChange={(e) => patchFrame({ armL: e.target.value as ArmPose })}
                    className="pixel-input w-full px-2 py-2 text-xs font-semibold"
                  >
                    <option value="down">Down</option>
                    <option value="up">Raised Up</option>
                    <option value="out">Out Wide</option>
                    <option value="wave">Wave High</option>
                    <option value="hold">Hold</option>
                  </select>
                </label>

                <label className="block text-xs font-bold space-y-1">
                  <span>Right Arm / Wing</span>
                  <select
                    value={currentFrame.armR ?? 'down'}
                    onChange={(e) => patchFrame({ armR: e.target.value as ArmPose })}
                    className="pixel-input w-full px-2 py-2 text-xs font-semibold"
                  >
                    <option value="down">Down</option>
                    <option value="up">Raised Up</option>
                    <option value="out">Out Wide</option>
                    <option value="wave">Wave High</option>
                    <option value="hold">Hold</option>
                  </select>
                </label>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => {
                      // Quick bounce pair generator from this frame!
                      const f1 = JSON.parse(JSON.stringify(currentFrame));
                      f1.id = fid('kf');
                      f1.dy = (currentFrame.dy ?? 0) === 0 ? -2 : 0;
                      const next = [...draft.frames];
                      next.splice(selFrame + 1, 0, f1);
                      setDraft((d) => ({ ...d, frames: next }));
                      setSelFrame(selFrame + 1);
                      playSfx('pop');
                    }}
                    disabled={draft.frames.length >= 12}
                    className="pixel-btn w-full py-2 text-xs bg-butter disabled:opacity-40"
                    title="Add a bouncy partner frame for instant bounce animation"
                  >
                    <Sparkles size={13} /> Auto Bounce Pair
                  </button>
                </div>
              </div>

              {/* Eyes */}
              <div>
                <div className="text-xs font-bold mb-1.5">Eyes Expression</div>
                <div className="flex flex-wrap gap-1.5">
                  {EYE_OPTIONS.map((o) => {
                    const active = (currentFrame.eye ?? 'normal') === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => patchFrame({ eye: o.value })}
                        className={`pixel-btn px-2.5 py-1 text-xs font-pixel ${active ? 'bg-pinky' : ''}`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Props */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold">Held Prop / Tool</span>
                  {currentFrame.prop === 'hammer' && <span className="text-[10px] font-semibold text-ink-soft">(Automatically puts on the yellow hard hat! Tip: Right Arm "Raised Up" raises hammer!)</span>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PROP_OPTIONS.map((o) => {
                    const active = (currentFrame.prop ?? 'none') === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => patchFrame({ prop: o.value })}
                        className={`pixel-btn px-2.5 py-1.5 text-xs font-pixel ${active ? 'bg-minty' : ''}`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Emote FX */}
              <div>
                <div className="text-xs font-bold mb-1.5">Floating Particle Effects (FX)</div>
                <div className="flex flex-wrap gap-1.5">
                  {EMOTE_OPTIONS.map((o) => {
                    const active = (currentFrame.emote ?? 'none') === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => patchFrame({ emote: o.value })}
                        className={`pixel-btn px-2.5 py-1 text-xs font-pixel ${active ? 'bg-butter' : ''}`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pixel paint toggle for this frame */}
              <div className="border-t-2 border-ink/10 pt-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowFramePaint((s) => !s)}
                  className="pixel-btn px-3 py-2 text-xs w-full sm:w-auto"
                >
                  <Paintbrush size={15} />
                  {showFramePaint ? 'Hide Pixel Painter' : 'Paint Extra Pixels on Frame #' + (selFrame + 1)}
                  {Object.keys(currentFrame.overrides ?? {}).length > 0 && (
                    <span className="rounded bg-butter px-1.5 py-0.5 text-[10px] font-bold">
                      {Object.keys(currentFrame.overrides ?? {}).length}
                    </span>
                  )}
                </button>

                {showFramePaint && (
                  <div className="rounded-xl bg-paper/60 p-4 border-2 border-ink/15 animate-pop">
                    <PixelEditor
                      compact
                      palette={modelPet.palette}
                      baseMatrix={frameBaseForEditor}
                      value={currentFrame.overrides}
                      onChange={(next) => patchFrame({ overrides: next })}
                      title={`Custom pixels for Frame #${selFrame + 1}`}
                      hint="Draw extra things on this keyframe — sunglasses, a crown, spots, hearts, a sword! Only applies to this specific frame of your custom action."
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Save bar */}
            <div className="pixel-card p-5 space-y-4 bg-[#FFF7E8]">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-end">
                <label className="block text-xs font-bold">
                  Action Name
                  <input
                    type="text"
                    maxLength={22}
                    value={draft.name}
                    onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder="e.g. Coffee Break"
                    className="pixel-input mt-1 w-full px-3 py-2.5 font-pixel text-xl font-bold"
                  />
                </label>
                <div>
                  <div className="text-xs font-bold mb-1">Badge Icon</div>
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {ICON_OPTIONS.map((ic) => (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, icon: ic }))}
                        className={`rounded-lg border-2 px-2 py-1 font-silk text-[10px] font-bold ${draft.icon === ic ? 'border-ink bg-pinky' : 'border-ink/20 bg-white'}`}
                      >
                        {ic.slice(0, 2).toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-ink/15">
                <button type="button" onClick={() => saveDraft()} className="pixel-btn pixel-btn-primary px-5 py-3 font-pixel text-lg">
                  {draft.editingExisting ? <Check size={18} /> : <Plus size={18} />}
                  {draft.editingExisting ? 'Save Changes' : 'Save & Add to Habitat'}
                </button>
                <button type="button" onClick={() => saveDraft('all')} className="pixel-btn pixel-btn-mint px-4 py-3 font-pixel text-base">
                  <Play size={16} /> Save & Watch Everyone Do It!
                </button>
                <span className="text-xs text-ink-soft ml-auto hidden sm:block">
                  Saved to browser · Appears in Habitat & Personality AI
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
