import { createAgentRuntime } from '../agent/runtime';
import { connectAgentSession } from '../agent/connection';
import { createEnvironment } from '../environment/dom';
/**
 * PixelPet — framework-free bundle of the BitBuddy pet engine.
 *
 *   <script src="https://legionir.github.io/pixel-pet/lib/pixel-pet.umd.js"></script>
 *   <div id="pet"></div>
 *   <script>
 *     const player = PixelPet.mount('#pet', { pet: 'biscuit', action: 'happy', size: 160 });
 *     player.setAction('dance');
 *   </script>
 *
 * Full guide for humans and AI agents: docs/AGENT_GUIDE.md in the repository.
 */
import type {
  AccessoryId,
  ActionDef,
  CustomSpeciesDef,
  FrameSpec,
  PetPack,
  PetSpec,
  PixelArtFrame,
  PixelAnimation,
  AnimationSource,
} from '../pets/types';
import { BUILTIN_ACTIONS, ACTION_TEMPLATES, makeFrame } from '../pets/actions';
import { DEFAULT_PETS, PERSONALITIES, chooseAutonomousAction, quoteFor, getRosterIdleAction } from '../pets/pets';
import { NEED_EFFECTS, defaultNeeds, tickNeeds, moodLabel } from '../pets/needs';
import {
  ACCESSORY_LIST,
  BUILTIN_SPECIES,
  SPECIES_META,
  VIEWBOX_HEIGHT,
  VIEWBOX_Y_MIN,
  defineSpecies,
  getCustomSpecies,
  matrixToPaths,
  getSpriteGeometry,
  spritePresentation,
  removeSpecies,
  renderPetMatrix,
  resolveSpeciesAction,
  getSpeciesAnimationIds,
  getSpeciesPreviewAction,
  getSpeciesActionInfo,
  validateSpecies,
} from '../pets/sprites';
import { buildTokenMap, resolveColor, FIXED_TOKENS, PALETTE_THEMES } from '../pets/color';
import { CATALOG_PETS, CATALOG_ACTIONS, registerCatalogSpecies } from '../pets/catalog';

export type { AccessoryId, ActionDef, CustomSpeciesDef, FrameSpec, PetPack, PetSpec, PixelArtFrame, PixelAnimation, AnimationSource };

export const VERSION = '2.2.0';

export {
  BUILTIN_ACTIONS,
  ACTION_TEMPLATES,
  DEFAULT_PETS,
  PERSONALITIES,
  NEED_EFFECTS,
  ACCESSORY_LIST,
  BUILTIN_SPECIES,
  SPECIES_META,
  FIXED_TOKENS,
  PALETTE_THEMES,
  makeFrame,
  defineSpecies,
  validateSpecies,
  getCustomSpecies,
  removeSpecies,
  renderPetMatrix,
  resolveSpeciesAction,
  getSpeciesAnimationIds,
  getSpeciesPreviewAction,
  getSpeciesActionInfo,
  matrixToPaths,
  getSpriteGeometry,
  spritePresentation,
  buildTokenMap,
  resolveColor,
  chooseAutonomousAction,
  getRosterIdleAction,
  quoteFor,
  defaultNeeds,
  tickNeeds,
  moodLabel,
};

/* ------------------------------ registries ------------------------------- */

registerCatalogSpecies();

const extraPets = new Map<string, PetSpec>();
const extraActions = new Map<string, ActionDef>();

export function listPets(): PetSpec[] {
  const out = CATALOG_PETS.filter((p) => !extraPets.has(p.id));
  return [...out, ...extraPets.values()];
}

export function listActions(): ActionDef[] {
  return [...BUILTIN_ACTIONS, ...CATALOG_ACTIONS].filter((a) => !extraActions.has(a.id)).concat([...extraActions.values()]);
}

export function getPet(id: string): PetSpec | undefined {
  return extraPets.get(id) ?? CATALOG_PETS.find((p) => p.id === id);
}

export function getAction(id: string): ActionDef | undefined {
  return extraActions.get(id) ?? BUILTIN_ACTIONS.find((a) => a.id === id) ?? CATALOG_ACTIONS.find((a) => a.id === id);
}

/** Build a complete PetSpec from a partial one (missing fields get friendly defaults). */
export function createPet(partial: Partial<PetSpec> & { id: string }): PetSpec {
  const base = DEFAULT_PETS[0];
  return {
    ...base,
    title: 'The New Friend',
    bio: '',
    traits: ['Curious'],
    quotes: ['hi!'],
    petQuotes: ['hehe!'],
    feedQuotes: ['yum!'],
    accessory: 'none',
    personalityId: 'sweetheart',
    onPetAction: 'happy',
    onFeedAction: 'eat',
    pixelEdits: undefined,
    actionQuotes: undefined,
    ...partial,
    name: partial.name ?? partial.id,
    species: partial.species ?? 'mochi',
    palette: { ...base.palette, ...(partial.palette ?? {}) },
    stats: { ...base.stats, ...(partial.stats ?? {}) },
  };
}

/** Register a pet so mount() and listPets() can find it by id. */
export function definePet(partial: Partial<PetSpec> & { id: string }): PetSpec {
  const pet = createPet(partial);
  extraPets.set(pet.id, pet);
  return pet;
}

/** Build a complete ActionDef (frames get ids and defaults). */
export function createAction(partial: Partial<ActionDef> & { id: string; frames: Partial<FrameSpec>[] }): ActionDef {
  return {
    name: partial.name ?? partial.id,
    icon: partial.icon ?? 'star',
    category: partial.category ?? 'custom',
    description: partial.description ?? '',
    fps: Math.max(1, Math.min(16, partial.fps ?? 6)),
    loop: partial.loop ?? true,
    moveSpeed: Math.max(0, Math.min(36, partial.moveSpeed ?? 0)),
    id: partial.id,
    frames: partial.frames.map((f, i) => makeFrame({ ...f, id: f.id ?? `${partial.id}-${i + 1}` })),
  };
}

export function defineAction(partial: Partial<ActionDef> & { id: string; frames: Partial<FrameSpec>[] }): ActionDef {
  const a = createAction(partial);
  extraActions.set(a.id, a);
  return a;
}

/** Load a pack ({ species, pets, customActions }) — the same JSON the app's Code / Export uses. */
export function loadPack(pack: PetPack): { species: number; pets: number; actions: number; errors: string[] } {
  const errors: string[] = [];
  let species = 0;
  for (const sp of pack.species ?? []) {
    const errs = validateSpecies(sp);
    if (errs.length) errors.push(`species ${sp?.id}: ${errs.join(', ')}`);
    else {
      defineSpecies(sp);
      species++;
    }
  }
  let pets = 0;
  for (const p of pack.pets ?? []) {
    if (!p || typeof p.id !== 'string') {
      errors.push('pet without id');
      continue;
    }
    if (p.species && !SPECIES_META[p.species]) errors.push(`pet ${p.id}: unknown species "${p.species}" (falls back to mochi)`);
    definePet(p as PetSpec);
    pets++;
  }
  let actions = 0;
  for (const a of pack.customActions ?? []) {
    if (!a || typeof a.id !== 'string' || !Array.isArray(a.frames) || !a.frames.length) {
      errors.push(`action ${a?.id ?? '?'}: needs id and frames`);
      continue;
    }
    defineAction(a as ActionDef);
    actions++;
  }
  return { species, pets, actions, errors };
}

/* -------------------------------- render --------------------------------- */

export interface RenderOpts {
  /** Width in CSS px (height = size * 27/24). Default 120. */
  size?: number;
  /** World direction: 1 = right (default), -1 = left; source art orientation is respected. */
  facing?: 1 | -1;
  shadow?: boolean;
  blink?: boolean;
  /** Shift the eyes by these pixels (e.g. for look-direction frames). */
  eyeLook?: { dx: number; dy: number };
}

function resolvePet(p: PetSpec | string): PetSpec {
  if (typeof p !== 'string') return p;
  const found = getPet(p);
  if (!found) throw new Error(`Unknown pet "${p}". Known: ${listPets().map((x) => x.id).join(', ')}`);
  return found;
}

function resolveAction(a: ActionDef | string): ActionDef {
  if (typeof a !== 'string') return a;
  return getAction(a) ?? BUILTIN_ACTIONS[0];
}

/** Render one frame to an SVG string. */
export function renderSVG(pet: PetSpec | string, action: ActionDef | string = 'idle', frameIndex = 0, opts: RenderOpts = {}): string {
  const p = resolvePet(pet);
  const a = resolveSpeciesAction(p.species, resolveAction(action));
  const frames = a.frames.length ? a.frames : [makeFrame()];
  const idx = a.loop ? ((frameIndex % frames.length) + frames.length) % frames.length : Math.max(0, Math.min(frames.length - 1, frameIndex));
  const matrix = renderPetMatrix(p.species, p.accessory, p.pixelEdits, frames[idx], idx, frameIndex, { blink: opts.blink, eyeLook: opts.eyeLook });
  const paths = matrixToPaths(matrix, p.palette, VIEWBOX_Y_MIN);
  const size = opts.size ?? 120;
  const h = (size * VIEWBOX_HEIGHT) / 24;
  const presentation = spritePresentation(p.species, opts.facing ?? 1);
  const flip = ` transform="translate(0 ${presentation.groundOffsetY})${presentation.flip ? ' translate(24,0) scale(-1,1)' : ''}"`;
  const shadow = opts.shadow === false ? '' : '<rect x="5" y="22" width="14" height="1" fill="rgba(42,36,51,0.17)"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${h}" viewBox="0 ${VIEWBOX_Y_MIN} 24 ${VIEWBOX_HEIGHT}" shape-rendering="crispEdges" style="overflow:visible">${shadow}<g${flip}>${paths
    .map((x) => `<path d="${x.d}" fill="${x.color}"/>`)
    .join('')}</g></svg>`;
}

/** Draw one frame onto a 2D canvas at (x, y) with an integer pixel scale. */
export function renderToCanvas(
  ctx: CanvasRenderingContext2D,
  pet: PetSpec | string,
  action: ActionDef | string = 'idle',
  frameIndex = 0,
  opts: { x?: number; y?: number; scale?: number; facing?: 1 | -1; eyeLook?: { dx: number; dy: number } } = {},
) {
  const p = resolvePet(pet);
  const a = resolveSpeciesAction(p.species, resolveAction(action));
  const frames = a.frames.length ? a.frames : [makeFrame()];
  const idx = a.loop ? ((frameIndex % frames.length) + frames.length) % frames.length : Math.max(0, Math.min(frames.length - 1, frameIndex));
  const matrix = renderPetMatrix(p.species, p.accessory, p.pixelEdits, frames[idx], idx, frameIndex, { eyeLook: opts.eyeLook });
  const map = buildTokenMap(p.palette);
  const presentation = spritePresentation(p.species, opts.facing ?? 1);
  const s = opts.scale ?? 4;
  const ox = opts.x ?? 0;
  const oy = opts.y ?? 0;
  matrix.forEach((row, r) =>
    row.forEach((tok, c) => {
      const col = resolveColor(tok, map);
      if (!col) return;
      const cx = presentation.flip ? 23 - c : c;
      ctx.fillStyle = col;
      ctx.fillRect(ox + cx * s, oy + (r + presentation.groundOffsetY) * s, s, s);
    }),
  );
}

/** Export every frame of an action as a horizontal PNG sprite strip (data URL). Browser only. */
export function spriteSheetDataURL(pet: PetSpec | string, action: ActionDef | string = 'idle', scale = 8): string {
  const a = resolveSpeciesAction(resolvePet(pet).species, resolveAction(action));
  const n = Math.max(1, a.frames.length);
  const canvas = document.createElement('canvas');
  canvas.width = 24 * scale * n;
  canvas.height = VIEWBOX_HEIGHT * scale;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < n; i++) renderToCanvas(ctx, pet, a, i, { x: i * 24 * scale, scale });
  return canvas.toDataURL('image/png');
}

/* -------------------------------- player --------------------------------- */

export interface Player {
  setAction(action: ActionDef | string): void;
  setPet(pet: PetSpec | string): void;
  setFacing(f: 1 | -1): void;
  play(): void;
  pause(): void;
  destroy(): void;
  readonly element: HTMLElement;
}

/** Mount an animated pet into an element (or CSS selector). */
export function mount(
  target: HTMLElement | string,
  opts: { pet: PetSpec | string; action?: ActionDef | string; size?: number; facing?: 1 | -1; shadow?: boolean },
): Player {
  const el = typeof target === 'string' ? (document.querySelector(target) as HTMLElement | null) : target;
  if (!el) throw new Error(`PixelPet.mount: element not found (${String(target)})`);
  let pet = resolvePet(opts.pet);
  let requestedAction = resolveAction(opts.action ?? 'idle');
  let action = resolveSpeciesAction(pet.species, requestedAction);
  let facing: 1 | -1 = opts.facing ?? 1;
  let tick = 0;
  let timer: number | null = null;

  const draw = () => {
    const blink = (tick / (action.fps || 6)) % 3.9 > 3.72;
    el.innerHTML = renderSVG(pet, action, tick, { size: opts.size, facing, shadow: opts.shadow, blink });
  };
  const start = () => {
    stop();
    timer = window.setInterval(() => {
      tick++;
      draw();
    }, Math.max(40, Math.round(1000 / (action.fps || 6))));
  };
  const stop = () => {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
  };
  draw();
  start();
  return {
    element: el,
    setAction(a) {
      requestedAction = resolveAction(a);
      action = resolveSpeciesAction(pet.species, requestedAction);
      tick = 0;
      draw();
      if (timer !== null) start();
    },
    setPet(p) {
      pet = resolvePet(p);
      action = resolveSpeciesAction(pet.species, requestedAction);
      tick = 0;
      draw();
      if (timer !== null) start();
    },
    setFacing(f) {
      facing = f;
      draw();
    },
    play: start,
    pause: stop,
    destroy() {
      stop();
      el.innerHTML = '';
    },
  };
}

/* ----------------------------- web component ------------------------------ */

/**
 * Register the `<pixel-pet>` custom element (idempotent; no-op outside browsers):
 *
 *   <pixel-pet pet="biscuit" action="dance" size="160"></pixel-pet>
 *   <pixel-pet pet="ember" action="happy" src="./my-pack.json" size="120"></pixel-pet>
 *
 * Attributes: pet (id, default "mochi"), action (default "idle"), size (px width,
 * default 120), facing ("-1" faces left), shadow ("false" hides the floor shadow),
 * static (render one frame instead of animating), frame (frame index for static),
 * src (URL of a pack JSON to loadPack() before rendering).
 * The element is also auto-registered when this module loads in a browser.
 */
export function definePixelPetElement(tagName = 'pixel-pet'): boolean {
  if (typeof customElements === 'undefined' || typeof HTMLElement === 'undefined') return false;
  if (customElements.get(tagName)) return true;

  class PixelPetElement extends HTMLElement {
    static observedAttributes = ['pet', 'action', 'size', 'facing', 'shadow', 'static', 'frame', 'src'];
    #host: HTMLDivElement;
    #player: Player | null = null;
    #loadedSrc = '';

    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      this.#host = document.createElement('div');
      this.#host.style.display = 'inline-block';
      this.#host.style.lineHeight = '0';
      root.appendChild(this.#host);
    }

    connectedCallback() {
      void this.#loadSrcIfNeeded();
      this.#render();
    }

    disconnectedCallback() {
      this.#player?.destroy();
      this.#player = null;
    }

    attributeChangedCallback(name: string) {
      if (!this.isConnected) return;
      if (name === 'src') void this.#loadSrcIfNeeded();
      this.#render();
    }

    async #loadSrcIfNeeded(): Promise<void> {
      const src = this.getAttribute('src');
      if (!src || src === this.#loadedSrc) return;
      this.#loadedSrc = src;
      try {
        const res = await fetch(src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        loadPack((await res.json()) as PetPack);
      } catch {
        this.#loadedSrc = '';
      }
      if (this.isConnected) this.#render();
    }

    #render() {
      const petAttr = this.getAttribute('pet') || 'mochi';
      const actionAttr = this.getAttribute('action') || 'idle';
      const size = Number(this.getAttribute('size')) || 120;
      const facing: 1 | -1 = this.getAttribute('facing') === '-1' ? -1 : 1;
      const shadow = this.getAttribute('shadow') !== 'false';
      try {
        this.#player?.destroy();
        this.#player = null;
        if (this.hasAttribute('static')) {
          const frame = Number(this.getAttribute('frame')) || 0;
          this.#host.innerHTML = renderSVG(petAttr, actionAttr, frame, { size, facing, shadow });
        } else {
          this.#player = mount(this.#host, { pet: petAttr, action: actionAttr, size, facing, shadow });
        }
      } catch {
        this.#host.textContent = `Unknown pet "${petAttr}"`;
        this.#host.style.lineHeight = 'normal';
      }
    }
  }

  customElements.define(tagName, PixelPetElement);
  return true;
}

// Auto-register in browsers (script-tag / bundler side effect); harmless elsewhere.
definePixelPetElement();

// Reusable, framework-free environment and deterministic physics APIs.
export { createEnvironment } from '../environment/dom';
export type { EnvironmentOptions, EnvironmentEvent, EnvironmentPetOptions, EnvironmentPet, PetEnvironment } from '../environment/dom';
export { createPhysicsWorld, WORLD_FLOOR } from '../environment/physics';
export type { Rect, PhysicsSurface, PhysicsBody, PhysicsOptions, PhysicsEvent, BodyPatch, PhysicsWorld } from '../environment/physics';

export { estimateReleaseVelocity, DEFAULT_THROW } from '../environment/velocity';
export type { MotionSample, ThrowOptions } from '../environment/velocity';
export type { PhysicsSettings } from '../environment/physics';

export type { PetNeeds, PetPalette, PetSpecies, PixelOverrides } from '../pets/types';


export { createAgentRuntime, connectAgentSession };
export type { AgentRuntime, AgentRuntimeOptions, AgentPresentation, AgentCue, AgentMove, Activity } from '../agent/runtime';
export type { AgentConnectionOptions } from '../agent/connection';

/** Ready-to-use local agent host; DOM/physics/player clocks stay in the browser. */
export function mountAgentHost(container: HTMLElement, options: { pet?: string; size?: number; onConnectionStatus?: (status: string) => void } = {}) {
  const size = options.size ?? 72;
  if (!Number.isFinite(size) || size < 24 || size > 240) throw new Error('Agent host size must be 24–240');
  if (options.pet && !getPet(options.pet)) throw new Error(`Unknown pet: ${options.pet}`);
  const anchor = container.ownerDocument.createElement('div');
  const sprite = container.ownerDocument.createElement('div');
  const bubble = container.ownerDocument.createElement('div');
  anchor.style.zIndex = '10';
  Object.assign(bubble.style, { position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)',
    width: 'min(220px, 65vw)', padding: '6px 10px', border: '2px solid #292333', borderRadius: '12px',
    background: '#fffdf8', color: '#292333', font: 'bold 13px/1.4 system-ui', textAlign: 'center', overflowWrap: 'anywhere', pointerEvents: 'none' });
  anchor.tabIndex=0; anchor.setAttribute('role','button'); anchor.setAttribute('aria-label','Agent pet: arrow keys walk, Space jumps');
  anchor.append(sprite,bubble); container.append(anchor);
  const player = mount(sprite, { pet: options.pet ?? listPets()[0].id, size });
  if (container.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) player.pause();
  const environment = createEnvironment(container, { collision: 'solid', wallRestitution: 0.5, restitution: 0.1, support: 'center' });
  const body = environment.addPet(anchor, { width:size,height:size*26/24,x:Math.min(80,Math.max(0,container.clientWidth-size)),y:60,
    onUpdate(state) {
      const width=Math.min(220,container.clientWidth-16);
      bubble.style.width=`${Math.max(1,width)}px`;
      const center=Math.max(width/2+8,Math.min(container.clientWidth-width/2-8,state.x+size/2));
      bubble.style.left=`${center-state.x}px`;
    },
  });
  let previous = { petId: '', action: '', facing: 1 as 1 | -1 };
  const runtime = createAgentRuntime({
    getPets: listPets, getActions: listActions, defaultPetId: options.pet,
    present(state) {
      if (state.petId !== previous.petId) player.setPet(state.petId);
      if (state.action !== previous.action || state.petId !== previous.petId) player.setAction(state.action);
      if (state.facing !== previous.facing) player.setFacing(state.facing);
      bubble.textContent = state.dialogue;
      bubble.style.display = state.dialogue ? 'block' : 'none';
      previous = state;
    },
    move(command) {
      switch(command.kind) {
        case 'walk': body.walk(command.speed!); break;
        case 'jump': return body.jump(command.speed);
        case 'stop': body.walk(0); break;
        case 'moveTo': body.moveTo(Math.min(Math.max(0,container.clientWidth-size),command.x!),Math.min(Math.max(0,container.clientHeight-size*26/24),command.y!)); break;
      }
      return true;
    },
    getPosition: () => body.getState(),
    getTargets() {
      const targets: Record<string,{x:number;y:number}> = Object.create(null);
      const stage = container.getBoundingClientRect();
      for (const el of container.querySelectorAll<HTMLElement>('[data-pet-target]')) {
        const name = el.dataset.petTarget;
        if (!name || !/^[a-z0-9_-]{1,80}$/.test(name)) continue;
        const rect=el.getBoundingClientRect();
        targets[name] = { x:rect.left-stage.left+rect.width/2-size/2-container.clientLeft,
          y:Math.max(0,rect.top-stage.top-size*26/24-container.clientTop-2) };
      }
      return targets;
    },
    loadPack(pack) { const result=loadPack(pack); previous={petId:'',action:'',facing:previous.facing}; return result; },
  });
  const keydown=(event: KeyboardEvent)=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();runtime.move({kind:'walk',speed:event.key==='ArrowLeft'?-100:100});}
    else if(event.key===' '){event.preventDefault();runtime.move({kind:'jump'});}
  };
  const keyup=(event: KeyboardEvent)=>{if(event.key.startsWith('Arrow'))runtime.move({kind:'stop'});};
  const blur=()=>runtime.move({kind:'stop'});
  anchor.addEventListener('keydown',keydown);anchor.addEventListener('keyup',keyup);anchor.addEventListener('blur',blur);
  let connection: ReturnType<typeof connectAgentSession> | undefined;
  let destroyed=false;
  let connectionVersion=0;
  return {
    runtime,
    connect(url: string, token: string, label = 'Agent companion') {
      if(destroyed)throw new Error('Agent host is destroyed');
      const version=++connectionVersion;
      connection?.disconnect();
      connection=connectAgentSession({url,token,label,runtime,onStatus:(status)=>{if(!destroyed && version===connectionVersion)options.onConnectionStatus?.(status);}});
    },
    disconnect() { ++connectionVersion; connection?.disconnect(); connection=undefined; options.onConnectionStatus?.('closed'); },
    destroy() { if(destroyed)return; destroyed=true;++connectionVersion;connection?.disconnect(); anchor.removeEventListener('keydown',keydown);anchor.removeEventListener('keyup',keyup);anchor.removeEventListener('blur',blur);runtime.destroy(); environment.destroy(); player.destroy(); anchor.remove(); destroyed=true; },
  };
}
