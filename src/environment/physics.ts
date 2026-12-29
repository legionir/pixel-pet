/** Framework/DOM-free, y-down platform physics. Units: CSS px, seconds, px/s. */
export interface Rect { x: number; y: number; width: number; height: number }
export interface PhysicsSurface extends Rect { id: string }
export interface PhysicsBody extends Rect {
  id: string;
  vx: number;
  vy: number;
  grounded: boolean;
  surfaceId: string | null;
  dragging: boolean;
  walkSpeed: number | null;
}
export interface PhysicsOptions {
  width: number;
  height: number;
  gravity?: number;
  /** An implicit floor at the bottom of the bounds. Default true. */
  floor?: boolean;
  restitution?: number;
  friction?: number;
  maxFallSpeed?: number;
}
export interface PhysicsEvent {
  type: 'land' | 'leave' | 'wall';
  bodyId: string;
  surfaceId: string | null;
}
export type BodyPatch = Partial<Pick<PhysicsBody, 'x' | 'y' | 'vx' | 'vy' | 'dragging' | 'walkSpeed'>>;
export const WORLD_FLOOR = '@floor';
const finite = (n: number, name: string) => {
  if (!Number.isFinite(n)) throw new Error(`${name} must be finite`);
  return n;
};
const positive = (n: number, name: string) => {
  if (finite(n, name) <= 0) throw new Error(`${name} must be positive`);
  return n;
};
const overlap = (x: number, width: number, surface: PhysicsSurface) =>
  x + width > surface.x + 0.01 && x < surface.x + surface.width - 0.01;

export function createPhysicsWorld(options: PhysicsOptions) {
  let width = positive(options.width, 'width');
  let height = positive(options.height, 'height');
  let gravity = finite(options.gravity ?? 1500, 'gravity');
  if (gravity < 0) throw new Error('gravity must be nonnegative');
  const restitution = Math.max(0, Math.min(1, finite(options.restitution ?? 0, 'restitution')));
  const friction = Math.max(0, finite(options.friction ?? 9, 'friction'));
  const maxFallSpeed = positive(options.maxFallSpeed ?? 1800, 'maxFallSpeed');
  const floor = options.floor !== false;
  const bodies = new Map<string, PhysicsBody>();
  let pendingEvents: PhysicsEvent[] = [];
  let surfaces = new Map<string, PhysicsSurface>();
  let previousSurfaces = new Map<string, PhysicsSurface>();
  const body = (id: string) => {
    const b = bodies.get(id);
    if (!b) throw new Error(`Unknown physics body: ${id}`);
    return b;
  };
  const allSurfaces = () => new Map([...surfaces,
    ...(floor ? [[WORLD_FLOOR, { id: WORLD_FLOOR, x: 0, y: height, width, height: 0 }] as const] : []),
  ]);
  const detach = (b: PhysicsBody, events: PhysicsEvent[]) => {
    if (b.grounded) events.push({ type: 'leave', bodyId: b.id, surfaceId: b.surfaceId });
    b.grounded = false;
    b.surfaceId = null;
  };
  return {
    addBody(input: { id: string } & Rect & Partial<Pick<PhysicsBody, 'vx' | 'vy'>>) {
      if (!input.id || bodies.has(input.id)) throw new Error('Body IDs must be nonempty and unique');
      const b: PhysicsBody = { ...input, x: finite(input.x, 'x'), y: finite(input.y, 'y'),
        width: positive(input.width, 'body width'), height: positive(input.height, 'body height'),
        vx: finite(input.vx ?? 0, 'vx'), vy: finite(input.vy ?? 0, 'vy'),
        grounded: false, surfaceId: null, dragging: false, walkSpeed: null };
      bodies.set(b.id, b);
      return { ...b };
    },
    removeBody(id: string) { bodies.delete(id); pendingEvents = pendingEvents.filter((event) => event.bodyId !== id); },
    getBody(id: string): PhysicsBody | undefined { const b = bodies.get(id); return b ? { ...b } : undefined; },
    getBodies() { return [...bodies.values()].map((b) => ({ ...b })); },
    setBody(id: string, patch: BodyPatch) {
      const b = body(id);
      for (const key of ['x', 'y', 'vx', 'vy', 'walkSpeed'] as const)
        if (patch[key] !== undefined && !(key === 'walkSpeed' && patch[key] === null)) finite(patch[key] as number, key);
      // Teleports, grabs and upward impulses leave the former support immediately.
      if (patch.y !== undefined || patch.dragging === true || (patch.vy !== undefined && patch.vy < 0)) detach(b, pendingEvents);
      Object.assign(b, patch);
    },
    setBounds(w: number, h: number) { positive(w, 'width'); positive(h, 'height'); width = w; height = h; },
    setGravity(value: number) {
      if (finite(value, 'gravity') < 0) throw new Error('gravity must be nonnegative');
      gravity = value;
    },
    setSurfaces(next: PhysicsSurface[]) {
      const map = new Map<string, PhysicsSurface>();
      for (const s of next) {
        if (!s.id || s.id === WORLD_FLOOR || map.has(s.id)) throw new Error('Surface IDs must be unique and cannot be @floor');
        finite(s.x, 'surface x'); finite(s.y, 'surface y');
        positive(s.width, 'surface width');
        if (finite(s.height, 'surface height') < 0) throw new Error('surface height must be nonnegative');
        map.set(s.id, { ...s });
      }
      surfaces = map;
    },
    /** Capped catch-up and 120 Hz substeps. Swept top-edge tests prevent tunnelling. */
    step(seconds: number): PhysicsEvent[] {
      if (finite(seconds, 'step') < 0) throw new Error('step must be nonnegative');
      const duration = Math.min(seconds, 0.25);
      const events: PhysicsEvent[] = pendingEvents;
      pendingEvents = [];
      const platforms = allSurfaces();
      // Carry riders once per measurement, not once per physics substep.
      for (const b of bodies.values()) {
        if (!b.grounded) continue;
        const support = b.surfaceId ? platforms.get(b.surfaceId) : undefined;
        const previous = b.surfaceId ? previousSurfaces.get(b.surfaceId) : undefined;
        if (!support || b.dragging || support.y < b.height || (floor && support.y > height)) { detach(b, events); continue; }
        if (previous) { b.x += support.x - previous.x; b.y += support.y - previous.y; }
        if (!overlap(b.x, b.width, support)) detach(b, events);
      }
      previousSurfaces = platforms;
      const count = Math.max(1, Math.ceil(duration * 120));
      const dt = duration / count;
      for (let i = 0; i < count; i++) for (const b of bodies.values()) {
        const maxX = Math.max(0, width - b.width);
        if (b.dragging) {
          b.x = Math.max(0, Math.min(maxX, b.x));
          b.y = Math.max(0, Math.min(Math.max(0, height - b.height), b.y));
          continue;
        }
        if (b.walkSpeed !== null) b.vx = b.walkSpeed;
        else if (b.grounded) b.vx *= Math.exp(-friction * dt);
        const x0 = b.x;
        b.x += b.vx * dt;
        if (b.x < 0 || b.x > maxX) {
          b.x = Math.max(0, Math.min(maxX, b.x));
          b.vx = 0;
          events.push({ type: 'wall', bodyId: b.id, surfaceId: null });
          b.walkSpeed = null;
        }
        const support = b.surfaceId ? platforms.get(b.surfaceId) : undefined;
        if (b.grounded && support && overlap(b.x, b.width, support)) {
          b.y = support.y - b.height;
          b.vy = 0;
          continue;
        }
        detach(b, events);
        const oldBottom = b.y + b.height;
        b.vy = Math.min(maxFallSpeed, b.vy + gravity * dt);
        const nextY = b.y + b.vy * dt;
        const nextBottom = nextY + b.height;
        let hit: PhysicsSurface | undefined;
        let firstTime = Infinity;
        if (b.vy >= 0) for (const s of platforms.values()) {
          if (s.y < b.height || (floor && s.y > height) || oldBottom > s.y + 0.1 || nextBottom < s.y - 0.1) continue;
          const t = nextBottom === oldBottom ? 0 : Math.max(0, (s.y - oldBottom) / (nextBottom - oldBottom));
          if (t < firstTime && overlap(x0 + (b.x - x0) * t, b.width, s)) { hit = s; firstTime = t; }
        }
        if (hit) {
          b.y = hit.y - b.height;
          events.push({ type: 'land', bodyId: b.id, surfaceId: hit.id });
          if (restitution > 0 && b.vy * restitution > 45) b.vy = -b.vy * restitution;
          else { b.vy = 0; b.grounded = true; b.surfaceId = hit.id; }
        } else b.y = nextY;
        if (b.y < 0) { b.y = 0; if (b.vy < 0) b.vy = 0; }
        // Resizing a world cannot leave a pet buried below its implicit floor.
        if (floor && b.y + b.height > height) {
          if (!b.grounded) events.push({ type: 'land', bodyId: b.id, surfaceId: WORLD_FLOOR });
          b.y = Math.max(0, height - b.height); b.vy = 0; b.grounded = true; b.surfaceId = WORLD_FLOOR;
        }
      }
      return events;
    },
    clear() { bodies.clear(); surfaces.clear(); previousSurfaces.clear(); pendingEvents = []; },
  };
}
export type PhysicsWorld = ReturnType<typeof createPhysicsWorld>;
