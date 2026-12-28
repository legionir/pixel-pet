import { Users, UserPlus, UserMinus, Trash2, X } from 'lucide-react';
import type { ActionDef, PetSpec } from '../pets/types';
import { getRosterIdleAction } from '../pets/pets';
import { PetSprite } from './PetSprite';
import { playSfx } from '../utils/sound';

interface RoomPickerProps {
  pets: PetSpec[];
  allActions: ActionDef[];
  roomIds: Set<string>;
  onToggleRoom: (petId: string) => void;
  onSetRoom: (ids: string[]) => void;
}

/** The room picker shown under the Habitat stage: click a character to invite them
 *  into the room (they appear on stage instantly), click again to move them out. */
export function RoomPicker({ pets, allActions, roomIds, onToggleRoom, onSetRoom }: RoomPickerProps) {
  const idleFallback = allActions.find((a) => a.id === 'idle') ?? allActions[0];
  const members = pets.filter((p) => roomIds.has(p.id));

  const toggle = (id: string) => {
    playSfx('click');
    onToggleRoom(id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pixel-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-pixel text-2xl font-bold flex items-center gap-2">
              <Users size={24} /> Who lives in the room?
            </h2>
            <p className="text-sm text-ink-soft mt-2 max-w-2xl leading-relaxed">
              The room starts <b>empty</b>. Click any character below and they move into the room above right away —
              click them again to move them out. Your guest list is saved automatically.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              disabled={members.length === pets.length}
              onClick={() => { playSfx('click'); onSetRoom(pets.map((p) => p.id)); }}
              className="pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-minty disabled:opacity-40"
            >
              <UserPlus size={14} /> Invite everyone
            </button>
            <button
              type="button"
              disabled={members.length === 0}
              onClick={() => { playSfx('click'); onSetRoom([]); }}
              className="pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#FF8FA3] text-white disabled:opacity-40"
            >
              <Trash2 size={14} /> Clear room
            </button>
          </div>
        </div>
        <p className="mt-3 font-pixel text-sm">
          {members.length} <span className="text-ink-soft">of {pets.length} characters are in the room</span>
        </p>
      </div>

      {/* Current residents */}
      <section className="pixel-card p-5">
        <h3 className="font-pixel text-lg font-bold mb-3">In the room now</h3>
        {members.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-ink/40 bg-paper px-4 py-8 text-center">
            <p className="font-pixel text-base text-ink-soft">🎈 Nobody's home yet…</p>
            <p className="text-xs font-semibold text-ink-soft mt-1">Invite your first buddy from the characters below and watch them move in upstairs.</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            {members.map((p) => {
              const act = allActions.find((a) => a.id === getRosterIdleAction(p)) ?? idleFallback;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggle(p.id)}
                  title={`Move ${p.name} out of the room`}
                  className="relative flex w-28 flex-col items-center rounded-2xl border-2 border-ink bg-[#FFFDF8] px-2 pb-2.5 pt-2 shadow-[3px_3px_0_#2A2433] transition hover:-translate-y-0.5"
                >
                  <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full border-2 border-ink bg-[#FF8FA3] text-white">
                    <X size={12} strokeWidth={3} />
                  </span>
                  <span
                    className="flex w-full items-center justify-center rounded-xl border-2 border-ink/15 py-1.5"
                    style={{ backgroundColor: p.palette.body, backgroundImage: `linear-gradient(180deg, ${p.palette.body} 0%, rgba(255,255,255,0.78) 100%)` }}
                  >
                    <PetSprite pet={p} action={act} size={62} />
                  </span>
                  <span className="mt-1.5 w-full truncate text-center font-pixel text-sm font-bold leading-none">{p.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* All characters */}
      <section className="pixel-card p-5">
        <h3 className="font-pixel text-lg font-bold mb-1">All characters</h3>
        <p className="text-xs font-semibold text-ink-soft mb-4">Click a character to add them to the room — click again to take them out.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {pets.map((p) => {
            const inRoom = roomIds.has(p.id);
            const act = allActions.find((a) => a.id === getRosterIdleAction(p)) ?? idleFallback;
            const zipMatch = p.id.match(/^z(\d)-/);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(p.id)}
                aria-pressed={inRoom}
                title={inRoom ? `Move ${p.name} out of the room` : `Invite ${p.name} into the room`}
                className={`relative flex flex-col items-center rounded-2xl border-2 border-ink px-3 pb-3 pt-2 text-center transition-all ${
                  inRoom
                    ? 'bg-[#FFFDF8] shadow-[5px_5px_0_#2A2433] ring-2 ring-pinky -translate-y-0.5'
                    : 'bg-card shadow-[3px_3px_0_#2A2433] hover:-translate-y-0.5'
                }`}
              >
                <span
                  className="relative flex w-full items-center justify-center rounded-xl border-2 border-ink/15 overflow-hidden"
                  style={{ backgroundColor: p.palette.body, backgroundImage: `linear-gradient(180deg, ${p.palette.body} 0%, rgba(255,255,255,0.78) 100%)`, minHeight: 104 }}
                >
                  <span className="pointer-events-none absolute inset-0 opacity-20" style={{ background: 'radial-gradient(circle at 50% 35%, #FFFFFF 0%, transparent 70%)' }} />
                  <span className="relative my-1">
                    <PetSprite pet={p} action={act} size={80} />
                  </span>
                  {zipMatch && (
                    <span className="absolute left-1.5 top-1.5 rounded bg-ink px-1.5 py-0.5 font-silk text-[8px] font-bold text-white tracking-wider">
                      ZIP {zipMatch[1]}
                    </span>
                  )}
                </span>
                <span className="mt-2 w-full truncate font-pixel text-lg font-bold leading-none">{p.name}</span>
                <span className="mt-1 w-full truncate text-[11px] font-bold text-pinky leading-tight">{p.title}</span>
                <span
                  className={`mt-2 inline-flex items-center gap-1 rounded-lg border-2 border-ink px-2 py-0.5 text-[11px] font-black ${
                    inRoom ? 'bg-minty text-ink' : 'bg-white text-ink-soft'
                  }`}
                >
                  {inRoom ? (
                    <>
                      <UserMinus size={12} strokeWidth={2.5} /> IN ROOM — tap to remove
                    </>
                  ) : (
                    <>
                      <UserPlus size={12} strokeWidth={2.5} /> Add to room
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
