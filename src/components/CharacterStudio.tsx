import { useEffect, useMemo, useState } from 'react';
import { Brush, Download, FlipHorizontal, Package, Save, Sparkles, Trash2 } from 'lucide-react';
import type { AccessoryId, ActionDef, CustomSpeciesDef, MouthStyle, PetPalette, PetSpec, PixelOverrides } from '../pets/types';
import { PixelEditor, type CanvasOverlay } from './PixelEditor';
import { PetSprite } from './PetSprite';
import { PALETTE_THEMES } from '../pets/color';
import { SPECIES_META, defineSpecies, getCustomSpecies, getPetLocalBaseMatrix, removeSpecies, validateSpecies } from '../pets/sprites';
import { downloadJSON } from '../utils/export';
import { downloadCodexPetPack } from '../utils/codexExport';
import { playSfx } from '../utils/sound';

const DRAFT_ID = 'studio-draft';
const BLANK_MATRIX: (string | null)[][] = Array.from({ length: 24 }, () => Array(24).fill(null));

type Grid = (string | null)[][];

function span(m: Grid, y: number, x0: number, x1: number, tok: string) {
  for (let x = x0; x <= x1; x++) m[y][x] = tok;
}
function rect(m: Grid, x0: number, x1: number, y0: number, y1: number, tok: string) {
  for (let y = y0; y <= y1; y++) span(m, y, x0, x1, tok);
}
function symRect(m: Grid, x0: number, x1: number, y0: number, y1: number, tok: string) {
  rect(m, x0, x1, y0, y1, tok);
  rect(m, 23 - x1, 23 - x0, y0, y1, tok);
}
function blobBody(m: Grid) {
  const rows: [number, number, number][] = [
    [5, 7, 16], [6, 5, 18], [7, 4, 19], [8, 3, 20], [9, 2, 21], [10, 2, 21],
    [11, 3, 20], [12, 3, 20], [13, 3, 20], [14, 3, 20], [15, 4, 19], [16, 4, 19],
    [17, 5, 18], [18, 5, 18], [19, 6, 17],
  ];
  for (const [y, x0, x1] of rows) span(m, y, x0, x1, 'B');
  span(m, 16, 9, 14, 'L'); span(m, 17, 8, 15, 'L'); span(m, 18, 8, 15, 'L'); span(m, 19, 9, 14, 'L');
}
function templateMatrix(kind: string): Grid {
  const m: Grid = Array.from({ length: 24 }, () => Array(24).fill(null));
  if (kind === 'blank') return m;
  if (kind === 'tall') {
    const rows: [number, number, number][] = [
      [4, 8, 15], [5, 6, 17], [6, 5, 18], [7, 4, 19], [8, 4, 19], [9, 4, 19], [10, 4, 19],
      [11, 4, 19], [12, 4, 19], [13, 4, 19], [14, 4, 19], [15, 4, 19], [16, 4, 19],
      [17, 5, 18], [18, 6, 17], [19, 7, 16],
    ];
    for (const [y, x0, x1] of rows) span(m, y, x0, x1, 'B');
    span(m, 12, 8, 15, 'L');
    for (let y = 13; y <= 16; y++) span(m, y, 7, 16, 'L');
    span(m, 17, 8, 15, 'L'); span(m, 18, 9, 14, 'L'); span(m, 19, 10, 13, 'L');
    return m;
  }
  if (kind === 'square') {
    rect(m, 11, 12, 3, 6, 'A');
    span(m, 2, 11, 12, 'Y'); span(m, 1, 11, 12, 'Y');
    rect(m, 4, 19, 7, 19, 'B');
    m[7][4] = null; m[7][19] = null; m[19][4] = null; m[19][19] = null;
    span(m, 17, 9, 14, 'L'); span(m, 18, 8, 15, 'L'); span(m, 19, 9, 14, 'L');
    return m;
  }
  blobBody(m);
  if (kind === 'bunny') {
    symRect(m, 5, 8, 1, 7, 'B');
    symRect(m, 6, 6, 2, 5, 'A');
  } else if (kind === 'cat') {
    const earRows: [number, number, number][] = [[2, 5, 5], [3, 4, 6], [4, 3, 7], [5, 3, 8], [6, 3, 9]];
    for (const [y, x0, x1] of earRows) { span(m, y, x0, x1, 'B'); span(m, y, 23 - x1, 23 - x0, 'B'); }
    span(m, 4, 5, 6, 'A'); span(m, 4, 17, 18, 'A'); span(m, 5, 5, 6, 'A'); span(m, 5, 17, 18, 'A');
  }
  return m;
}
function matrixToOverrides(m: Grid): PixelOverrides {
  const out: PixelOverrides = {};
  m.forEach((row, y) => row.forEach((t, x) => { if (t) out[`${x},${y}`] = t; }));
  return out;
}
function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'pet';
}

interface CharacterStudioProps {
  pets: PetSpec[];
  allActions: ActionDef[];
  onCreate: (species: CustomSpeciesDef, pet: PetSpec) => string[];
}

const inputCls = 'w-full rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-sm font-semibold';
const labelCls = 'block text-[11px] font-black uppercase tracking-wider text-ink-soft mb-1';

function RangeRow({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}: {value}</span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#FF5D8F]" />
    </label>
  );
}

export function CharacterStudio({ pets, allActions, onCreate }: CharacterStudioProps) {
  const [grid, setGrid] = useState<PixelOverrides | undefined>(() => matrixToOverrides(templateMatrix('blob')));
  const [name, setName] = useState('Buddy');
  const [speciesLabel, setSpeciesLabel] = useState('');
  const [title, setTitle] = useState('The Painted Pal');
  const [bio, setBio] = useState('Born on a blank canvas and still deciding its favourite colour.');
  const [traitsText, setTraitsText] = useState('Curious, Painted, Brand New');
  const [personalityId, setPersonalityId] = useState('sweetheart');
  const [accessory, setAccessory] = useState<AccessoryId>('none');
  const [palette, setPalette] = useState<PetPalette>({ body: '#FFB3C7', belly: '#FFF6F0', accent: '#FF5D8F', cheek: '#FF7A9E' });
  const [eyeC0, setEyeC0] = useState(8);
  const [eyeY, setEyeY] = useState(11);
  const [limbs, setLimbs] = useState<CustomSpeciesDef['limbs']>('arms+legs');
  const [defaultMouth, setDefaultMouth] = useState<MouthStyle>('smile');
  const [floating, setFloating] = useState(false);
  const [canvasMode, setCanvasMode] = useState<'body' | 'face'>('body');
  const [autoFace, setAutoFace] = useState(true);
  const [autoOutline, setAutoOutline] = useState(true);
  const [showGuides, setShowGuides] = useState(true);
  const [faceEdits, setFaceEdits] = useState<PixelOverrides | undefined>(undefined);
  const [stats, setStats] = useState({ energy: 60, focus: 50, chaos: 40, charm: 85 });
  const [idleQuote, setIdleQuote] = useState('hi! i am brand new!');
  const [petQuote, setPetQuote] = useState('hehe, that tickles!');
  const [feedQuote, setFeedQuote] = useState('yum yum!');
  const [previewActionId, setPreviewActionId] = useState('idle');
  const [facing, setFacing] = useState<1 | -1>(1);
  const [error, setError] = useState<string | null>(null);

  const rows = useMemo(() => {
    const g: string[][] = Array.from({ length: 24 }, () => Array(24).fill('.'));
    for (const [key, tok] of Object.entries(grid ?? {})) {
      const [xs, ys] = key.split(',').map(Number);
      if (xs >= 0 && xs < 24 && ys >= 0 && ys < 24 && tok.length === 1) g[ys][xs] = tok;
    }
    let last = 23;
    while (last > 0 && g[last].every((c) => c === '.')) last--;
    return g.slice(0, last + 1).map((r) => r.join(''));
  }, [grid]);
  const paintedCount = Object.keys(grid ?? {}).length;

  const draftDef = useMemo<CustomSpeciesDef>(
    () => ({
      id: DRAFT_ID,
      label: speciesLabel.trim() || name.trim() || 'Draft',
      art: rows,
      eyeC0,
      eyeY,
      limbs,
      floating: floating || undefined,
      defaultMouth,
      face: autoFace ? undefined : false,
      autoOutline: autoOutline ? undefined : false,
    }),
    [rows, eyeC0, eyeY, limbs, floating, defaultMouth, autoFace, autoOutline, speciesLabel, name],
  );

  const [draftTick, setDraftTick] = useState(0);
  // Register the draft species so the live preview renders with the engine (face, outline, limbs).
  useEffect(() => {
    if (!validateSpecies(draftDef).length) {
      try { defineSpecies(draftDef); setDraftTick((t) => t + 1); } catch { /* invalid draft — preview falls back */ }
    }
  }, [draftDef]);
  useEffect(
    () => () => {
      if (getCustomSpecies().some((s) => s.id === DRAFT_ID)) removeSpecies(DRAFT_ID);
    },
    [],
  );

  // Base sprite WITH the auto face drawn — the "Face paint" canvas paints permanent edits over it.
  const faceBaseMatrix = useMemo<(string | null)[][]>(() => {
    try {
      if (getCustomSpecies().some((sp) => sp.id === DRAFT_ID)) {
        return getPetLocalBaseMatrix(DRAFT_ID, accessory, undefined, true);
      }
    } catch { /* fall through to blank */ }
    return BLANK_MATRIX;
  }, [draftDef, accessory, draftTick]);

  // Where the engine will draw eyes (red), blush (pink) and mouth (ink) on the body canvas.
  const faceGuides: CanvasOverlay[] = [
    { x: eyeC0, y: eyeY, w: 2, h: 3, stroke: '#E04543' },
    { x: 22 - eyeC0, y: eyeY, w: 2, h: 3, stroke: '#E04543' },
    { x: eyeC0 - 2, y: eyeY + 2, w: 2, h: 2, stroke: '#FF7A9E' },
    { x: 24 - eyeC0, y: eyeY + 2, w: 2, h: 2, stroke: '#FF7A9E' },
    { x: 9, y: 14, w: 6, h: 3, stroke: '#2A2433' },
  ];

  const previewPet: PetSpec = {
    id: 'studio-preview',
    species: DRAFT_ID,
    name: name.trim() || 'Preview',
    title,
    bio,
    traits: [],
    stats,
    palette,
    accessory,
    personalityId,
    quotes: [idleQuote || 'hi!'],
    petQuotes: [petQuote || 'hehe!'],
    feedQuotes: [feedQuote || 'yum!'],
    onPetAction: 'happy',
    onFeedAction: 'eat',
    pixelEdits: faceEdits && Object.keys(faceEdits).length ? faceEdits : undefined,
  };
  const previewAction = allActions.find((a) => a.id === previewActionId) ?? allActions[0];

  const buildFinal = (): { speciesDef: CustomSpeciesDef; pet: PetSpec; errors: string[] } => {
    const errors: string[] = [];
    if (!name.trim()) errors.push('Give your pet a name first.');
    if (paintedCount === 0) errors.push('Paint at least a few pixels of body first (token B).');
    let petId = slugify(name);
    let n = 2;
    while (pets.some((p) => p.id === petId)) { petId = `${slugify(name)}-${n}`; n++; }
    let speciesId = `${petId}-sprite`;
    let m = 2;
    while (SPECIES_META[speciesId] || getCustomSpecies().some((s) => s.id === speciesId)) { speciesId = `${petId}-sprite-${m}`; m++; }
    const speciesDef: CustomSpeciesDef = { ...draftDef, id: speciesId, label: speciesLabel.trim() || name.trim() || petId };
    errors.push(...validateSpecies(speciesDef));
    const traits = traitsText.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 3);
    const pet: PetSpec = {
      ...previewPet,
      id: petId,
      species: speciesId,
      name: name.trim().slice(0, 24),
      traits: traits.length ? traits : ['Curious'],
      bio: bio.trim(),
      quotes: [(idleQuote.trim() || 'hi! i am new!').slice(0, 60)],
      petQuotes: [(petQuote.trim() || 'hehe!').slice(0, 60)],
      feedQuotes: [(feedQuote.trim() || 'yum!').slice(0, 60)],
    };
    return { speciesDef, pet, errors };
  };

  const handleSave = () => {
    const { speciesDef, pet, errors } = buildFinal();
    if (errors.length) { setError(errors.join(' ')); return; }
    const errs = onCreate(speciesDef, pet);
    if (errs.length) setError(errs.join(' '));
  };

  const handleCodexDownload = async () => {
    const { speciesDef, pet, errors } = buildFinal();
    if (errors.length) { setError(errors.join(' ')); return; }
    setError(null);
    playSfx('click');
    try {
      defineSpecies(speciesDef);
      await downloadCodexPetPack(pet, allActions);
    } catch { /* download failed silently; preview remains */ }
  };

  const handleDownload = () => {
    const { speciesDef, pet, errors } = buildFinal();
    if (errors.length) { setError(errors.join(' ')); return; }
    setError(null);
    playSfx('click');
    downloadJSON({ app: 'bitbuddy', version: 2, species: [speciesDef], pets: [pet] }, `${pet.id}-pack.json`);
  };

  const applyTemplate = (kind: string) => {
    playSfx('click');
    setCanvasMode('body');
    setGrid(matrixToOverrides(templateMatrix(kind)));
  };

  return (
    <div className="space-y-6">
      <div className="pixel-card p-5">
        <h2 className="font-pixel text-2xl font-bold flex items-center gap-2">
          <Brush size={24} /> Character Studio
        </h2>
        <p className="text-sm text-ink-soft mt-2 max-w-3xl leading-relaxed">
          Paint a brand-new buddy from scratch — like MS Paint, but for 24×24 pixel pets. <b>1.</b> Pick a template or
          start blank and paint the body. The engine draws eyes, mouth, blush, outline and animated arms/feet for
          you — but every part is adjustable: move/reshape the auto face, switch it (or the outline) off and paint
          your own, or overstrike it pixel-by-pixel in the <b>Face paint</b> canvas. <b>2.</b> Tune face, limbs and colours while watching the live preview.{' '}
          <b>3.</b> Name it and hit <b>Save</b> — it joins the Gallery instantly and is remembered between visits, or
          download it as a JSON pack to share/import anywhere. (Already have a pet? The <b>Customize</b> tab repaints
          existing pets.)
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] items-start">
        {/* Canvas */}
        <section className="pixel-card p-5">
          <div className="flex flex-wrap items-center gap-1.5 mb-4">
            <span className="text-[11px] font-black uppercase tracking-wider text-ink-soft mr-1">Start from:</span>
            {([['blob', 'Blob'], ['bunny', 'Bunny ears'], ['cat', 'Cat ears'], ['square', 'Bot square'], ['tall', 'Penguin tall'], ['blank', 'Blank']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => applyTemplate(id)} className="pixel-btn px-2.5 py-1 text-xs font-bold bg-white">
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => { playSfx('click'); if (canvasMode === 'body') setGrid(undefined); else setFaceEdits(undefined); }}
              className="pixel-btn px-2.5 py-1 text-xs font-bold bg-[#FF8FA3] text-white inline-flex items-center gap-1 ml-auto"
            >
              <Trash2 size={13} /> {canvasMode === 'body' ? 'Clear body' : 'Clear face paint'}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-ink-soft mr-1">Canvas:</span>
            <button type="button" onClick={() => { playSfx('click'); setCanvasMode('body'); }} className={`pixel-btn px-3 py-1 text-xs font-bold ${canvasMode === 'body' ? 'bg-pinky text-white' : 'bg-white'}`}>
              Body art
            </button>
            <button type="button" onClick={() => { playSfx('click'); setCanvasMode('face'); }} className={`pixel-btn px-3 py-1 text-xs font-bold ${canvasMode === 'face' ? 'bg-pinky text-white' : 'bg-white'}`}>
              Face paint
            </button>
            <span className="text-[11px] font-semibold text-ink-soft">
              {canvasMode === 'body'
                ? 'The dashed guides show where the auto eyes (red), blush (pink) and mouth (ink) will land.'
                : 'Paint straight over the auto face — your pixels always win, in every action.'}
            </span>
          </div>
          {canvasMode === 'body' ? (
            <PixelEditor
              palette={palette}
              baseMatrix={BLANK_MATRIX}
              value={grid}
              onChange={setGrid}
              title="Canvas — paint the body"
              hint="Brush, eraser, bucket fill and pipette below the canvas. Mirror paints both sides at once (great for symmetric sprites). Undo/redo included. Token colours follow your palette on the right."
              overlays={showGuides && autoFace ? faceGuides : undefined}
            />
          ) : (
            <PixelEditor
              palette={palette}
              baseMatrix={faceBaseMatrix}
              value={faceEdits}
              onChange={setFaceEdits}
              title="Face paint — redraw eyes, mouth & blush"
              hint="This canvas already shows your body with the auto face. Paint with Eye ink (E) / Outline (O) to draw your own bigger, sleepy, starry or wonky eyes; paint Body (B) over a pixel to erase part of the auto face; use the eraser to restore it. Edits stick in every action."
            />
          )}
          <p className="text-[11px] font-semibold text-ink-soft mt-3">
            {canvasMode === 'body'
              ? `${paintedCount} body pixels painted · B/D/H/L/A/C come from your palette settings; E, W, Y, R, T, P, F, N… are fixed colours.`
              : `${Object.keys(faceEdits ?? {}).length} face pixels painted over the auto face · these ride on top in every animation frame.`}
          </p>
        </section>

        {/* Right column */}
        <div className="space-y-5">
          <section className="pixel-card overflow-hidden">
            <div
              className="flex items-center justify-center border-b-2 border-ink py-4"
              style={{ background: `radial-gradient(circle at 50% 82%, ${palette.belly} 0%, ${palette.body}55 80%), ${palette.belly}` }}
            >
              <PetSprite key={rows.join('\n')} pet={previewPet} action={previewAction} size={168} facing={facing} />
            </div>
            <div className="flex items-center gap-2 p-3">
              <select aria-label="Preview action" value={previewAction.id} onChange={(e) => setPreviewActionId(e.target.value)} className={inputCls}>
                {allActions.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
              <button
                type="button"
                title="Flip preview"
                onClick={() => { playSfx('click'); setFacing((f) => (f === 1 ? -1 : 1)); }}
                className="pixel-btn px-2.5 py-2 bg-white shrink-0"
              >
                <FlipHorizontal size={16} />
              </button>
            </div>
            <p className="px-3 pb-3 text-[11px] font-semibold text-ink-soft -mt-1">Live preview with the real engine — outline, face and limbs included.</p>
          </section>

          <section className="pixel-card p-4 space-y-3">
            <h3 className="font-pixel text-lg font-bold">Face &amp; body</h3>
            <RangeRow label="Eyes — left column (eyeC0)" value={eyeC0} min={4} max={11} onChange={setEyeC0} />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-ink-soft">Eye spacing:</span>
              {([['Wide', 6], ['Normal', 8], ['Close', 10]] as const).map(([label, v]) => (
                <button key={label} type="button" onClick={() => { playSfx('click'); setEyeC0(v); }} className={`pixel-btn px-2 py-1 text-xs font-bold ${eyeC0 === v ? 'bg-pinky text-white' : 'bg-white'}`}>{label}</button>
              ))}
            </div>
            <RangeRow label="Eyes — top row (eyeY)" value={eyeY} min={5} max={16} onChange={setEyeY} />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-ink-soft">Eye height:</span>
              {([['High', 9], ['Normal', 11], ['Low', 13]] as const).map(([label, v]) => (
                <button key={label} type="button" onClick={() => { playSfx('click'); setEyeY(v); }} className={`pixel-btn px-2 py-1 text-xs font-bold ${eyeY === v ? 'bg-pinky text-white' : 'bg-white'}`}>{label}</button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
              <input type="checkbox" checked={autoFace} onChange={(e) => setAutoFace(e.target.checked)} className="size-4 accent-[#FF5D8F]" />
              Auto face (eyes · mouth · blush)
            </label>
            {!autoFace && (
              <p className="text-[11px] font-semibold leading-relaxed text-ink-soft -mt-1">
                Auto face is off — paint the eyes and mouth yourself, either directly in the Body art or over the bare body in Face paint.
              </p>
            )}
            <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
              <input type="checkbox" checked={autoOutline} onChange={(e) => setAutoOutline(e.target.checked)} className="size-4 accent-[#FF5D8F]" />
              Auto outline around the body
            </label>
            <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
              <input type="checkbox" checked={showGuides} onChange={(e) => setShowGuides(e.target.checked)} className="size-4 accent-[#FF5D8F]" />
              Show face guides on the Body canvas
            </label>
            <div>
              <label className={labelCls} htmlFor="studio-limbs">Animated limbs</label>
              <select id="studio-limbs" value={limbs} onChange={(e) => setLimbs(e.target.value as CustomSpeciesDef['limbs'])} className={inputCls}>
                <option value="arms+legs">Arms + legs</option>
                <option value="legs">Legs only (wings in art)</option>
                <option value="arms">Arms only</option>
                <option value="none">None (in art)</option>
              </select>
              <p className="text-[11px] font-semibold text-ink-soft mt-1">
                Animated limbs are drawn in your Body colour and move with every action. Pick “None” to paint your own arms/feet/wings into the body art.
              </p>
            </div>
            <div>
              <label className={labelCls} htmlFor="studio-mouth">Default mouth</label>
              <select id="studio-mouth" value={defaultMouth} disabled={!autoFace} onChange={(e) => setDefaultMouth(e.target.value as MouthStyle)} className={`${inputCls} ${autoFace ? '' : 'opacity-40'}`}>
                {(['smile', 'cat', 'open', 'o', 'sad', 'flat', 'yum'] as MouthStyle[]).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
              <input type="checkbox" checked={floating} onChange={(e) => setFloating(e.target.checked)} className="size-4 accent-[#FF5D8F]" />
              Floating (hovers &amp; bobs like a ghost)
            </label>
            <div>
              <label className={labelCls} htmlFor="studio-species-label">Species label</label>
              <input id="studio-species-label" value={speciesLabel} onChange={(e) => setSpeciesLabel(e.target.value)} placeholder={name.trim() || 'My Sprite'} className={inputCls} />
            </div>
          </section>

          <section className="pixel-card p-4 space-y-3">
            <h3 className="font-pixel text-lg font-bold">Pet details</h3>
            <div>
              <label className={labelCls} htmlFor="studio-name">Name *</label>
              <input id="studio-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="studio-title">Title</label>
              <input id="studio-title" value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="studio-bio">Bio</label>
              <textarea id="studio-bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={2} className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="studio-traits">Traits (comma separated)</label>
              <input id="studio-traits" value={traitsText} onChange={(e) => setTraitsText(e.target.value)} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelCls} htmlFor="studio-personality">Personality</label>
                <select id="studio-personality" value={personalityId} onChange={(e) => setPersonalityId(e.target.value)} className={inputCls}>
                  {['sweetheart', 'chaotic', 'sleepy', 'shy', 'workaholic', 'sassy'].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor="studio-accessory">Accessory</label>
                <select id="studio-accessory" value={accessory} onChange={(e) => setAccessory(e.target.value as AccessoryId)} className={inputCls}>
                  {(['none', 'bow', 'crown', 'halo', 'glasses', 'flower'] as AccessoryId[]).map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls} htmlFor="studio-quote">Idle quote</label>
              <input id="studio-quote" value={idleQuote} onChange={(e) => setIdleQuote(e.target.value)} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelCls} htmlFor="studio-petquote">When booped</label>
                <input id="studio-petquote" value={petQuote} onChange={(e) => setPetQuote(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="studio-feedquote">When fed</label>
                <input id="studio-feedquote" value={feedQuote} onChange={(e) => setFeedQuote(e.target.value)} className={inputCls} />
              </div>
            </div>
          </section>

          <section className="pixel-card p-4 space-y-3">
            <h3 className="font-pixel text-lg font-bold">Colours &amp; stats</h3>
            <div className="flex flex-wrap gap-1.5">
              {PALETTE_THEMES.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  title={t.name}
                  onClick={() => { playSfx('click'); setPalette({ body: t.body, belly: t.belly, accent: t.accent, cheek: t.cheek }); }}
                  className="rounded-lg border-2 border-ink bg-white p-1 hover:-translate-y-0.5 transition"
                >
                  <span className="flex">
                    {[t.body, t.belly, t.accent, t.cheek].map((c, index) => (
                      <span key={`${index}-${c}`} className="size-4 border border-ink/30" style={{ backgroundColor: c }} />
                    ))}
                  </span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {([['body', 'Body (B)'], ['belly', 'Belly (L)'], ['accent', 'Accent (A)'], ['cheek', 'Cheek (C)']] as [keyof PetPalette, string][]).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 rounded-lg border-2 border-ink/30 bg-white px-2 py-1.5 cursor-pointer">
                  <input
                    type="color"
                    value={palette[key]}
                    onChange={(e) => setPalette((p) => ({ ...p, [key]: e.target.value.toUpperCase() }))}
                    className="size-8 shrink-0 cursor-pointer rounded border border-ink/30 bg-transparent"
                  />
                  <span className="leading-tight">
                    <span className="block text-[10px] font-black uppercase text-ink-soft">{label}</span>
                    <span className="font-mono text-[11px] font-bold">{palette[key]}</span>
                  </span>
                </label>
              ))}
            </div>
            <RangeRow label="Energy" value={stats.energy} min={0} max={100} onChange={(v) => setStats((s) => ({ ...s, energy: v }))} />
            <RangeRow label="Focus" value={stats.focus} min={0} max={100} onChange={(v) => setStats((s) => ({ ...s, focus: v }))} />
            <RangeRow label="Chaos" value={stats.chaos} min={0} max={100} onChange={(v) => setStats((s) => ({ ...s, chaos: v }))} />
            <RangeRow label="Charm" value={stats.charm} min={0} max={100} onChange={(v) => setStats((s) => ({ ...s, charm: v }))} />
          </section>
        </div>
      </div>

      <section className="pixel-card p-4">
        {error && <p className="mb-3 rounded-lg border-2 border-ink bg-[#FFD6DE] px-3 py-2 text-sm font-bold">{error}</p>}
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={handleSave} className="pixel-btn inline-flex items-center gap-2 px-5 py-2.5 font-pixel text-lg bg-minty">
            <Save size={19} strokeWidth={2.5} /> Save pet to Gallery
          </button>
          <button type="button" onClick={handleDownload} className="pixel-btn inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold bg-white">
            <Download size={16} /> Download pack JSON
          </button>
          <button type="button" onClick={() => void handleCodexDownload()} className="pixel-btn inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold bg-[#E4F1FF]" title="ZIP with pet.json + spritesheet.webp for Codex desktop (~/.codex/pets/<id>/); atlas v2 8×11 with idle/run/wave/jump/failed/waiting/work/review + 16 look directions">
            <Package size={16} /> Codex pet pack
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
            <Sparkles size={14} className="text-pinky" />
            Saved pets persist automatically — find them in the Gallery roster, then use the house button to move them into the Habitat.
          </span>
        </div>
      </section>
    </div>
  );
}
