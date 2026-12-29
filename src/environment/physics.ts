/** Framework/DOM-free physics. Coordinates: CSS px, y down; time: seconds. */
export interface Rect { x: number; y: number; width: number; height: number }
export interface PhysicsSurface extends Rect { id: string }
export interface PhysicsBody extends Rect {
  id: string; vx: number; vy: number;
  grounded: boolean; surfaceId: string | null;
  dragging: boolean; walkSpeed: number | null;
}
export interface PhysicsOptions {
  width: number; height: number;
  gravity?: number;
  floor?: boolean;
  restitution?: number;
  wallRestitution?: number;
  friction?: number;
  airDrag?: number;
  maxFallSpeed?: number;
  /** Center support avoids balancing on invisible transparent sprite corners. */
  support?: 'center' | 'overlap';
  collision?: 'one-way' | 'solid';
}
export type PhysicsSettings = Required<Omit<PhysicsOptions, 'width' | 'height'>>;
export interface PhysicsEvent {
  type: 'land' | 'leave' | 'wall' | 'hit';
  bodyId: string; surfaceId: string | null;
}
export type BodyPatch = Partial<Pick<PhysicsBody, 'x' | 'y' | 'vx' | 'vy' | 'dragging' | 'walkSpeed'>>;
export const WORLD_FLOOR = '@floor';
const finite = (n: number, name: string) => {
  if (typeof n !== 'number' || !Number.isFinite(n)) throw new Error(`${name} must be finite`);
  return n;
};
const positive = (n: number, name: string) => {
  if (finite(n, name) <= 0) throw new Error(`${name} must be positive`);
  return n;
};
const intersects = (a: number, size: number, b: number, other: number) => a + size > b + 0.01 && a < b + other - 0.01;
function settings(input: Partial<PhysicsSettings>): PhysicsSettings {
  const value: PhysicsSettings = { gravity: 1500, floor: true, restitution: 0, wallRestitution: 0,
    friction: 9, airDrag: 0, maxFallSpeed: 1800, support: 'center', collision: 'one-way' };
  for (const key of Object.keys(value) as (keyof PhysicsSettings)[])
    if (input[key] !== undefined) Object.assign(value, { [key]: input[key] });
  for (const key of ['gravity', 'friction', 'airDrag', 'maxFallSpeed'] as const)
    if (finite(value[key], key) < 0 || (key === 'maxFallSpeed' && value[key] === 0)) throw new Error(`Invalid ${key}`);
  for (const key of ['restitution', 'wallRestitution'] as const)
    if (finite(value[key], key) < 0 || value[key] > 1) throw new Error(`${key} must be between 0 and 1`);
  if (typeof value.floor !== 'boolean' || !['center', 'overlap'].includes(value.support) || !['solid', 'one-way'].includes(value.collision)) throw new Error('Invalid physics mode');
  return value;
}
export function createPhysicsWorld(options: PhysicsOptions) {
  let width = positive(options.width, 'width'), height = positive(options.height, 'height');
  const { width: _w, height: _h, ...initial } = options;
  let config = settings(initial);
  const bodies = new Map<string, PhysicsBody>();
  let pending: PhysicsEvent[] = [];
  let surfaces = new Map<string, PhysicsSurface>(), previous = new Map<string, PhysicsSurface>();
  const supports = (x: number, size: number, s: PhysicsSurface) => config.support === 'center' && s.id !== WORLD_FLOOR
    ? x + size / 2 >= s.x && x + size / 2 <= s.x + s.width : intersects(x, size, s.x, s.width);
  const body = (id: string) => { const b = bodies.get(id); if (!b) throw new Error(`Unknown physics body: ${id}`); return b; };
  const detach = (b: PhysicsBody, events: PhysicsEvent[]) => {
    if (b.grounded) events.push({ type: 'leave', bodyId: b.id, surfaceId: b.surfaceId });
    b.grounded = false; b.surfaceId = null;
  };
  const rebound = (speed: number, coefficient: number) => Math.abs(speed * coefficient) > 20 ? -speed * coefficient : 0;
  const api = {
    addBody(input: { id: string } & Rect & Partial<Pick<PhysicsBody, 'vx' | 'vy'>>) {
      if (!input.id || bodies.has(input.id)) throw new Error('Body IDs must be nonempty and unique');
      const b: PhysicsBody = { ...input, x: finite(input.x, 'x'), y: finite(input.y, 'y'),
        width: positive(input.width, 'body width'), height: positive(input.height, 'body height'),
        vx: finite(input.vx ?? 0, 'vx'), vy: finite(input.vy ?? 0, 'vy'),
        grounded: false, surfaceId: null, dragging: false, walkSpeed: null };
      bodies.set(b.id, b); return { ...b };
    },
    removeBody(id: string) { bodies.delete(id); pending = pending.filter((e) => e.bodyId !== id); },
    getBody(id: string): PhysicsBody | undefined { const b = bodies.get(id); return b ? { ...b } : undefined; },
    getBodies() { return [...bodies.values()].map((b) => ({ ...b })); },
    setBody(id: string, patch: BodyPatch) {
      const b = body(id);
      for (const key of ['x', 'y', 'vx', 'vy', 'walkSpeed'] as const)
        if (patch[key] !== undefined && !(key === 'walkSpeed' && patch[key] === null)) finite(patch[key] as number, key);
      if (patch.y !== undefined || patch.dragging === true || (patch.vy !== undefined && patch.vy < 0)) detach(b, pending);
      Object.assign(b, patch);
    },
    setBounds(w: number, h: number) { positive(w, 'width'); positive(h, 'height'); width = w; height = h; },
    configure(patch: Partial<PhysicsSettings>) { config = settings({ ...config, ...patch }); },
    getSettings(): PhysicsSettings { return { ...config }; },
    setGravity(value: number) { api.configure({ gravity: value }); },
    setSurfaces(next: PhysicsSurface[]) {
      const map = new Map<string, PhysicsSurface>();
      for (const s of next) {
        if (!s.id || s.id === WORLD_FLOOR || map.has(s.id)) throw new Error('Surface IDs must be unique and cannot be @floor');
        finite(s.x, 'surface x'); finite(s.y, 'surface y'); positive(s.width, 'surface width');
        if (finite(s.height, 'surface height') < 0) throw new Error('surface height must be nonnegative');
        map.set(s.id, { ...s });
      }
      surfaces = map;
    },
    /** 120 Hz substeps, swept axis tests, bounded background-tab catch-up. */
    step(seconds: number): PhysicsEvent[] {
      if (finite(seconds, 'step') < 0) throw new Error('step must be nonnegative');
      const duration = Math.min(seconds, 0.25), count = Math.max(1, Math.ceil(duration * 120)), dt = duration / count;
      const events = pending; pending = [];
      const platforms = new Map(surfaces);
      if (config.floor) platforms.set(WORLD_FLOOR, { id: WORLD_FLOOR, x: 0, y: height, width, height: 0 });
      const emit = (type: PhysicsEvent['type'], b: PhysicsBody, id: string | null) => events.push({ type, bodyId: b.id, surfaceId: id });
      for (const b of bodies.values()) {
        if (!b.grounded) continue;
        const support = b.surfaceId ? platforms.get(b.surfaceId) : undefined;
        const old = b.surfaceId ? previous.get(b.surfaceId) : undefined;
        if (!support || b.dragging || support.y < b.height || (config.floor && support.y > height)) { detach(b, events); continue; }
        if (old) { b.x += support.x - old.x; b.y += support.y - old.y; }
        if (!supports(b.x, b.width, support)) detach(b, events);
      }
      previous = platforms;
      for (let i = 0; i < count; i++) for (const b of bodies.values()) {
        const maxX = Math.max(0, width - b.width);
        if (b.dragging) {
          b.x = Math.max(0, Math.min(maxX, b.x)); b.y = Math.max(0, Math.min(Math.max(0, height - b.height), b.y));
          continue;
        }
        // Resolve releases/teleports inside solids by the shortest exit, never attach sideways.
        if (config.collision === 'solid') for (const s of surfaces.values()) {
          if (!intersects(b.x, b.width, s.x, s.width) || !intersects(b.y, b.height, s.y, s.height)) continue;
          const exits = [
            { depth: b.x + b.width - s.x, x: s.x - b.width, y: b.y, axis: 'x' },
            { depth: s.x + s.width - b.x, x: s.x + s.width, y: b.y, axis: 'x' },
            { depth: b.y + b.height - s.y, x: b.x, y: s.y - b.height, axis: 'y' },
            { depth: s.y + s.height - b.y, x: b.x, y: s.y + s.height, axis: 'y' },
          ].filter((p) => !(p.axis === 'y' && p.y === s.y - b.height && !supports(b.x, b.width, s)))
            .filter((p) => p.x >= 0 && p.x <= maxX && p.y >= 0 && (!config.floor || p.y + b.height <= height));
          exits.sort((a, c) => a.depth - c.depth);
          const exit = exits[0];
          if (exit) { detach(b, events); b.x = exit.x; b.y = exit.y; emit('hit', b, s.id); }
        }
        if (b.walkSpeed !== null) b.vx = b.walkSpeed;
        else b.vx *= Math.exp(-(b.grounded ? config.friction : config.airDrag) * dt);
        const x0 = b.x;
        let nx = b.x + b.vx * dt;
        if (config.collision === 'solid' && b.vx !== 0) {
          let hit: PhysicsSurface | undefined;
          for (const s of surfaces.values()) {
            if (!intersects(b.y, b.height, s.y, s.height)) continue;
            if (b.vx > 0 && x0 + b.width <= s.x + 0.01 && nx + b.width >= s.x && (!hit || s.x < hit.x)) hit = s;
            if (b.vx < 0 && x0 >= s.x + s.width - 0.01 && nx <= s.x + s.width && (!hit || s.x + s.width > hit.x + hit.width)) hit = s;
          }
          if (hit) { nx = b.vx > 0 ? hit.x - b.width : hit.x + hit.width; b.vx = rebound(b.vx, config.wallRestitution); b.walkSpeed = null; emit('wall', b, hit.id); }
        }
        b.x = Math.max(0, Math.min(maxX, nx));
        if (nx < 0 || nx > maxX) { b.vx = rebound(b.vx, config.wallRestitution); b.walkSpeed = null; emit('wall', b, null); }
        const support = b.surfaceId ? platforms.get(b.surfaceId) : undefined;
        if (b.grounded && support && supports(b.x, b.width, support)) { b.y = support.y - b.height; b.vy = 0; continue; }
        detach(b, events);
        const oldBottom = b.y + b.height;
        b.vy = Math.min(config.maxFallSpeed, b.vy + config.gravity * dt);
        const ny = b.y + b.vy * dt;
        let hit: PhysicsSurface | undefined, firstTime = Infinity;
        if (b.vy >= 0) for (const s of platforms.values()) {
          if (s.y < b.height || (config.floor && s.y > height) || oldBottom > s.y + 0.01 || ny + b.height < s.y) continue;
          const t = ny + b.height === oldBottom ? 0 : (s.y - oldBottom) / (ny + b.height - oldBottom);
          // Support uses final position too: do not freeze a fast throw beside a card.
          if (t < firstTime && supports(x0 + (b.x - x0) * t, b.width, s) && supports(b.x, b.width, s)) { hit = s; firstTime = t; }
        }
        if (hit) {
          b.y = hit.y - b.height; emit('land', b, hit.id);
          b.vy = Math.abs(b.vy * config.restitution) > 45 ? -b.vy * config.restitution : 0;
          if (!b.vy) { b.grounded = true; b.surfaceId = hit.id; }
        } else if (config.collision === 'solid' && b.vy < 0) {
          let ceiling: PhysicsSurface | undefined;
          for (const s of surfaces.values()) if (intersects(b.x, b.width, s.x, s.width)
            && b.y >= s.y + s.height - 0.01 && ny <= s.y + s.height && (!ceiling || s.y + s.height > ceiling.y + ceiling.height)) ceiling = s;
          if (ceiling) { b.y = ceiling.y + ceiling.height; b.vy = rebound(b.vy, config.wallRestitution); emit('hit', b, ceiling.id); }
          else b.y = ny;
        } else b.y = ny;
        if (b.y < 0) { b.y = 0; if (b.vy < 0) { b.vy = rebound(b.vy, config.wallRestitution); emit('hit', b, null); } }
        if (config.floor && b.y + b.height > height) {
          if (!b.grounded) emit('land', b, WORLD_FLOOR);
          b.y = Math.max(0, height - b.height); b.vy = 0; b.grounded = true; b.surfaceId = WORLD_FLOOR;
        }
      }
      return events;
    },
    clear() { bodies.clear(); surfaces.clear(); previous.clear(); pending = []; },
  };
  return api;
}
export type PhysicsWorld = ReturnType<typeof createPhysicsWorld>;
