import type { ActionDef, PetPack, PetSpec } from '../pets/types';
import { getSpeciesActionInfo, resolveSpeciesAction } from '../pets/sprites';

export type Activity = 'thinking' | 'working' | 'testing' | 'waiting' | 'success' | 'error' | 'idle';
export interface AgentPresentation { petId: string; action: string; dialogue: string | null; facing: 1 | -1 }
export interface AgentCue {
  petId?: string; action?: string; dialogue?: string; durationMs?: number;
  interrupt?: boolean; priority?: number;
}
export interface AgentMove {
  kind: 'walk' | 'jump' | 'stop' | 'moveTo' | 'target';
  speed?: number; x?: number; y?: number; target?: string;
}
export interface AgentRuntimeOptions {
  getPets(): PetSpec[];
  getActions(): ActionDef[];
  present(state: AgentPresentation): void;
  move?(command: AgentMove): unknown;
  getPosition?(): unknown;
  getTargets?(): Record<string, { x: number; y: number }>;
  loadPack?(pack: PetPack): { errors: string[] };
  defaultPetId?: string;
  onEvent?(event: { type: string; commandId?: string }): void;
}
const ACTIVITIES: Record<Activity, string[]> = {
  thinking: ['think', 'idle'], working: ['working', 'typing', 'idle'], testing: ['typing', 'working', 'idle'],
  waiting: ['idle'], success: ['happy', 'wave', 'idle'], error: ['sad', 'grumpy', 'idle'], idle: ['idle'],
};
const text = (value: unknown, max: number, name: string) => {
  if (typeof value !== 'string' || value.length > max) throw new Error(`${name} must be text, at most ${max} characters`);
  return value;
};
const number = (value: unknown, min: number, max: number, name: string) => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new Error(`${name} must be ${min}–${max}`);
  return value;
};

/** Renderer-independent agent commands. Timers, not agent tool calls, own cue expiry. */
export function createAgentRuntime(options: AgentRuntimeOptions) {
  let destroyed = false, serial = 0;
  let selected = options.defaultPetId ?? options.getPets()[0]?.id;
  if (!selected) throw new Error('An agent runtime needs at least one pet');
  if (!options.getActions().length) throw new Error('An agent runtime needs at least one action');
  let presentation: AgentPresentation = { petId: selected, action: 'idle', dialogue: null, facing: 1 };
  let active: { id: string; cue: AgentCue; expiresAt: number; activity?: Activity } | null = null;
  let queue: { id: string; cue: AgentCue }[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let movementTimer: ReturnType<typeof setTimeout> | undefined;
  let reconcile = () => {};
  let walkUntil = 0;
  const live = () => { if (destroyed) throw new Error('Agent runtime is destroyed'); reconcile(); };
  const pet = (id: string) => { const p = options.getPets().find((p) => p.id === id); if (!p) throw new Error(`Unknown pet: ${id}`); return p; };
  const action = (id: string) => { const a = options.getActions().find((a) => a.id === id); if (!a) throw new Error(`Unknown action: ${id}`); return a; };
  const draw = () => options.present({ ...presentation });
  const idle = () => {
    presentation = { petId: selected!, action: options.getActions().some((a) => a.id === 'idle') ? 'idle' : options.getActions()[0].id, dialogue: null, facing: presentation.facing };
    draw();
  };
  const validateCue = (input: AgentCue): AgentCue => {
    const cue = { ...input };
    if (cue.petId !== undefined) pet(text(cue.petId, 100, 'petId'));
    if (cue.action !== undefined) action(text(cue.action, 100, 'action'));
    if (cue.dialogue !== undefined) text(cue.dialogue, 240, 'dialogue');
    cue.durationMs = number(cue.durationMs ?? 4000, 100, 300000, 'durationMs');
    cue.priority = number(cue.priority ?? 0, 0, 10, 'priority');
    if (cue.interrupt !== undefined && typeof cue.interrupt !== 'boolean') throw new Error('interrupt must be boolean');
    if (cue.action === undefined && cue.dialogue === undefined) throw new Error('Provide action or dialogue');
    return cue;
  };
  const begin = (id: string, cue: AgentCue, activity?: Activity) => {
    clearTimeout(timer);
    active = { id, cue, activity, expiresAt: Date.now() + cue.durationMs! };
    presentation = { ...presentation, petId: cue.petId ?? selected!, action: cue.action ?? presentation.action, dialogue: cue.dialogue ?? null };
    draw();
    options.onEvent?.({ type: 'started', commandId: id });
    timer = setTimeout(() => reconcile(), cue.durationMs);

  };
  reconcile = () => {
    if (active && Date.now() >= active.expiresAt) {
      clearTimeout(timer);
      options.onEvent?.({ type: 'expired', commandId: active.id });
      active = null;
      const next = queue.shift();
      if (next) begin(next.id,next.cue); else idle();
    }
    if (walkUntil && Date.now() >= walkUntil) {
      clearTimeout(movementTimer); walkUntil=0; options.move?.({kind:'stop'});
    }
  };
  const status = () => {
    const p = pet(presentation.petId), a = action(presentation.action);
    const resolved = resolveSpeciesAction(p.species, a);
    return {
      selectedPetId: selected, ...presentation,
      commandId: active?.id ?? null, activity: active?.activity ?? null, expiresAt: active?.expiresAt ?? null,
      queue: queue.map((q) => ({ commandId: q.id, priority: q.cue.priority })),
      resolved: { requestedAction: resolved.id, ...getSpeciesActionInfo(p.species, a), fps: resolved.fps },
      position: options.getPosition?.() ?? null, targets: options.getTargets?.() ?? {},
      movement: Boolean(options.move),
      capabilities: { movement: Boolean(options.move), packLoading: Boolean(options.loadPack) },
    };
  };
  const api = {
    getState() { live(); return status(); },
    cue(input: AgentCue) {
      live(); const cue = validateCue(input), id = `cue-${++serial}`;
      if (active && (cue.interrupt === false || cue.priority! < active.cue.priority!)) {
        if (queue.length >= 16) throw new Error('Command queue is full (16)');
        queue.push({ id, cue }); queue.sort((a, b) => b.cue.priority! - a.cue.priority!);
        return { commandId: id, status: 'queued' };
      }
      begin(id, cue);
      return { commandId: id, status: 'started', resolved: status().resolved };
    },
    setActivity(input: { activity: Activity; dialogue?: string; durationMs?: number; petId?: string }) {
      live();
      if (!Object.prototype.hasOwnProperty.call(ACTIVITIES, input.activity)) throw new Error('Unknown activity');
      const candidate = ACTIVITIES[input.activity].find((id) => options.getActions().some((a) => a.id === id));
      if (!candidate) throw new Error('No suitable activity action');
      const cue = validateCue({ action: candidate, dialogue: input.dialogue, durationMs: input.durationMs ?? 60000, petId: input.petId });
      const id = `activity-${++serial}`; begin(id, cue, input.activity);
      return { commandId: id, expiresAt: active!.expiresAt, resolved: status().resolved };
    },
    select(petId: string) {
      live(); pet(petId); selected = petId; api.cancel(); return status();
    },
    cancel(commandId?: string) {
      live();
      if (commandId && active?.id !== commandId) {
        const before = queue.length; queue = queue.filter((q) => q.id !== commandId);
        return { cancelled: before !== queue.length };
      }
      clearTimeout(timer); clearTimeout(movementTimer); walkUntil=0; active = null; queue = [];
      options.move?.({ kind: 'stop' }); idle(); return { cancelled: true };
    },
    move(input: AgentMove & { durationMs?: number }) {
      live(); if (!options.move) throw new Error('This host does not support movement');
      if (!['walk', 'jump', 'stop', 'moveTo', 'target'].includes(input.kind)) throw new Error('Unknown movement');
      const command: AgentMove = { ...input };
      if (input.kind === 'walk') command.speed = number(input.speed ?? 100, -600, 600, 'speed');
      if (input.kind === 'jump') command.speed = number(input.speed ?? 620, 0, 1500, 'speed');
      if (input.kind === 'moveTo') { command.x = number(input.x, 0, 20000, 'x'); command.y = number(input.y, 0, 20000, 'y'); }
      if (input.kind === 'target') {
        const targets=options.getTargets?.() ?? {};
        const name=text(input.target,100,'target');
        const target=Object.prototype.hasOwnProperty.call(targets,name)?targets[name]:undefined;
        if (!target) throw new Error('Unknown named target');
        number(target.x,0,20000,'target x');number(target.y,0,20000,'target y');
        command.kind = 'moveTo'; command.x = target.x; command.y = target.y;
      }
      const duration = number(input.durationMs ?? 3000, 100, 30000, 'durationMs');
      const result = options.move(command);
      clearTimeout(movementTimer); walkUntil=0;
      if (input.kind === 'walk') {
        if (command.speed) { presentation.facing = command.speed > 0 ? 1 : -1; draw(); }
        walkUntil=Date.now()+duration;
        movementTimer = setTimeout(() => reconcile(), duration);
      }
      return { accepted: result !== false, durationMs: input.kind === 'walk' ? duration : null };
    },
    loadPack(pack: PetPack) {
      live(); if (!options.loadPack) throw new Error('This host cannot load content');
      const result = options.loadPack(pack);
      if (result.errors.length) throw new Error(result.errors.join('; '));
      draw();
      return { loaded: true };
    },
    /** Strict command whitelist for the session bridge. */
    async dispatch(method: string, args: Record<string, unknown> = {}): Promise<unknown> {
      live();
      switch (method) {
        case 'state': return api.getState();
        case 'cue': return api.cue(args as AgentCue);
        case 'activity': return api.setActivity(args as unknown as Parameters<typeof api.setActivity>[0]);
        case 'select': return api.select(text(args.petId, 100, 'petId'));
        case 'cancel': return api.cancel(args.commandId === undefined ? undefined : text(args.commandId, 100, 'commandId'));
        case 'move': return api.move(args as unknown as AgentMove);
        case 'loadPack': return api.loadPack(args.pack as PetPack);
        default: throw new Error('Unsupported runtime command');
      }
    },
    destroy() {
      if (destroyed) return;
      clearTimeout(timer); clearTimeout(movementTimer); queue = []; active = null;
      options.move?.({ kind: 'stop' }); destroyed = true;
    },
  };
  pet(selected); idle(); return api;
}
export type AgentRuntime = ReturnType<typeof createAgentRuntime>;
