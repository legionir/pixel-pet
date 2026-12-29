import { useEffect, useRef, useState } from 'react';
import { createEnvironment, type EnvironmentPet } from '../environment/dom';
import { Cookie, Crown, Gamepad2, RotateCcw } from 'lucide-react';
import type { ActionDef, PetSpec } from '../pets/types';
import { PetSprite } from './PetSprite';
import { getRosterIdleAction } from '../pets/pets';
import { playSfx } from '../utils/sound';

interface ZoneInfo {
  label: string;
  actionId: string;
  line: string;
}

const ZONES: Record<string, ZoneInfo> = {
  header: { label: 'Site header', actionId: 'wave', line: '“hi from up here!”' },
  profile: { label: 'Profile card', actionId: 'happy', line: '“nice profile!”' },
  snack: { label: 'Snack card', actionId: 'eat', line: '“yum yum yum!”' },
  button: { label: 'Big button', actionId: 'dance', line: '“boop! boop!”' },
  footer: { label: 'Footer', actionId: 'sleep', line: '“zzz… comfy footer…”' },
};

interface PetDragDemoProps {
  pets: PetSpec[];
  roomIds: Set<string>;
  allActions: ActionDef[];
}

/** The React demo uses the same framework-free DOM adapter exported by the library. */
export function PetDragDemo({ pets, roomIds, allActions }: PetDragDemoProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const petRef = useRef<HTMLDivElement | null>(null);
  const controller = useRef<EnvironmentPet | null>(null);
  const [state, setState] = useState({ dragging: false, grounded: false, moving: false, facing: 1 as 1 | -1 });
  const [zoneId, setZoneId] = useState<string | null>(null);
  const [petId, setPetId] = useState<string>(pets[0]?.id ?? '');
  const members = pets.filter((p) => roomIds.has(p.id));
  const candidates = (members.length ? members : pets).slice(0, 8);
  const pet = candidates.find((p) => p.id === petId) ?? candidates[0] ?? pets[0];
  useEffect(() => {
    const stage = stageRef.current;
    const element = petRef.current;
    if (!stage || !element) return;
    const environment = createEnvironment(stage, {
      surfaces: '[data-pet-zone]',
      onEvent(event) {
        if (event.type === 'land') {
          setZoneId(event.surface?.dataset.petZone ?? null);
        } else if (event.type === 'leave') setZoneId(null);
      },
    });
    controller.current = environment.addPet(element, {
      width: 72, height: 81, x: Math.max(0, stage.clientWidth / 2 - 36), y: 8,
      onUpdate(body) {
        setState((previous) => {
          const next = { dragging: body.dragging, grounded: body.grounded, moving: Math.abs(body.vx) > 1,
            facing: body.vx ? (body.vx > 0 ? 1 : -1) as 1 | -1 : previous.facing };
          return Object.keys(next).every((key) => next[key as keyof typeof next] === previous[key as keyof typeof previous]) ? previous : next;
        });
      },
    });
    return () => { controller.current = null; environment.destroy(); };
  }, [Boolean(pet)]);
  const reset = () => {
    playSfx('click');
    setZoneId(null);
    controller.current?.moveTo(Math.max(0, (stageRef.current?.clientWidth ?? 300) / 2 - 36), 8);
  };
  const idleAction = allActions.find((a) => a.id === (pet ? getRosterIdleAction(pet) : 'idle')) ?? allActions[0];
  const actionId = state.dragging || state.moving ? 'walk' : !state.grounded ? 'jump' : zoneId ? ZONES[zoneId]?.actionId : idleAction?.id;
  const currentAction = allActions.find((a) => a.id === actionId) ?? idleAction;
  const zoneCls = (id: string) =>
    `absolute rounded-xl border-2 ${zoneId === id ? 'border-ink ring-4 ring-minty/70 bg-white' : 'border-ink bg-white/90'}`;
  const status = state.dragging ? 'Release above a platform — gravity will do the rest!'
    : zoneId && pet ? `${pet.name} landed on the ${ZONES[zoneId].label} — ${ZONES[zoneId].line}`
    : state.grounded ? 'On the ground. Walk off an edge or jump to another platform.' : 'Falling… platforms catch the pet from above.';

  if (!pet) return null;

  return (
    <section id="pet-playground" className="pixel-card p-5 scroll-mt-24">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-pixel text-2xl font-bold flex items-center gap-2">
            <Gamepad2 size={24} /> Try it: drag the pet onto the page
          </h2>
          <p className="text-sm text-ink-soft mt-2 max-w-3xl leading-relaxed">
            A tiny physical world made from ordinary DIVs. Drag with mouse or touch, then release above a card:
            <b> gravity pulls the pet onto its top edge</b>. Walk off a ledge to fall, or jump between platforms. {members.length === 0 && <span className="font-bold text-pinky">The room is empty, so the demo borrows the first pets.</span>}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label className="text-[11px] font-black uppercase tracking-wider text-ink-soft" htmlFor="drag-demo-pet">Pet</label>
          <select
            id="drag-demo-pet"
            value={pet.id}
            onChange={(e) => { setPetId(e.target.value); playSfx('click'); }}
            className="rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm font-bold"
          >
            {candidates.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button type="button" onClick={reset} className="pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white">
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      <p className="mt-3 inline-block rounded-lg border-2 border-ink bg-paper px-3 py-1.5 text-xs font-bold">{status}</p>

      {/* Mock page stage */}
      <div
        ref={stageRef}
        className="relative mt-4 h-[460px] select-none overflow-hidden rounded-2xl border-2 border-ink bg-[#FFF6E5] shadow-[3px_3px_0_#2A2433]"
      >
        {/* Site header zone */}
        <div data-pet-zone="header" className={`${zoneCls('header')} flex items-center justify-center gap-2 px-3`} style={{ left: 80, right: 80, top: 108, height: 46, borderLeft: 0, borderRight: 0, borderTop: 0, borderRadius: 0 }}>
          <span className="hidden sm:flex size-7 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-butter"><Crown size={15} /></span>
          <span className="font-pixel text-sm font-bold whitespace-nowrap">My Site</span>
          <span className="ml-auto hidden md:flex gap-1.5">
            <span className="h-3 w-12 rounded-full bg-ink/15" />
            <span className="h-3 w-12 rounded-full bg-ink/15" />
            <span className="hidden h-3 w-12 rounded-full bg-ink/15 sm:block" />
          </span>
        </div>

        {/* Profile card zone */}
        <div data-pet-zone="profile" className={`${zoneCls('profile')} flex items-center gap-3 p-3`} style={{ left: '4%', top: 230, width: '40%', height: 94 }}>
          <span className="size-8 shrink-0 rounded-full border-2 border-ink" style={{ backgroundColor: pet.palette.body }} />
          <span className="min-w-0 flex-1 space-y-2">
            <span className="block h-3 w-3/4 rounded-full bg-ink/25" />
            <span className="block h-2.5 w-full rounded-full bg-ink/15" />
            <span className="block h-2.5 w-5/6 rounded-full bg-ink/15" />
            <span className="block h-2.5 w-2/3 rounded-full bg-ink/15" />
          </span>
        </div>

        {/* Snack card zone */}
        <div data-pet-zone="snack" className={`${zoneCls('snack')} flex flex-col items-center justify-center gap-1 p-3`} style={{ right: '4%', top: 256, width: '40%', height: 94 }}>
          <Cookie size={30} className="text-[#B97C4C]" />
          <span className="font-pixel text-sm font-bold">Snack Card</span>
          <span className="text-[11px] font-semibold text-ink-soft">land a hungry buddy here</span>
        </div>

        {/* Big button zone */}
        <div data-pet-zone="button" className={`${zoneCls('button')} flex items-center justify-center`} style={{ left: '50%', top: 366, transform: 'translateX(-50%)', width: 190, height: 52, borderRadius: 999 }}>
          <span className="font-pixel text-base font-bold">★ Big Button ★</span>
        </div>

        {/* Footer zone */}
        <div data-pet-zone="footer" className={`${zoneCls('footer')} flex items-center justify-center`} style={{ left: 0, right: 0, bottom: 0, height: 42, borderLeft: 0, borderRight: 0, borderBottom: 0, borderRadius: 0 }}>
          <span className="text-xs font-bold text-ink-soft">Footer — a cozy place to rest</span>
        </div>

        {/* Physics owns this anchor; React owns its contents. */}
        <div
          ref={petRef}
          data-pet-drag="1"
          role="button"
          tabIndex={0}
          aria-label={`Move ${pet.name}: arrow keys walk, space jumps`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault(); controller.current?.walk(e.key === 'ArrowLeft' ? -100 : 100);
            } else if (e.key === ' ') { e.preventDefault(); controller.current?.jump(); }
          }}
          onKeyUp={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') controller.current?.walk(0); }}
          onBlur={() => controller.current?.walk(0)}
          title={`Drag ${pet.name} above a platform`}
          className="absolute z-30 touch-none cursor-grab select-none active:cursor-grabbing focus-visible:outline-2"
        >
          <PetSprite pet={pet} action={currentAction} size={72} facing={state.facing} />
          <span className="pointer-events-none absolute left-1/2 top-full -translate-x-1/2 rounded-md border border-ink bg-[#FFFDF8] px-1.5 py-0.5 font-pixel text-[11px] font-bold leading-none shadow-sm">
            {pet.name}
          </span>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="pixel-btn bg-white px-3 py-1 text-xs" onClick={() => controller.current?.walk(-100)}>Walk left</button>
        <button type="button" className="pixel-btn bg-white px-3 py-1 text-xs" onClick={() => controller.current?.walk(0)}>Stop</button>
        <button type="button" className="pixel-btn bg-white px-3 py-1 text-xs" onClick={() => controller.current?.walk(100)}>Walk right</button>
        <button type="button" className="pixel-btn bg-white px-3 py-1 text-xs" onClick={() => controller.current?.jump()}>Jump</button>
      </div>
      <p className="mt-2 text-[11px] font-semibold text-ink-soft">
        Mouse, touch, or focus the pet and use arrow keys / Space. Platforms are one-way: jump through from below,
        land from above. Powered by the reusable createEnvironment API — no framework required.
      </p>
    </section>
  );
}
