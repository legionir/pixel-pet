import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cookie,
  Copy,
  Download,
  Heart,
  Home,
  Package,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import type { ActionDef, PetSpec } from '../pets/types';
import { PetSprite } from './PetSprite';
import { ActionIconGlyph, PixelHeart, StatMeter } from './uiBits';
import { downloadJSON, exportPortraitPNG, exportSpriteSheetPNG, petPackFor } from '../utils/export';
import { downloadCodexPetPack } from '../utils/codexExport';
import { getCustomSpecies, getSpeciesAnimationIds, getSpeciesActionInfo, getSpeciesPreviewAction, getPetLocalBaseMatrix, resolveSpeciesAction } from '../pets/sprites';
import { buildTokenMap, resolveColor } from '../pets/color';
import { playSfx } from '../utils/sound';

interface PetDialogProps {
  pets: PetSpec[];
  index: number;
  allActions: ActionDef[];
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
  onCustomize: (petId: string) => void;
  onMakeAction?: (petId: string) => void;
  inHabitat?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: (petId: string) => void;
  onToggleHabitat?: (petId: string) => void;
}

function pick<T>(arr: T[] | undefined): T | undefined {
  return arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : undefined;
}

function quoteForAction(pet: PetSpec, actionId: string): string | undefined {
  const specific = pet.actionQuotes?.[actionId];
  return pick(specific && specific.length ? specific : pet.quotes);
}

/** Feature genuine body art when available; retain existing signatures for procedural pets. */
function signatureFor(pet: PetSpec, actions: ActionDef[]): string {
  const nativeIds = getSpeciesAnimationIds(pet.species);
  const assigned = actions.find((action) => action.id === pet.onPetAction);
  if (assigned?.category === 'custom' && !nativeIds.includes(assigned.id)) return assigned.id;
  if (nativeIds.length) return nativeIds.includes(pet.onPetAction)
    ? pet.onPetAction : getSpeciesPreviewAction(pet.species, pet.onPetAction);
  const custom = actions.filter(
    (a) =>
      a.category === 'custom' &&
      (a.id === pet.onPetAction ||
        a.id === pet.onFeedAction ||
        (pet.actionQuotes && a.id in pet.actionQuotes)),
  );
  return custom.find((a) => a.id === pet.onPetAction)?.id ?? custom[0]?.id ?? pet.onPetAction ?? 'idle';
}

export function PetDialog({
  pets,
  index,
  allActions,
  onClose,
  onNavigate,
  onCustomize,
  onMakeAction,
  inHabitat,
  onToggleHabitat,
  isFavorite,
  onToggleFavorite,
}: PetDialogProps) {
  const pet = pets[index];
  const [actionId, setActionId] = useState<string>(() => signatureFor(pet, allActions));
  const [quote, setQuote] = useState<string | undefined>(undefined);
  const [packStatus, setPackStatus] = useState('');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [codexState, setCodexState] = useState<'idle' | 'busy' | 'done'>('idle');
  const timer = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);

  const nativeIds = new Set(getSpeciesAnimationIds(pet.species));
  const characterActions = allActions.filter((action) => nativeIds.has(action.id));
  const customActions = allActions.filter(
    (a) =>
      a.category === 'custom' && !nativeIds.has(a.id) &&
      (a.id === pet.onPetAction ||
        a.id === pet.onFeedAction ||
        (pet.actionQuotes && a.id in pet.actionQuotes)),
  );
  const builtinActions = allActions.filter((a) => a.category !== 'custom' && !nativeIds.has(a.id));
  const current = resolveSpeciesAction(pet.species, allActions.find((a) => a.id === actionId) ?? allActions[0]);
  const signatureId = signatureFor(pet, allActions);
  const actionInfo = getSpeciesActionInfo(pet.species, current);
  const sourceName = allActions.find((action) => action.id === actionInfo.actionId)?.name ?? actionInfo.actionId;

  const showQuote = useCallback((text: string | undefined) => {
    setQuote(text);
    window.clearTimeout(timer.current);
    if (text) timer.current = window.setTimeout(() => setQuote(undefined), 3200);
  }, []);

  const choose = useCallback(
    (id: string, text?: string) => {
      setActionId(id);
      showQuote(text ?? quoteForAction(pet, id));
    },
    [pet, showQuote],
  );

  // Reset to the signature action when switching pets
  useEffect(() => {
    const sig = signatureFor(pet, allActions);
    setActionId(sig);
    setPackStatus('');
    showQuote(quoteForAction(pet, sig));
    panelRef.current?.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pet.id]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    panelRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, []);

  // Keyboard navigation + scroll lock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const controls = panelRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, select, textarea, [tabindex="0"]',
        );
        if (controls?.length) {
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
      if (
        e.target instanceof HTMLElement &&
        e.target.matches('input, textarea, select, [contenteditable="true"]')
      )
        return;
      if (e.key === 'ArrowLeft') onNavigate((index - 1 + pets.length) % pets.length);
      if (e.key === 'ArrowRight') onNavigate((index + 1) % pets.length);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      window.clearTimeout(timer.current);
    };
  }, [index, pets.length, onClose, onNavigate]);

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      playSfx('click');
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1200);
    } catch {
      /* clipboard unavailable */
    }
  };

  const chip = (a: ActionDef, isCustom: boolean) => (
    <button
      key={a.id}
      type="button"
      onClick={() => {
        playSfx('click');
        choose(a.id);
      }}
      className={`inline-flex items-center gap-1 rounded-lg border-2 px-2.5 py-1 text-[11px] font-bold transition ${
        a.id === actionId
          ? 'border-ink bg-ink text-white'
          : isCustom
            ? 'border-ink bg-[#FFF0D4] text-ink hover:bg-butter'
            : 'border-ink/50 bg-white text-ink/80 hover:border-ink'
      }`}
      title={`${a.description} · ${getSpeciesActionInfo(pet.species, a).kind}${a.id === signatureId ? ' · Featured move' : ''}`}
      data-animation-kind={getSpeciesActionInfo(pet.species, a).kind}
    >
      <ActionIconGlyph icon={a.icon} size={12} />
      {a.id === signatureId && <Zap size={11} strokeWidth={3} />}
      {a.name}
    </button>
  );

  const speciesDef = getCustomSpecies().find((s) => s.id === pet.species);
  const tokenMap = buildTokenMap(pet.palette);
  const speciesMatrix = getPetLocalBaseMatrix(pet.species, 'none', undefined, true);

  const setupRows: [string, string][] = [
    ['id', pet.id],
    ['species', pet.species],
    ['personality', pet.personalityId],
    ['accessory', pet.accessory],
    ['onPetAction', pet.onPetAction],
    ['onFeedAction', pet.onFeedAction],
  ];

  const swatches: [string, string][] = [
    ['body', pet.palette.body],
    ['belly', pet.palette.belly],
    ['accent', pet.palette.accent],
    ['cheek', pet.palette.cheek],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${pet.name} details`}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="meadow-profile relative max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-t-2xl border-2 border-ink bg-[#FFFDF8] shadow-[6px_6px_0_#2A2433] sm:rounded-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b-2 border-ink bg-[#FFFDF8]/95 px-4 py-2.5 backdrop-blur">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous pet"
              onClick={() => onNavigate((index - 1 + pets.length) % pets.length)}
              className="pixel-btn px-1.5 py-1 bg-white"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              aria-label="Next pet"
              onClick={() => onNavigate((index + 1) % pets.length)}
              className="pixel-btn px-1.5 py-1 bg-white"
            >
              <ChevronRight size={16} />
            </button>
            <span className="ml-1 text-xs font-bold text-ink-soft">
              {index + 1} / {pets.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onCustomize(pet.id)}
              className="pixel-btn px-2.5 py-1 text-xs font-bold bg-butter"
            >
              Customize
            </button>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="pixel-btn px-2 py-1 text-xs font-bold bg-[#FF8FA3] text-white"
            >
              <X size={15} strokeWidth={3} />
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-[320px_1fr]">
          {/* Stage */}
          <div
            className="meadow-profile-stage relative flex flex-col items-center justify-center gap-3 border-b-2 border-ink p-5 md:border-b-0 md:border-r-2"
            style={{
              background: `radial-gradient(circle at 50% 82%, ${pet.palette.belly} 0%, ${pet.palette.body}55 80%), ${pet.palette.belly}`,
            }}
          >
            <div className="flex h-12 w-full items-end justify-center">
              {quote && (
                <div
                  key={quote}
                  className="w-max max-w-full rounded-lg border-2 border-ink bg-white px-3 py-1.5 text-center text-[13px] font-bold leading-tight shadow-[3px_3px_0_#2A2433]"
                >
                  {quote}
                </div>
              )}
            </div>
            <PetSprite pet={pet} action={current} size={200} />
            <div data-animation-kind={actionInfo.kind} className="rounded-md border-2 border-ink bg-white px-2.5 py-1 text-center text-[11px] font-bold">
              {current.name}
              <span className="ml-2 text-ink-soft">
                {current.fps}fps · {current.frames.length}f · move {current.moveSpeed}
              </span>
            </div>
            <p className="max-w-64 text-center text-[11px] leading-relaxed text-ink-soft" role="status">
              {actionInfo.kind === 'authored' ? 'Hand-drawn animation for this character.'
                : actionInfo.kind === 'adapted' ? `Adapted from ${sourceName}: animated body with this action’s effects and movement.`
                  : actionInfo.kind === 'procedural' ? 'Engine-generated movement and effects; pose and face support depend on this body.'
                    : 'Extra move: custom keyframes or complete frame art.'}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => choose(pet.onPetAction || 'happy', pick(pet.petQuotes))}
                className="pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#FF8FA3] text-white"
              >
                <PixelHeart size={13} color="#FFFFFF" /> Boop
              </button>
              <button
                type="button"
                onClick={() => choose(pet.onFeedAction || 'eat', pick(pet.feedQuotes))}
                className="pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-butter"
              >
                <Cookie size={14} /> Feed
              </button>
              <button
                type="button"
                title="Download a PNG sprite sheet of every frame"
                onClick={() => {
                  playSfx('click');
                  exportSpriteSheetPNG(pet, current, 8);
                }}
                className="pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white"
              >
                <Download size={14} /> Sprite sheet
              </button>
              <button
                type="button"
                title="Download a portrait PNG of this frame"
                onClick={() => {
                  playSfx('click');
                  exportPortraitPNG(pet, current, 12);
                }}
                className="pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white"
              >
                <Download size={14} /> Portrait
              </button>
              {onToggleHabitat && (
                <button
                  type="button"
                  title={inHabitat ? `Move ${pet.name} out of the room` : `Invite ${pet.name} into the room`}
                  onClick={() => {
                    playSfx('click');
                    onToggleHabitat(pet.id);
                  }}
                  className={`pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${inHabitat ? 'bg-minty' : 'bg-white'}`}
                >
                  <Home size={14} /> {inHabitat ? 'In the room' : 'Add to room'}
                </button>
              )}
              <button
                type="button"
                title="Download a Codex desktop pet pack: pet.json + spritesheet.webp (1536×2288 v2 atlas: idle/run/wave/jump/failed/waiting/work/review + 16 look directions) in one ZIP"
                disabled={codexState === 'busy'}
                onClick={async () => {
                  playSfx('click');
                  setCodexState('busy');
                  try {
                    await downloadCodexPetPack(pet, allActions);
                    setCodexState('done');
                    window.setTimeout(() => setCodexState('idle'), 2400);
                  } catch {
                    setCodexState('idle');
                  }
                }}
                className="pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#E4F1FF] disabled:opacity-60"
              >
                <Package size={14} />{' '}
                {codexState === 'busy' ? 'Packing…' : codexState === 'done' ? 'Codex pack ✓' : 'Codex pack'}
              </button>
              <button
                type="button"
                className="pixel-btn px-3 py-1.5 text-xs bg-white"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(JSON.stringify(petPackFor(pet, allActions), null, 2));
                    setPackStatus(`${pet.name}'s pack copied!`);
                  } catch {
                    setPackStatus('Clipboard unavailable. Use Pet JSON to download instead.');
                  }
                }}
              >
                <Copy size={14} /> Copy pet JSON
              </button>
              <button
                type="button"
                className="pixel-btn px-3 py-1.5 text-xs bg-white"
                onClick={() => downloadJSON(petPackFor(pet, allActions), `${pet.id}-pack.json`)}
              >
                <Download size={14} /> Pet JSON
              </button>
              {onToggleFavorite && (
                <button
                  type="button"
                  className="pixel-btn px-3 py-1.5 text-xs bg-white"
                  aria-pressed={!!isFavorite}
                  onClick={() => onToggleFavorite(pet.id)}
                >
                  <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} />{' '}
                  {isFavorite ? 'Favorited' : 'Favorite'}
                </button>
              )}
              {onMakeAction && (
                <button
                  type="button"
                  title={`Open the Action Lab with ${pet.name} as the model`}
                  onClick={() => {
                    playSfx('click');
                    onMakeAction(pet.id);
                  }}
                  className="pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#D9FBF3]"
                >
                  <Wand2 size={14} /> Make an action
                </button>
              )}
            </div>
            {packStatus && (
              <p role="status" className="text-center text-xs font-semibold">
                {packStatus}
              </p>
            )}
          </div>

          {/* Info */}
          <div className="space-y-5 p-5">
            <header>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="font-pixel text-3xl font-bold leading-none">{pet.name}</h3>
                <code className="rounded-md border-2 border-ink/60 bg-white px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">
                  id: {pet.id}
                </code>
              </div>
              <p className="mt-1.5 text-sm font-bold text-pinky">{pet.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/85">{pet.bio}</p>
            </header>

            <div className="flex flex-wrap gap-1.5">
              {pet.traits.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-ink/40 bg-white px-2.5 py-0.5 text-[11px] font-bold"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <section>
                <h4 className="mb-2 text-[11px] font-black uppercase tracking-wider text-ink-soft">Stats</h4>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <StatMeter compact label="Energy" value={pet.stats.energy} color="#FF8A5B" />
                  <StatMeter compact label="Focus" value={pet.stats.focus} color="#5B8DEF" />
                  <StatMeter compact label="Chaos" value={pet.stats.chaos} color="#B794F6" />
                  <StatMeter compact label="Charm" value={pet.stats.charm} color="#FF6B93" />
                </div>
              </section>
              <section>
                <h4 className="mb-2 text-[11px] font-black uppercase tracking-wider text-ink-soft">
                  Palette — click to copy
                </h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {swatches.map(([label, hex]) => (
                    <button
                      key={label}
                      type="button"
                      title={`Copy ${hex}`}
                      onClick={() => copyHex(hex)}
                      className="flex items-center gap-2 rounded-lg border-2 border-ink/30 bg-white px-2 py-1.5 text-left hover:border-ink transition"
                    >
                      <span
                        className="size-6 shrink-0 rounded-md border-2 border-ink"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="leading-tight">
                        <span className="block text-[10px] font-bold text-ink-soft">{label}</span>
                        <span className="block font-mono text-[11px] font-bold">
                          {copiedHex === hex ? 'copied!' : hex}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <section>
              <h4 className="mb-2 text-[11px] font-black uppercase tracking-wider text-ink-soft">Setup</h4>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl border-2 border-ink bg-white p-3 text-[13px]">
                {setupRows.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="font-bold text-ink-soft">{k}</dt>
                    <dd className="font-semibold break-all">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-label="Character art">
              <h4 className="mb-2 text-[11px] font-black uppercase tracking-wider text-ink-soft">
                Character art — 24×24 grid
              </h4>
              <div className="rounded-xl border-2 border-ink bg-white p-2.5">
                <div className="grid gap-[1px]" style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}>
                  {speciesMatrix.flatMap((row, y) => row.map((token, x) => (
                    <div key={`${x}-${y}`} title={`${x},${y} · ${token ?? '.'}`}
                      className="aspect-square rounded-[2px]"
                      style={{ backgroundColor: resolveColor(token, tokenMap) ?? 'transparent',
                        boxShadow: 'inset 0 0 0 1px rgba(42,36,51,0.08)' }} />
                  )))}
                </div>
                <p className="mt-2 text-[11px] font-semibold leading-relaxed text-ink-soft">
                  {speciesDef?.pixelArt ? 'Hand-drawn body; the first Idle frame is shown in its editable palette.'
                    : speciesDef ? 'Custom token-art body in this pet’s editable palette.'
                      : 'Procedural body drawn by the engine; this is its rendered resting pose.'}
                  {' '}Accessories and permanent paint are omitted here. Paint your own creature in Studio.
                </p>
              </div>
            </section>

            <section>
              <h4 className="mb-2 text-[11px] font-black uppercase tracking-wider text-ink-soft">
                Things {pet.name} says — click to preview
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {pet.quotes.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => showQuote(q)}
                    className="rounded-md border-2 border-ink/40 bg-white px-2 py-1 text-left text-xs font-semibold hover:border-ink hover:bg-[#FFF3B8] transition"
                  >
                    “{q}”
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Actions + frame strip */}
        <div className="space-y-4 border-t-2 border-ink bg-white p-5">
          {characterActions.length > 0 && (
            <section aria-label="Character animations">
              <h4 className="mb-2 text-[11px] font-black uppercase tracking-wider text-ink-soft">
                Character animations <span className="normal-case font-bold text-ink/40">— hand-drawn for this body (⚡ = featured)</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">{characterActions.map((action) => chip(action, false))}</div>
            </section>
          )}
          <section aria-label={nativeIds.size ? 'Adapted actions' : 'Standard actions'}>
            <h4 className="mb-2 text-[11px] font-black uppercase tracking-wider text-ink-soft">
              {nativeIds.size ? 'Adapted actions' : 'Standard actions'}
            </h4>
            <p className="mb-2 text-xs text-ink-soft">
              {nativeIds.size ? 'Reuse a suitable body animation with the selected action’s effects, props and movement.'
                : 'Engine-generated movement, props and effects. Pose and face controls depend on the body.'}
            </p>
            <div className="flex flex-wrap gap-1.5">{builtinActions.map((action) => chip(action, false))}</div>
          </section>
          <section aria-label="Extra moves">
            <h4 className="mb-2 text-[11px] font-black uppercase tracking-wider text-ink-soft">Extra moves</h4>
            {customActions.length ? (
              <div className="flex flex-wrap gap-1.5">{customActions.map((action) => chip(action, true))}</div>
            ) : (
              <p className="text-xs font-semibold text-ink-soft">No extra moves assigned. Use Action Lab to make one.</p>
            )}
          </section>
          <section>
            <h4 className="mb-2 text-[11px] font-black uppercase tracking-wider text-ink-soft">
              Frames — {current.name}{' '}
              <span className="normal-case font-bold text-ink/40">({current.frames.length} frames)</span>
            </h4>
            <div className="flex gap-2 overflow-x-auto rounded-xl border-2 border-ink bg-paper p-2.5">
              {current.frames.map((f, i) => (
                <div
                  key={f.id}
                  title={f.id}
                  className="relative shrink-0 rounded-lg bg-white/80 px-1 pt-3.5 ring-1 ring-ink/15"
                >
                  <span className="absolute left-1 top-0.5 font-mono text-[9px] font-bold text-ink/40">
                    {i + 1}
                  </span>
                  <PetSprite
                    pet={pet}
                    action={current}
                    size={54}
                    playing={false}
                    frameIndex={i}
                    showShadow={false}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
