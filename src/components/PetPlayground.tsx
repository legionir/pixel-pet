import { useState } from 'react';
import { BedDouble, Camera, Cookie, Gamepad2, Sparkles, X } from 'lucide-react';
import type { ActionDef, PetSpec } from '../pets/types';
import { PetSprite } from './PetSprite';
import { getRosterIdleAction } from '../pets/pets';
import { playSfx } from '../utils/sound';

interface PlaygroundCard {
  id: string;
  label: string;
  hint: string;
  actionId: string;
  doneLine: string;
  bg: string;
  Icon: typeof Cookie;
}

const CARDS: PlaygroundCard[] = [
  { id: 'snack', label: 'Snack Bowl', hint: 'Drag a hungry buddy here', actionId: 'eat', doneLine: '“yum yum yum!”', bg: '#FFF3C4', Icon: Cookie },
  { id: 'nap', label: 'Nap Corner', hint: 'Drag a sleepy buddy here', actionId: 'sleep', doneLine: '“zzz…”', bg: '#EEE6FF', Icon: BedDouble },
  { id: 'dance', label: 'Dance Floor', hint: 'Drag a party buddy here', actionId: 'dance', doneLine: '“party time!!”', bg: '#D9FBF3', Icon: Sparkles },
  { id: 'booth', label: 'Photo Booth', hint: 'Drag a model buddy here', actionId: 'happy', doneLine: '“cheese!” 📸', bg: '#FFE3EC', Icon: Camera },
];

interface PetPlaygroundProps {
  pets: PetSpec[];
  roomIds: Set<string>;
  allActions: ActionDef[];
}

/** Demo: pets are live HTML/SVG content you can grab and drop onto ordinary
 *  HTML cards — dropping makes the pet perform the card's action right there. */
export function PetPlayground({ pets, roomIds, allActions }: PetPlaygroundProps) {
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [carryingId, setCarryingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [message, setMessage] = useState('Drag a pet onto a card — or click a pet to pick it up, then click a card to drop it.');

  const idleFallback = allActions.find((a) => a.id === 'idle') ?? allActions[0];
  const members = pets.filter((p) => roomIds.has(p.id));
  const candidates = (members.length ? members : pets).slice(0, 8);
  const placedIds = new Set(Object.values(placed));
  const tray = candidates.filter((p) => !placedIds.has(p.id));
  const petById = (id: string) => pets.find((p) => p.id === id);

  const placeOn = (card: PlaygroundCard, petId: string | null) => {
    if (!petId) return;
    const pet = petById(petId);
    if (!pet) return;
    setPlaced((prev) => {
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) if (v !== petId) next[k] = v;
      next[card.id] = petId;
      return next;
    });
    setCarryingId(null);
    setDragOverId(null);
    playSfx('happy');
    setMessage(`${pet.name} hopped onto the ${card.label} — ${card.doneLine}`);
  };

  const takeOff = (cardId: string) => {
    const petId = placed[cardId];
    const pet = petId ? petById(petId) : undefined;
    setPlaced((prev) => {
      const next = { ...prev };
      delete next[cardId];
      return next;
    });
    playSfx('click');
    setMessage(pet ? `${pet.name} hopped back down. Drag them somewhere else!` : 'Card cleared.');
  };

  const toggleCarrying = (id: string) => {
    playSfx('click');
    setCarryingId((cur) => {
      const next = cur === id ? null : id;
      const pet = petById(id);
      if (pet) setMessage(next ? `You picked up ${pet.name} — now click a card to drop them.` : `Put ${pet.name} back down. Drag a pet onto a card to play!`);
      return next;
    });
  };

  return (
    <section className="pixel-card p-5">
      <h2 className="font-pixel text-2xl font-bold flex items-center gap-2">
        <Gamepad2 size={24} /> HTML Playground — drag &amp; drop demo
      </h2>
      <p className="text-sm text-ink-soft mt-2 max-w-3xl leading-relaxed">
        These pets are just living HTML — grab one and drop it on a card and it plays right there on the card.
        (On touch screens: tap a pet to pick it up, then tap a card.){' '}
        {members.length === 0 && <span className="font-bold text-pinky">The room is empty right now, so the demo borrows the first pets — invite room pets above and they'll appear here.</span>}
      </p>
      <p className="mt-2 inline-block rounded-lg border-2 border-ink bg-paper px-3 py-1.5 text-xs font-bold">{message}</p>

      {/* Pet tray */}
      <div className="mt-4 rounded-2xl border-2 border-dashed border-ink/40 bg-paper/70 p-3">
        <p className="mb-2 text-[11px] font-black uppercase tracking-wider text-ink-soft">Pet tray — drag me!</p>
        {tray.length === 0 ? (
          <p className="py-3 text-center text-sm font-semibold text-ink-soft">Everyone's out playing on a card — tap a card's × to pick a pet back up.</p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {tray.map((p) => {
              const act = allActions.find((a) => a.id === getRosterIdleAction(p)) ?? idleFallback;
              const carrying = carryingId === p.id;
              return (
                <div
                  key={p.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', p.id);
                    e.dataTransfer.effectAllowed = 'move';
                    setCarryingId(p.id);
                  }}
                  onDragEnd={() => setDragOverId(null)}
                  onClick={() => toggleCarrying(p.id)}
                  title={`Drag ${p.name} onto a card (or click to pick up)`}
                  className={`flex w-24 cursor-grab flex-col items-center rounded-2xl border-2 px-2 pb-2 pt-1.5 shadow-[3px_3px_0_#2A2433] transition active:cursor-grabbing ${
                    carrying ? 'border-pinky bg-[#FFE3EC] -translate-y-1 ring-2 ring-pinky' : 'border-ink bg-[#FFFDF8] hover:-translate-y-0.5'
                  }`}
                >
                  <PetSprite pet={p} action={act} size={56} showShadow={false} />
                  <span className="mt-1 w-full truncate text-center font-pixel text-[13px] font-bold leading-none">{p.name}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Drop cards */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {CARDS.map((card) => {
          const petId = placed[card.id];
          const pet = petId ? petById(petId) : undefined;
          const act = pet ? (allActions.find((a) => a.id === card.actionId) ?? idleFallback) : idleFallback;
          const isOver = dragOverId === card.id;
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOverId(card.id); }}
              onDragLeave={() => setDragOverId((cur) => (cur === card.id ? null : cur))}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData('text/plain') || carryingId;
                placeOn(card, id);
              }}
              onClick={() => { if (carryingId) placeOn(card, carryingId); }}
              className={`relative flex min-h-[210px] flex-col items-center justify-center rounded-2xl border-2 px-3 pb-3 pt-8 text-center transition ${
                isOver ? 'border-pinky shadow-[4px_4px_0_#FF6B93] -translate-y-1' : 'border-ink shadow-[3px_3px_0_#2A2433]'
              } ${carryingId ? 'cursor-pointer' : ''}`}
              style={{ backgroundColor: card.bg }}
            >
              <span className="absolute left-1/2 top-2.5 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap font-pixel text-sm font-bold">
                <Icon size={15} strokeWidth={2.5} /> {card.label}
              </span>
              {pet ? (
                <>
                  <span className="animate-pop">
                    <PetSprite pet={pet} action={act} size={92} />
                  </span>
                  <span className="mt-1 font-pixel text-base font-bold leading-none">{pet.name}</span>
                  <span className="text-xs font-bold text-ink-soft">{card.doneLine}</span>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); takeOff(card.id); }}
                    aria-label={`Take ${pet.name} off the ${card.label}`}
                    title="Pick the pet back up"
                    className="absolute right-2 top-2 flex size-6 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-white"
                  >
                    <X size={13} strokeWidth={3} />
                  </button>
                </>
              ) : (
                <>
                  <span className="font-pixel text-3xl text-ink/25">?</span>
                  <span className="mt-1 text-xs font-semibold text-ink-soft">{card.hint}</span>
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
