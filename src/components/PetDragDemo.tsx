import { useRef, useState, type PointerEvent as RPointerEvent } from 'react';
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

interface Pt {
  x: number;
  y: number;
}

/** Live demo: the pet is a draggable HTML element. Drag it (mouse or touch —
 *  Pointer Events, no HTML5 drag-and-drop) over the mock page below; the demo
 *  detects the element under your pointer and parks the pet on top of it. */
export function PetDragDemo({ pets, roomIds, allActions }: PetDragDemoProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const grabRef = useRef<Pt | null>(null);
  const [pos, setPos] = useState<Pt | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hoverZone, setHoverZone] = useState<string | null>(null);
  const [zoneId, setZoneId] = useState<string | null>(null);
  const [petId, setPetId] = useState<string>(pets[0]?.id ?? '');

  const members = pets.filter((p) => roomIds.has(p.id));
  const candidates = (members.length ? members : pets).slice(0, 8);
  const pet = candidates.find((p) => p.id === petId) ?? candidates[0] ?? pets[0];
  const idleAction =
    allActions.find((a) => a.id === (pet ? getRosterIdleAction(pet) : 'idle')) ?? allActions.find((a) => a.id === 'idle') ?? allActions[0];
  const walkAction = allActions.find((a) => a.id === 'walk') ?? idleAction;
  const parkedAction = zoneId ? (allActions.find((a) => a.id === ZONES[zoneId].actionId) ?? idleAction) : idleAction;
  const currentAction = dragging ? walkAction : parkedAction;

  const detectZone = (clientX: number, clientY: number): string | null => {
    for (const el of document.elementsFromPoint(clientX, clientY)) {
      const node = el as HTMLElement;
      if (node.closest('[data-pet-drag]')) continue;
      const zone = node.closest<HTMLElement>('[data-pet-zone]');
      if (zone?.dataset.petZone) return zone.dataset.petZone;
    }
    return null;
  };

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch { /* capture unavailable */ }
    const r = stage.getBoundingClientRect();
    const center = pos ?? { x: r.width / 2, y: r.height * 0.42 };
    grabRef.current = { x: e.clientX - r.left - center.x, y: e.clientY - r.top - center.y };
    setPos(center);
    setDragging(true);
    setZoneId(null);
    playSfx('click');
  };

  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!dragging || !grabRef.current) return;
    const stage = stageRef.current;
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const x = Math.min(r.width - 34, Math.max(34, e.clientX - r.left - grabRef.current.x));
    const y = Math.min(r.height - 30, Math.max(48, e.clientY - r.top - grabRef.current.y));
    setPos({ x, y });
    setHoverZone(detectZone(e.clientX, e.clientY));
  };

  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    grabRef.current = null;
    const stage = stageRef.current;
    if (hoverZone && stage && ZONES[hoverZone]) {
      const zoneEl = stage.querySelector<HTMLElement>(`[data-pet-zone="${hoverZone}"]`);
      if (zoneEl) {
        const sr = stage.getBoundingClientRect();
        const zr = zoneEl.getBoundingClientRect();
        setPos({ x: zr.left - sr.left + zr.width / 2, y: zr.top - sr.top + zr.height / 2 });
        setZoneId(hoverZone);
        playSfx('happy');
        setHoverZone(null);
        return;
      }
    }
    setHoverZone(null);
    setZoneId(null);
  };

  const reset = () => {
    playSfx('click');
    setPos(null);
    setZoneId(null);
    setHoverZone(null);
    setDragging(false);
  };

  const zoneCls = (id: string) =>
    `absolute rounded-xl border-2 transition-all duration-150 ${
      hoverZone === id
        ? 'border-pinky ring-4 ring-pinky/50 -translate-y-0.5 bg-white'
        : zoneId === id
          ? 'border-ink ring-4 ring-minty/70 bg-white'
          : 'border-ink bg-white/90'
    }`;

  const status = dragging
    ? hoverZone
      ? `Over “${ZONES[hoverZone].label}” — let go to park there!`
      : 'Dragging… find an element to park on!'
    : zoneId && pet
      ? `${pet.name} is parked on the ${ZONES[zoneId].label} — ${ZONES[zoneId].line} Grab them to move again.`
      : 'Grab the pet and drop it on any element below.';

  if (!pet) return null;

  return (
    <section className="pixel-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-pixel text-2xl font-bold flex items-center gap-2">
            <Gamepad2 size={24} /> Try it: drag the pet onto the page
          </h2>
          <p className="text-sm text-ink-soft mt-2 max-w-3xl leading-relaxed">
            The pet is a live HTML element. Grab it with mouse or finger, drag it around — the demo detects the
            element under your pointer and highlights it. Drop it and the pet <b>parks on top of that element</b> and
            reacts to it. {members.length === 0 && <span className="font-bold text-pinky">The room is empty, so the demo borrows the first pets.</span>}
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
        className="relative mt-4 h-[340px] select-none overflow-hidden rounded-2xl border-2 border-ink bg-[#FFF6E5] shadow-[3px_3px_0_#2A2433]"
      >
        {/* Site header zone */}
        <div data-pet-zone="header" className={`${zoneCls('header')} flex items-center gap-2 px-3`} style={{ left: 0, right: 0, top: 0, height: 46, borderLeft: 0, borderRight: 0, borderTop: 0, borderRadius: 0 }}>
          <span className="flex size-7 items-center justify-center rounded-md border-2 border-ink bg-butter"><Crown size={15} /></span>
          <span className="font-pixel text-base font-bold">My Site</span>
          <span className="ml-auto flex gap-1.5">
            <span className="h-3 w-12 rounded-full bg-ink/15" />
            <span className="h-3 w-12 rounded-full bg-ink/15" />
            <span className="hidden h-3 w-12 rounded-full bg-ink/15 sm:block" />
          </span>
        </div>

        {/* Profile card zone */}
        <div data-pet-zone="profile" className={`${zoneCls('profile')} flex items-center gap-3 p-3`} style={{ left: '4%', top: 66, width: '42%', height: 124 }}>
          <span className="size-14 shrink-0 rounded-full border-2 border-ink" style={{ backgroundColor: pet.palette.body }} />
          <span className="min-w-0 flex-1 space-y-2">
            <span className="block h-3 w-3/4 rounded-full bg-ink/25" />
            <span className="block h-2.5 w-full rounded-full bg-ink/15" />
            <span className="block h-2.5 w-5/6 rounded-full bg-ink/15" />
            <span className="block h-2.5 w-2/3 rounded-full bg-ink/15" />
          </span>
        </div>

        {/* Snack card zone */}
        <div data-pet-zone="snack" className={`${zoneCls('snack')} flex flex-col items-center justify-center gap-1 p-3`} style={{ right: '4%', top: 66, width: '42%', height: 124 }}>
          <Cookie size={30} className="text-[#B97C4C]" />
          <span className="font-pixel text-sm font-bold">Snack Card</span>
          <span className="text-[11px] font-semibold text-ink-soft">park a hungry buddy here</span>
        </div>

        {/* Big button zone */}
        <div data-pet-zone="button" className={`${zoneCls('button')} flex items-center justify-center`} style={{ left: '50%', top: 216, transform: 'translateX(-50%)', width: 190, height: 52, borderRadius: 999 }}>
          <span className="font-pixel text-base font-bold">★ Big Button ★</span>
        </div>

        {/* Footer zone */}
        <div data-pet-zone="footer" className={`${zoneCls('footer')} flex items-center justify-center`} style={{ left: 0, right: 0, bottom: 0, height: 42, borderLeft: 0, borderRight: 0, borderBottom: 0, borderRadius: 0 }}>
          <span className="text-xs font-bold text-ink-soft">Footer — a cozy place to rest</span>
        </div>

        {/* Draggable pet */}
        <div
          data-pet-drag="1"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          title={`Drag ${pet.name} onto an element`}
          className={`absolute z-30 flex touch-none cursor-grab select-none flex-col items-center transition-transform active:cursor-grabbing ${dragging ? 'scale-105' : ''}`}
          style={{
            left: pos ? pos.x : '50%',
            top: pos ? pos.y : '46%',
            transform: 'translate(-50%,-58%)',
            WebkitUserSelect: 'none',
          }}
        >
          <PetSprite pet={pet} action={currentAction} size={88} />
          <span className="mt-0.5 rounded-md border border-ink bg-[#FFFDF8] px-1.5 py-0.5 font-pixel text-[11px] font-bold leading-none shadow-sm">
            {pet.name}
          </span>
        </div>
      </div>
      <p className="mt-2 text-[11px] font-semibold text-ink-soft">
        Works with mouse and touch (Pointer Events). The pet detects the exact element under your finger — even the little divs inside the cards — highlights it, and stays parked on it when you let go.
      </p>
    </section>
  );
}
