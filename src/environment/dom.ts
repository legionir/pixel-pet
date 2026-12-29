import { estimateReleaseVelocity, validateThrow, type ThrowOptions, type MotionSample } from './velocity';
import { createPhysicsWorld, type PhysicsBody, type PhysicsEvent, type PhysicsOptions, type BodyPatch, type PhysicsSettings } from './physics';

export interface EnvironmentEvent extends Omit<PhysicsEvent, 'type'> {
  type: PhysicsEvent['type'] | 'grab' | 'release' | 'throw';
  surface: HTMLElement | null;
  body: PhysicsBody;
}
export interface EnvironmentOptions extends Omit<PhysicsOptions, 'width' | 'height'> {
  /** Scoped to the container. Call refresh() or wait one frame after DOM changes. */
  surfaces?: string | Iterable<HTMLElement>;
  autoStart?: boolean;
  throwing?: Partial<ThrowOptions>;
  onEvent?: (event: EnvironmentEvent) => void;
}
export interface EnvironmentPetOptions {
  id?: string;
  x?: number;
  y?: number;
  width: number;
  height: number;
  draggable?: boolean;
  onUpdate?: (body: PhysicsBody) => void;
}
export interface EnvironmentPet {
  readonly id: string;
  getState(): PhysicsBody;
  moveTo(x: number, y: number): void;
  walk(speed: number): void;
  jump(speed?: number): boolean;
  impulse(vx: number, vy: number): void;
  destroy(): void;
}

/** DOM adapter for local axis-aligned solid DIVs or one-way platforms.
 * Pets must be direct children of a positioned container. No global handlers,
 * framework dependency, DOM reparenting, or ownership of animation players.
 */
export function createEnvironment(container: HTMLElement, options: EnvironmentOptions = {}) {
  const win = container.ownerDocument.defaultView;
  if (!win) throw new Error('Environment requires a browser document');
  let destroyed = false;
  let running = false;
  let frame = 0;
  let lastTime: number | null = null;
  let serial = 0;
  let source = typeof options.surfaces === 'string' || !options.surfaces ? options.surfaces ?? '[data-pet-surface]' : Array.from(options.surfaces);
  let throwing = validateThrow(options.throwing ?? {});
  const pets = new Map<string, { element: HTMLElement; update?: EnvironmentPetOptions['onUpdate']; cleanup: () => void }>();
  const surfaceIds = new WeakMap<HTMLElement, string>();
  let surfaceElements = new Map<string, HTMLElement>();
  const oldPosition = container.style.position;
  if (win.getComputedStyle(container).position === 'static' || !win.getComputedStyle(container).position) container.style.position = 'relative';
  const world = createPhysicsWorld({ ...options, width: Math.max(1, container.clientWidth), height: Math.max(1, container.clientHeight) });
  const assertLive = () => { if (destroyed) throw new Error('Environment is destroyed'); };
  const geometry = () => {
    const r = container.getBoundingClientRect();
    const sx = container.offsetWidth ? r.width / container.offsetWidth : 1;
    const sy = container.offsetHeight ? r.height / container.offsetHeight : 1;
    return { left: r.left + container.clientLeft * sx, top: r.top + container.clientTop * sy, sx: sx || 1, sy: sy || 1 };
  };
  const refresh = () => {
    assertLive();
    const g = geometry();
    world.setBounds(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
    const elements = typeof source === 'string' ? container.querySelectorAll<HTMLElement>(source) : source;
    surfaceElements = new Map();
    const surfaces = [];
    for (const el of elements) {
      if (el === container || !container.contains(el) || [...pets.values()].some((p) => p.element === el || p.element.contains(el))) continue;
      const r = el.getBoundingClientRect();
      const style = win.getComputedStyle(el);
      if (!r.width || !r.height || style.visibility === 'hidden' || style.display === 'none') continue;
      let id = surfaceIds.get(el);
      if (!id) { id = `surface-${++serial}`; surfaceIds.set(el, id); }
      surfaceElements.set(id, el);
      surfaces.push({ id, x: (r.left - g.left) / g.sx + container.scrollLeft,
        y: (r.top - g.top) / g.sy + container.scrollTop, width: r.width / g.sx, height: r.height / g.sy });
    }
    world.setSurfaces(surfaces);
  };
  const draw = () => {
    for (const [id, pet] of pets) {
      const b = world.getBody(id)!;
      pet.element.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
      pet.update?.(b);
    }
  };
  const step = (seconds: number) => {
    assertLive();
    refresh();
    const events = world.step(seconds);
    draw();
    for (const event of events) {
      const body = world.getBody(event.bodyId);
      if (body) options.onEvent?.({ ...event, body, surface: event.surfaceId ? surfaceElements.get(event.surfaceId) ?? null : null });
    }
    return events;
  };
  const tick = (time: number) => {
    if (!running) return;
    step(lastTime === null ? 0 : (time - lastTime) / 1000);
    lastTime = time;
    if (running) frame = win.requestAnimationFrame(tick);
  };
  const pause = () => { running = false; win.cancelAnimationFrame(frame); lastTime = null; };
  const start = () => { assertLive(); if (!running) { running = true; lastTime = null; frame = win.requestAnimationFrame(tick); } };
  const visibility = () => { lastTime = null; };
  container.ownerDocument.addEventListener('visibilitychange', visibility);
  const environment = {
    refresh,
    step,
    start,
    pause,
    configure(patch: Partial<PhysicsSettings>) { assertLive(); world.configure(patch); },
    getSettings() { return world.getSettings(); },
    setThrowing(patch: Partial<ThrowOptions>) { assertLive(); throwing = validateThrow({ ...throwing, ...patch }); },
    getThrowing() { return { ...throwing }; },
    setGravity(value: number) { assertLive(); world.setGravity(value); },
    setSurfaces(value: string | Iterable<HTMLElement>) { assertLive(); source = typeof value === 'string' ? value : Array.from(value); refresh(); },
    getSurface(id: string | null) { return id ? surfaceElements.get(id) ?? null : null; },
    addPet(element: HTMLElement, opts: EnvironmentPetOptions): EnvironmentPet {
      assertLive();
      if (element.parentElement !== container) throw new Error('Pet element must be a direct child of the environment container');
      if ([...pets.values()].some((p) => p.element === element)) throw new Error('Pet element is already attached');
      const id = opts.id ?? `pet-${++serial}`;
      const b = world.addBody({ id, x: opts.x ?? 0, y: opts.y ?? 0, width: opts.width, height: opts.height });
      const keys = ['position', 'left', 'top', 'width', 'height', 'transform', 'touchAction', 'userSelect'] as const;
      const old = keys.map((key) => element.style[key]);
      Object.assign(element.style, { position: 'absolute', left: '0', top: '0', width: `${b.width}px`, height: `${b.height}px`, touchAction: 'none', userSelect: 'none' });
      let pointer: number | null = null;
      let grab = { x: 0, y: 0 };
      let samples: MotionSample[] = [];
      const notify = (type: 'grab' | 'release' | 'throw') => {
        const body = world.getBody(id);
        if (!body) return;
        options.onEvent?.({ type, bodyId: id, surfaceId: body.surfaceId, surface: body.surfaceId ? surfaceElements.get(body.surfaceId) ?? null : null, body });
      };
      const sample = (time: number) => {
        const state = world.getBody(id)!;
        samples.push({ x: state.x, y: state.y, time });
        samples = samples.filter((p) => time - p.time <= 250);
      };
      const patch = (value: BodyPatch) => { assertLive(); world.setBody(id, value); draw(); };
      const point = (e: PointerEvent) => {
        const g = geometry();
        return { x: (e.clientX - g.left) / g.sx + container.scrollLeft, y: (e.clientY - g.top) / g.sy + container.scrollTop };
      };
      const down = (e: PointerEvent) => {
        if (pointer !== null || e.button !== 0 || e.isPrimary === false) return;
        e.preventDefault();
        const p = point(e); const state = world.getBody(id)!;
        pointer = e.pointerId; grab = { x: p.x - state.x, y: p.y - state.y };
        try { element.setPointerCapture(pointer); } catch { /* synthetic events */ }
        patch({ dragging: true, vx: 0, vy: 0, walkSpeed: null });
        samples = []; sample(e.timeStamp); notify('grab');
      };
      const move = (e: PointerEvent) => {
        if (e.pointerId !== pointer) return;
        e.preventDefault();
        const batch = e.getCoalescedEvents?.() ?? [];
        for (const event of batch.length ? batch : [e]) {
          const p = point(event);
          world.setBody(id, { x: p.x - grab.x, y: p.y - grab.y });
          step(0); sample(event.timeStamp);
        }
      };
      const up = (e: PointerEvent) => {
        if (e.pointerId !== pointer) return;
        const previous = pointer; pointer = null;
        try { element.releasePointerCapture(previous!); } catch { /* already released */ }
        const velocity = e.type === 'pointerup' ? estimateReleaseVelocity(samples, e.timeStamp, throwing) : { vx: 0, vy: 0 };
        patch({ dragging: false, ...velocity });
        notify('release');
        if (velocity.vx || velocity.vy) notify('throw');
        samples = [];
      };
      if (opts.draggable !== false) {
        element.addEventListener('pointerdown', down);
        element.addEventListener('pointermove', move);
        for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) element.addEventListener(name, up as EventListener);
      }
      pets.set(id, { element, update: opts.onUpdate, cleanup() {
        if (pointer !== null) { try { element.releasePointerCapture(pointer); } catch { /* detached */ } pointer = null; }
        element.removeEventListener('pointerdown', down);
        element.removeEventListener('pointermove', move);
        for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) element.removeEventListener(name, up as EventListener);
        keys.forEach((key, index) => { element.style[key] = old[index]; });
      } });
      draw();
      return {
        id,
        getState() { const state = world.getBody(id); if (!state) throw new Error('Pet is detached'); return state; },
        moveTo(x, y) { patch({ x, y, vx: 0, vy: 0, walkSpeed: null }); },
        walk(speed) { patch({ walkSpeed: speed, vx: speed }); },
        jump(speed = 620) {
          const state = world.getBody(id);
          if (!state?.grounded || state.dragging) return false;
          patch({ vy: -Math.abs(speed) }); return true;
        },
        impulse(vx, vy) { const state = world.getBody(id); if (!state) throw new Error('Pet is detached'); patch({ vx: state.vx + vx, vy: state.vy + vy, walkSpeed: null }); },
        destroy() { const pet = pets.get(id); if (!pet) return; pet.cleanup(); pets.delete(id); world.removeBody(id); },
      };
    },
    destroy() {
      if (destroyed) return;
      pause();
      for (const pet of pets.values()) pet.cleanup();
      pets.clear(); world.clear(); surfaceElements.clear();
      container.style.position = oldPosition;
      container.ownerDocument.removeEventListener('visibilitychange', visibility);
      destroyed = true;
    },
  };
  if (options.autoStart !== false) start();
  return environment;
}
export type PetEnvironment = ReturnType<typeof createEnvironment>;
