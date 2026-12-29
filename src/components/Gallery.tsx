import { useMemo, useState, type CSSProperties } from 'react';
import { ArrowRight, Heart, Home, Pause, Play, Search, SlidersHorizontal, X } from 'lucide-react';
import type { ActionDef, PetSpec } from '../pets/types';
import { getRosterIdleAction } from '../pets/pets';
import { BUILTIN_SPECIES } from '../pets/sprites';
import { CATALOG_PETS } from '../pets/catalog';
import { PetSprite } from './PetSprite';
import { PetDialog } from './PetDialog';
import { StatMeter } from './uiBits';
import { MakeItYours } from './MakeItYours';
import { playActionSfx, playSfx } from '../utils/sound';

interface GalleryProps {
  pets: PetSpec[];
  allActions: ActionDef[];
  onCustomize: (petId: string) => void;
  onMakeAction?: (petId: string) => void;
  habitatIds: Set<string>;
  onToggleHabitat: (petId: string) => void;
  favoriteIds: Set<string>;
  onToggleFavorite: (petId: string) => void;
}

type Filter = 'all' | 'custom' | 'classic' | 'favorites';
const FILTERS = [
  ['all', 'All pets'],
  ['custom', 'Custom species'],
  ['classic', 'Classic species'],
  ['favorites', 'Favorites'],
] as const;
const FEATURED = [
  'boba-lulu',
  'cacto-tighi',
  'mush-gholi',
  'jelly-noora',
  'dumpli-gerdoo',
  'star-sooso',
  'moon-mahtab',
  'drago-jeragheh',
  'axo-labkhand',
  'snail-kahkeshan',
  'mimi-moss',
  'pippa-puff',
];
const PAGE_SIZE = 30;
const FACTORY_IDS = new Set(CATALOG_PETS.map((pet) => pet.id));

export function Gallery({
  pets,
  allActions,
  onCustomize,
  onMakeAction,
  habitatIds,
  onToggleHabitat,
  favoriteIds,
  onToggleFavorite,
}: GalleryProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [playing, setPlaying] = useState(true);
  const [actionId, setActionId] = useState('personality');
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const actionMap = useMemo(() => new Map(allActions.map((action) => [action.id, action])), [allActions]);
  const shown = useMemo(() => {
    const search = query.trim().toLowerCase();
    const featuredOrder = new Map(FEATURED.map((id, index) => [id, index]));
    // Newly painted/imported pets stay visible without paging through the factory roster.
    const order = new Map(
      pets.map((pet, index) => [
        pet.id,
        FACTORY_IDS.has(pet.id) ? (featuredOrder.get(pet.id) ?? FEATURED.length) : -1 - index,
      ]),
    );
    return pets
      .filter((pet) => {
        const isClassic = BUILTIN_SPECIES.includes(pet.species);
        if (filter === 'classic' && !isClassic) return false;
        if (filter === 'custom' && isClassic) return false;
        if (filter === 'favorites' && !favoriteIds.has(pet.id)) return false;
        return (
          !search ||
          [pet.name, pet.title, pet.bio, pet.id, pet.species, ...pet.traits]
            .join(' ')
            .toLowerCase()
            .includes(search)
        );
      })
      .sort((a, b) => (order.get(a.id) ?? FEATURED.length) - (order.get(b.id) ?? FEATURED.length));
  }, [pets, query, filter, favoriteIds]);
  const selectedIndex = shown.findIndex((pet) => pet.id === selectedId);
  const clearFilters = () => {
    setQuery('');
    setFilter('all');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="meadow-gallery">
      <div className="gallery-heading">
        <div>
          <p className="meadow-eyebrow">THE LOCALS</p>
          <h2>
            Meet the meadow<span>.</span>
          </h2>
          <p>
            {pets.length} pets · {habitatIds.size} in the room. Click a companion to get to know them.
          </p>
        </div>
        <button
          type="button"
          className="gallery-help"
          aria-expanded={guideOpen}
          aria-controls="gallery-tips"
          onClick={() => setGuideOpen((open) => !open)}
        >
          New here? <ArrowRight size={15} />
        </button>
      </div>
      {guideOpen && (
        <div id="gallery-tips" className="gallery-tips">
          <b>A little field guide.</b> Open any pet to boop or feed them, try every action, copy their JSON,
          or download PNG and Codex packs. Use the house to invite them to your Habitat, the heart to save a
          local favorite, or Customize to change their look. Studio and Action Lab are for making something
          entirely your own.
        </div>
      )}

      <div className="gallery-toolbar">
        <label className="meadow-search">
          <Search size={18} />
          <span className="sr-only">Search pets</span>
          <input
            type="search"
            placeholder="Find a name, a species, a little personality…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </label>
        <label className="meadow-action-select">
          <SlidersHorizontal size={16} />
          <span>Everyone</span>
          <select
            value={actionId}
            aria-label="Action for all pets"
            onChange={(event) => {
              setActionId(event.target.value);
              setOverrides({});
              if (event.target.value !== 'personality') playActionSfx(event.target.value);
            }}
          >
            <option value="personality">Their own personalities</option>
            {allActions.map((action) => (
              <option key={action.id} value={action.id}>
                {action.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="gallery-show-all"
          onClick={() => { setActionId('personality'); setOverrides({}); playSfx('click'); }}
        >
          Personality default
        </button>
        <button
          type="button"
          className="meadow-icon-btn gallery-pause"
          title={playing ? 'Pause pet animations' : 'Play pet animations'}
          aria-label={playing ? 'Pause pet animations' : 'Play pet animations'}
          aria-pressed={!playing}
          onClick={() => setPlaying((value) => !value)}
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
      </div>
      <div className="gallery-filter-row">
        <div className="gallery-filters" role="group" aria-label="Filter pets">
          {FILTERS.map(([id, label]) => (
            <button
              type="button"
              key={id}
              className="meadow-filter"
              aria-label={label}
              aria-pressed={filter === id}
              onClick={() => {
                setFilter(id);
                setVisibleCount(PAGE_SIZE);
              }}
            >
              {id === 'favorites' && <Heart size={13} />}
              {label}
              {id === 'favorites' && favoriteIds.size > 0 && <span>{favoriteIds.size}</span>}
            </button>
          ))}
        </div>
        <p className="gallery-results" role="status">
          {shown.length === pets.length
            ? `${shown.length} little personalities`
            : `${shown.length} of ${pets.length} companions`}
        </p>
      </div>

      {shown.length === 0 ? (
        <div className="meadow-empty">
          <FlowerPlaceholder />
          <h3>
            {filter === 'favorites' ? 'A little room for your favorites.' : 'No little friends found here.'}
          </h3>
          <p>
            {filter === 'favorites'
              ? 'Tap a heart on any pet to keep them close. Favorites stay on this device.'
              : 'Try another name, species, or trait. Your next companion is out there.'}
          </p>
          <button type="button" className="meadow-btn meadow-btn-dark" onClick={clearFilters}>
            Show all pets <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <>
          <ul className="meadow-pets" aria-label="Pet companions">
            {shown.slice(0, visibleCount).map((pet) => {
              const current =
                actionMap.get(overrides[pet.id] ?? (actionId === 'personality' ? getRosterIdleAction(pet) : actionId)) ??
                allActions[0];
              const inRoom = habitatIds.has(pet.id);
              const isFavorite = favoriteIds.has(pet.id);
              return (
                <li key={pet.id}>
                  <article
                    data-pet-id={pet.id}
                    className="meadow-pet-card"
                    style={{ '--pet': pet.palette.body } as CSSProperties}
                  >
                    <button
                      type="button"
                      className="meadow-tile"
                      onClick={() => {
                        playSfx('click');
                        setSelectedId(pet.id);
                      }}
                      title={`View ${pet.name} — spotlight, actions & frames`}
                      aria-label={`View ${pet.name} details`}
                    >
                      <span className="tile-species">
                        {BUILTIN_SPECIES.includes(pet.species) ? 'CLASSIC' : 'CUSTOM'}
                      </span>
                      {inRoom && (
                        <span className="tile-in-room">
                          <Home size={12} /> IN YOUR ROOM
                        </span>
                      )}
                      <div className="tile-sprite">
                        <PetSprite pet={pet} action={current} size={112} playing={playing} />
                      </div>
                      <span className="meadow-tile-name" role="heading" aria-level={3}>
                        {pet.name}
                      </span>
                      <span className="meadow-tile-title">{pet.title}</span>
                      <span className="tile-trait">{pet.traits.slice(0, 2).join(' · ')}</span>
                    </button>
                    <details className="tile-controls">
                      <summary>Actions &amp; stats</summary>
                      <label className="tile-action-picker">
                        <span className="sr-only">Action for {pet.name}</span>
                        <select
                          aria-label={`Action for ${pet.name}`}
                          value={current.id}
                          onChange={(event) => {
                            const id = event.target.value;
                            setOverrides((previous) => ({ ...previous, [pet.id]: id }));
                            playActionSfx(id);
                          }}
                        >
                          {allActions.filter((action) => action.category === 'builtin' ||
                            action.id === current.id || action.id === pet.onPetAction ||
                            action.id === pet.onFeedAction || action.id in (pet.actionQuotes ?? {}))
                            .map((action) => <option key={action.id} value={action.id}>{action.name}</option>)}
                        </select>
                      </label>
                      <div className="tile-stats">
                        <StatMeter compact label="Energy" value={pet.stats.energy} color="#FF8A5B" />
                        <StatMeter compact label="Focus" value={pet.stats.focus} color="#5B8DEF" />
                        <StatMeter compact label="Chaos" value={pet.stats.chaos} color="#B794F6" />
                        <StatMeter compact label="Charm" value={pet.stats.charm} color="#FF6B93" />
                      </div>
                    </details>
                    <div className="meadow-tile-footer">
                      <button type="button" className="tile-customize" onClick={() => onCustomize(pet.id)}>
                        Customize <ArrowRight size={12} />
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          className="tile-icon"
                          aria-label={
                            inRoom ? `Remove ${pet.name} from the habitat` : `Add ${pet.name} to the habitat`
                          }
                          aria-pressed={inRoom}
                          title={inRoom ? 'Lives in the Habitat — click to move out' : 'Add to the Habitat'}
                          onClick={() => {
                            playSfx('click');
                            onToggleHabitat(pet.id);
                          }}
                        >
                          <Home size={15} />
                        </button>
                        <button
                          type="button"
                          className="tile-icon tile-heart"
                          aria-label={`${isFavorite ? 'Remove' : 'Add'} ${pet.name} ${isFavorite ? 'from' : 'to'} favorites`}
                          aria-pressed={isFavorite}
                          title={isFavorite ? 'Remove favorite' : 'Save favorite on this device'}
                          onClick={() => onToggleFavorite(pet.id)}
                        >
                          <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
          {visibleCount < shown.length && (
            <div className="gallery-load-more">
              <p>
                {Math.min(visibleCount, shown.length)} of {shown.length} companions. There is always someone
                new to meet.
              </p>
              <button
                type="button"
                className="meadow-btn"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              >
                Meet {Math.min(PAGE_SIZE, shown.length - visibleCount)} more <ArrowDownIcon />
              </button>
              <button
                type="button"
                className="gallery-show-all"
                onClick={() => setVisibleCount(shown.length)}
              >
                Show everyone
              </button>
            </div>
          )}
        </>
      )}
      <details className="gallery-code-guide">
        <summary>Make it yours — pets, actions &amp; needs</summary>
        <MakeItYours />
      </details>
      {selectedIndex >= 0 && (
        <PetDialog
          pets={shown}
          index={selectedIndex}
          allActions={allActions}
          onClose={() => setSelectedId(null)}
          onNavigate={(index) => setSelectedId(shown[index].id)}
          onCustomize={(id) => {
            setSelectedId(null);
            onCustomize(id);
          }}
          onMakeAction={onMakeAction}
          inHabitat={habitatIds.has(shown[selectedIndex].id)}
          onToggleHabitat={onToggleHabitat}
          isFavorite={favoriteIds.has(shown[selectedIndex].id)}
          onToggleFavorite={(id) => {
            onToggleFavorite(id);
            if (filter === 'favorites' && favoriteIds.has(id)) setSelectedId(null);
          }}
        />
      )}
    </div>
  );
}

function ArrowDownIcon() {
  return <ArrowRight size={16} style={{ transform: 'rotate(90deg)' }} />;
}
function FlowerPlaceholder() {
  return (
    <span className="empty-pixel-flower" aria-hidden="true">
      ✳
    </span>
  );
}
