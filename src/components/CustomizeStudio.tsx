import { useMemo, useState, useEffect } from 'react';
import { Shuffle, RotateCcw, Download, Sparkles, Sliders, Palette, Paintbrush, Check, Heart, MessageSquare } from 'lucide-react';
import type { AccessoryId, PetPalette, PetSpec, PetStats } from '../pets/types';
import { DEFAULT_PETS, PERSONALITIES } from '../pets/pets';
import { ACCESSORY_LIST } from '../pets/sprites';
import { PALETTE_THEMES, BRUSH_SWATCHES, shadeHex } from '../pets/color';
import { PetSprite } from './PetSprite';
import { PixelEditor } from './PixelEditor';
import { getPetLocalBaseMatrix } from '../pets/sprites';
import { exportPortraitPNG, exportSpriteSheetPNG } from '../utils/export';
import { playSfx } from '../utils/sound';

interface CustomizeProps {
  pets: PetSpec[];
  selectedPetId: string;
  onSelectPet: (id: string) => void;
  allActions: ActionDefLite[];
  onUpdatePet: (id: string, patch: Partial<PetSpec>) => void;
  onResetPet: (id: string) => void;
}

type ActionDefLite = import('../pets/types').ActionDef;

function hslHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return ('#' + toHex(r) + toHex(g) + toHex(b)).toUpperCase();
}

function randomPalette(): PetPalette {
  const hue = Math.floor(Math.random() * 360);
  const accentHue = Math.random() < 0.6 ? hue + (Math.random() < 0.5 ? -55 : 55) : hue + 150;
  return {
    body: hslHex(hue, 78, 79),
    belly: hslHex(hue + 15, 90, 96),
    accent: hslHex(accentHue, 85, 64),
    cheek: hslHex((hue + 330) % 360, 88, 71),
  };
}

function LinesEditor({ label, lines, onSave, rows = 3 }: { label: string; lines: string[]; onSave: (l: string[]) => void; rows?: number }) {
  const [text, setText] = useState(lines.join('\n'));
  useEffect(() => {
    setText(lines.join('\n'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.join('|')]);
  return (
    <div className="space-y-1">
      <label className="text-xs font-bold text-ink">{label}</label>
      <textarea
        className="pixel-input w-full p-2.5 text-sm font-medium"
        rows={rows}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          const arr = text.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 8);
          if (arr.length) {
            onSave(arr);
            setText(arr.join('\n'));
          } else {
            setText(lines.join('\n'));
          }
        }}
      />
      <p className="text-[11px] text-ink-soft">One line per phrase (saves when you click outside).</p>
    </div>
  );
}

export function CustomizeStudio({
  pets,
  selectedPetId,
  onSelectPet,
  allActions,
  onUpdatePet,
  onResetPet,
}: CustomizeProps) {
  const pet = pets.find((p) => p.id === selectedPetId) ?? pets[0];
  const [tab, setTab] = useState<'colors' | 'personality' | 'paint'>('colors');
  const [previewActionId, setPreviewActionId] = useState('typing');
  const [toast, setToast] = useState<string | null>(null);

  const previewAction = useMemo(
    () => allActions.find((a) => a.id === previewActionId) ?? allActions.find((a) => a.id === 'idle') ?? allActions[0],
    [allActions, previewActionId],
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2400);
  };

  const defaultPet = DEFAULT_PETS.find((d) => d.id === pet.id) ?? pet;
  const isFactory = JSON.stringify(pet) === JSON.stringify(defaultPet);

  const baseForPaint = useMemo(() => getPetLocalBaseMatrix(pet.species, pet.accessory, undefined, true), [pet.species, pet.accessory]);

  const colorSlotMeta: { key: keyof PetPalette; label: string; desc: string }[] = [
    { key: 'body', label: 'Body / Shell', desc: 'Main fur or shell color (shading auto-matches!)' },
    { key: 'accent', label: 'Accent Color', desc: 'Inner ears, collar, beak, droplet, antenna & tie' },
    { key: 'belly', label: pet.species === 'mecha' ? 'Screen Glow' : 'Belly & Paws', desc: pet.species === 'mecha' ? 'Dot’s LED eyes, mouth & antenna bulb!' : 'Tummy patch, paws or wings' },
    { key: 'cheek', label: 'Cheek Blush', desc: 'Rosy pixel cheeks' },
  ];

  const applyPreset = (presetId: string) => {
    const preset = PERSONALITIES[presetId];
    if (!preset) return;
    playSfx('happy');
    onUpdatePet(pet.id, {
      personalityId: preset.id,
      title: preset.title,
      stats: { ...preset.stats },
      onPetAction: preset.onPetAction,
      onFeedAction: preset.onFeedAction,
      quotes: [...preset.quotes],
      petQuotes: [...preset.petQuotes],
      feedQuotes: [...preset.feedQuotes],
    });
    showToast(`${pet.name} is now a ${preset.name}! Watch them in the Habitat.`);
  };

  const updateStat = (key: keyof PetStats, val: number) => {
    onUpdatePet(pet.id, { stats: { ...pet.stats, [key]: val } });
  };

  const quickPreviewIds = ['idle', 'walk', 'happy', 'sad', 'working', 'typing', 'sleep', 'dance'];

  return (
    <div className="relative">
      {toast && (
        <div className="fixed top-20 right-4 z-50 pixel-card px-4 py-2.5 bg-minty font-pixel font-bold text-base animate-pop">
          {toast}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-pixel text-3xl font-bold leading-tight">Customize Studio</h2>
          <p className="text-sm text-ink-soft">Recolor, accessorize, tweak personalities and hand-paint pixels on each pet.</p>
        </div>
        {/* Pet switcher */}
        <div className="flex items-center gap-1.5 rounded-2xl border-2 border-ink bg-card p-1.5 shadow-[3px_3px_0_#2A2433]">
          {pets.map((p) => {
            const active = p.id === pet.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectPet(p.id);
                  playSfx('click');
                }}
                className={`rounded-xl px-2 py-1 transition-all flex flex-col items-center ${
                  active ? 'bg-butter text-ink border border-ink shadow-[2px_2px_0_#2A2433]' : 'hover:bg-paper text-ink border border-transparent'
                }`}
              >
                <PetSprite pet={p} action={allActions.find((a) => a.id === 'idle') ?? previewAction} size={40} showShadow={false} />
                <span className="font-pixel text-xs font-bold leading-none mt-0.5">{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
        {/* Left sticky preview */}
        <div className="lg:sticky lg:top-24 space-y-4">
          <div className="pixel-card overflow-hidden">
            <div className="border-b-2 border-ink bg-paper px-4 py-2.5 flex items-center justify-between">
              <span className="font-pixel text-lg font-bold">{pet.name}</span>
              <span className="rounded-md border border-ink bg-white px-2 py-0.5 text-[11px] font-semibold">{pet.title}</span>
            </div>

            {/* Big preview stage */}
            <div className="checkerboard relative flex items-center justify-center py-8 border-b-2 border-ink">
              <div className="absolute left-3 top-3 rounded-md bg-white/85 border border-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Live Preview
              </div>
              <div className="animate-floaty">
                <PetSprite pet={pet} action={previewAction} size={184} showShadow={true} />
              </div>
            </div>

            {/* Preview action controls */}
            <div className="p-4 space-y-3">
              <div className="text-xs font-bold text-ink-soft uppercase tracking-wider">Test on an action:</div>
              <div className="flex flex-wrap gap-1.5">
                {quickPreviewIds.map((id) => {
                  const a = allActions.find((x) => x.id === id);
                  if (!a) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setPreviewActionId(id);
                        playSfx('click');
                      }}
                      className={`pixel-btn px-2 py-1 text-xs font-pixel ${previewActionId === id ? 'bg-butter' : ''}`}
                    >
                      {a.name}
                    </button>
                  );
                })}
                <select
                  className="pixel-input px-2 py-1 text-xs font-semibold"
                  value={quickPreviewIds.includes(previewActionId) ? '' : previewActionId}
                  onChange={(e) => {
                    if (e.target.value) setPreviewActionId(e.target.value);
                  }}
                >
                  <option value="">More...</option>
                  {allActions.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>

              {/* Export & Reset */}
              <div className="pt-2 border-t border-ink/15 grid grid-cols-1 gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      exportSpriteSheetPNG(pet, previewAction, 8);
                      playSfx('save');
                      showToast('Downloaded PNG sprite sheet!');
                    }}
                    className="pixel-btn bg-minty px-2 py-2 text-xs"
                    title="Download transparent PNG sprite sheet of the currently previewed action"
                  >
                    <Download size={14} /> Sprite Sheet
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportPortraitPNG(pet, previewAction, 10);
                      playSfx('save');
                      showToast('Downloaded portrait PNG!');
                    }}
                    className="pixel-btn bg-white px-2 py-2 text-xs"
                  >
                    <Download size={14} /> Portrait PNG
                  </button>
                </div>
                <button
                  type="button"
                  disabled={isFactory}
                  onClick={() => {
                    onResetPet(pet.id);
                    playSfx('click');
                    showToast(`${pet.name} restored to factory look & personality!`);
                  }}
                  className="pixel-btn px-2 py-1.5 text-xs disabled:opacity-40 disabled:pointer-events-none"
                >
                  <RotateCcw size={13} /> Reset {pet.name} to Default
                </button>
                <p className="text-[11px] text-ink-soft text-center">Changes save automatically in your browser.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right customization tabs */}
        <div className="pixel-card overflow-hidden">
          {/* Tab bar */}
          <div className="flex flex-wrap border-b-2 border-ink bg-paper p-2 gap-2">
            {(
              [
                ['colors', 'Colors & Style', Palette],
                ['personality', 'Personality', Sliders],
                ['paint', 'Pixel Paint', Paintbrush],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  playSfx('click');
                }}
                className={`flex items-center gap-2 rounded-xl border-2 px-4 py-2 font-pixel text-lg font-bold transition-all ${
                  tab === id ? 'border-ink bg-card shadow-[2px_2px_0_#2A2433]' : 'border-transparent text-ink-soft hover:text-ink'
                }`}
              >
                <Icon size={17} /> {label}
              </button>
            ))}
          </div>

          <div className="p-5">
            {tab === 'colors' && (
              <div className="space-y-7">
                {/* Curated themes */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="font-pixel text-xl font-bold">1-Click Color Themes</h3>
                    <button
                      type="button"
                      onClick={() => {
                        const p = randomPalette();
                        onUpdatePet(pet.id, { palette: p });
                        playSfx('pop');
                      }}
                      className="pixel-btn bg-butter px-3 py-1.5 text-xs"
                    >
                      <Shuffle size={14} /> Randomize Palette
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {PALETTE_THEMES.map((t) => {
                      const matches = pet.palette.body.toLowerCase() === t.body.toLowerCase() && pet.palette.accent.toLowerCase() === t.accent.toLowerCase();
                      return (
                        <button
                          key={t.name}
                          type="button"
                          onClick={() => {
                            onUpdatePet(pet.id, { palette: { body: t.body, belly: t.belly, accent: t.accent, cheek: t.cheek } });
                            playSfx('pop');
                          }}
                          className={`flex flex-col items-start gap-2 rounded-xl border-2 p-2.5 transition-all ${
                            matches ? 'border-ink bg-butter/25 shadow-[3px_3px_0_#2A2433]' : 'border-ink/30 bg-white hover:border-ink'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="flex">
                              {[t.body, t.belly, t.accent, t.cheek].map((hex, i) => (
                                <span
                                  key={i}
                                  className="w-5 h-5 rounded-full border-2 border-ink -ml-1.5 first:ml-0"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                            {matches && <Check size={15} className="text-ink" />}
                          </div>
                          <span className="font-pixel text-sm font-bold leading-tight">{t.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Individual slots */}
                <section className="space-y-3">
                  <h3 className="font-pixel text-xl font-bold">Fine-Tune Individual Colors</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {colorSlotMeta.map((slot) => {
                      const val = pet.palette[slot.key];
                      return (
                        <div key={slot.key} className="rounded-xl border-2 border-ink bg-paper/70 p-3 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="font-pixel text-base font-bold leading-none">{slot.label}</div>
                              <div className="text-[11px] text-ink-soft mt-1">{slot.desc}</div>
                            </div>
                            <label className="relative h-11 w-11 shrink-0 cursor-pointer rounded-lg border-2 border-ink shadow-[2px_2px_0_#2A2433] overflow-hidden" style={{ backgroundColor: val }} title="Open color picker">
                              <input
                                type="color"
                                value={val}
                                onChange={(e) => onUpdatePet(pet.id, { palette: { ...pet.palette, [slot.key]: e.target.value.toUpperCase() } })}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                              />
                            </label>
                          </div>
                          <div className="flex flex-wrap gap-1.5 items-center">
                            {BRUSH_SWATCHES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => onUpdatePet(pet.id, { palette: { ...pet.palette, [slot.key]: hex } })}
                                className={`h-6 w-6 rounded border-2 transition-transform hover:scale-110 ${val.toLowerCase() === hex.toLowerCase() ? 'border-ink ring-2 ring-butter' : 'border-ink/40'}`}
                                style={{ backgroundColor: hex }}
                                title={hex}
                              />
                            ))}
                            {slot.key === 'body' && (
                              <span className="ml-auto flex items-center gap-1 text-[10px] font-semibold text-ink-soft" title="Automatic shadow color">
                                <span className="h-4 w-4 rounded border border-ink inline-block" style={{ backgroundColor: shadeHex(val, -18) }} /> shade
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Accessories */}
                <section className="space-y-3">
                  <h3 className="font-pixel text-xl font-bold">Pixel Accessories</h3>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {ACCESSORY_LIST.map((acc) => {
                      const selected = pet.accessory === acc.id;
                      const tempPet = { ...pet, accessory: acc.id as AccessoryId };
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => {
                            onUpdatePet(pet.id, { accessory: acc.id as AccessoryId });
                            playSfx('pop');
                          }}
                          className={`flex flex-col items-center rounded-xl border-2 p-2 transition-all ${
                            selected ? 'border-ink bg-butter shadow-[3px_3px_0_#2A2433]' : 'border-ink/30 bg-white hover:border-ink'
                          }`}
                        >
                          <PetSprite pet={tempPet} action={previewAction} size={60} showShadow={false} />
                          <span className="font-pixel text-xs font-bold mt-1">{acc.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {tab === 'personality' && (
              <div className="space-y-7">
                {/* Presets */}
                <section className="space-y-3">
                  <div>
                    <h3 className="font-pixel text-xl font-bold">Personality Archetypes</h3>
                    <p className="text-xs text-ink-soft mt-0.5">
                      These aren’t just labels — they change how your pet spends its time in the Habitat (typing, zooming, napping...) and what it says!
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    {Object.values(PERSONALITIES).map((preset) => {
                      const active = pet.personalityId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyPreset(preset.id)}
                          className={`text-left rounded-xl border-2 p-3 transition-all ${
                            active ? 'border-ink bg-butter/30 shadow-[3px_3px_0_#2A2433]' : 'border-ink/25 bg-white hover:border-ink hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-pixel text-lg font-bold">{preset.name}</span>
                            {active && <span className="rounded bg-ink px-1.5 py-0.5 font-silk text-[9px] text-white">ACTIVE</span>}
                          </div>
                          <div className="text-xs font-bold text-pinky mt-0.5">{preset.tagline}</div>
                          <p className="text-xs text-ink-soft mt-1.5 leading-relaxed">{preset.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Identity */}
                <section className="rounded-xl border-2 border-ink bg-paper/60 p-4 space-y-3">
                  <h3 className="font-pixel text-lg font-bold">Name & Title</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-ink">Pet Name</label>
                      <input
                        type="text"
                        maxLength={14}
                        value={pet.name}
                        onChange={(e) => onUpdatePet(pet.id, { name: e.target.value })}
                        className="pixel-input mt-1 w-full px-3 py-2 font-pixel text-lg font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-ink">Title</label>
                      <input
                        type="text"
                        maxLength={26}
                        value={pet.title}
                        onChange={(e) => onUpdatePet(pet.id, { title: e.target.value })}
                        className="pixel-input mt-1 w-full px-3 py-2 font-semibold text-sm"
                      />
                    </div>
                  </div>
                </section>

                {/* Sliders */}
                <section className="space-y-4">
                  <h3 className="font-pixel text-xl font-bold">Behavior Tuning</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {(
                      [
                        ['energy', 'Energy', '#FF8A5B', 'High energy pets walk & sprint around. Low energy pets nap!'],
                        ['focus', 'Focus', '#5B8DEF', 'High focus pets spend more time typing code and hammering tools.'],
                        ['chaos', 'Chaos', '#B794F6', 'High chaos pets dance, zoom and do wild surprises.'],
                        ['charm', 'Charm', '#FF6B93', 'High charm pets show love, wave hello and do happy hops.'],
                      ] as [keyof PetStats, string, string, string][]
                    ).map(([key, label, color, desc]) => (
                      <div key={key} className="rounded-xl border-2 border-ink/25 bg-white p-3.5 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-pixel text-lg font-bold">{label}</span>
                          <span className="rounded-md border border-ink px-2 py-0.5 font-pixel text-sm font-bold" style={{ backgroundColor: color + '40' }}>
                            {pet.stats[key]}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={pet.stats[key]}
                          onChange={(e) => updateStat(key, Number(e.target.value))}
                          className="pixel-range"
                        />
                        <p className="text-xs text-ink-soft">{desc}</p>
                      </div>
                    ))}
                  </div>

                </section>

                {/* Reactions */}
                <section className="rounded-xl border-2 border-ink bg-paper/60 p-4 space-y-3">
                  <h3 className="font-pixel text-lg font-bold flex items-center gap-2">
                    <Heart size={18} className="text-pinky" /> Reactions & Triggers
                  </h3>
                  <p className="text-xs text-ink-soft">Pick which of your actions this pet performs when booped or after eating a snack!</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold">When booped (clicked in Habitat)</label>
                      <select
                        className="pixel-input mt-1 w-full px-3 py-2 text-sm font-semibold"
                        value={pet.onPetAction}
                        onChange={(e) => onUpdatePet(pet.id, { onPetAction: e.target.value })}
                      >
                        {allActions.map((a) => (
                          <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold">After eating a snack</label>
                      <select
                        className="pixel-input mt-1 w-full px-3 py-2 text-sm font-semibold"
                        value={pet.onFeedAction}
                        onChange={(e) => onUpdatePet(pet.id, { onFeedAction: e.target.value })}
                      >
                        {allActions.map((a) => (
                          <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </section>

                {/* Quotes */}
                <section className="rounded-xl border-2 border-ink bg-paper/60 p-4 space-y-4">
                  <h3 className="font-pixel text-lg font-bold flex items-center gap-2">
                    <MessageSquare size={18} className="text-ink" /> Voice Lines
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <LinesEditor label="Random chatter in Habitat" lines={pet.quotes} onSave={(l) => onUpdatePet(pet.id, { quotes: l })} rows={5} />
                    <LinesEditor label="Things they say when petted" lines={pet.petQuotes} onSave={(l) => onUpdatePet(pet.id, { petQuotes: l })} rows={4} />
                  </div>
                </section>
              </div>
            )}

            {tab === 'paint' && (
              <div className="space-y-4">
                <div className="rounded-xl border-2 border-ink bg-butter/25 p-3 text-xs leading-relaxed">
                  <strong className="font-pixel text-sm">Permanent Markings Mode:</strong> Draw directly on <strong>{pet.name}</strong>’s base sprite! Your artwork is drawn onto every action (walking, typing, sleeping...) and moves with their bounce.
                </div>
                <PixelEditor
                  palette={pet.palette}
                  baseMatrix={baseForPaint}
                  value={pet.pixelEdits}
                  onChange={(next) => onUpdatePet(pet.id, { pixelEdits: next })}
                  title={`Paint ${pet.name}`}
                  hint="Paint anywhere on the 24×24 canvas. Use 'Body' / 'Accent' inks so your markings recolor automatically when you change palettes!"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Little footer note */}
      <div className="mt-6 flex items-center gap-2 text-xs text-ink-soft">
        <Sparkles size={14} className="text-pinky" />
        <span>Want custom animations for {pet.name}? Visit the <strong>Action Lab</strong> tab to build and add new moves!</span>
      </div>
    </div>
  );
}
