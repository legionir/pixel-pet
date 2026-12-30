import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Brush,
  Check,
  Code2,
  Copy,
  Download,
  Flower2,
  Gamepad2,
  FileCode2,
  Heart,
  Home,
  LayoutGrid,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import type { ActionDef, PetPack, PetSpec } from '../pets/types';
import { BUILTIN_ACTIONS } from '../pets/actions';
import { PetSprite } from './PetSprite';
import { downloadJSON } from '../utils/export';
import { useReducedMotion } from '../hooks/useReducedMotion';

export type DemoView = 'habitat' | 'gallery' | 'customize' | 'actions' | 'guide' | 'studio' | 'playground' | 'api' | 'agent';

interface DemoShellProps {
  children: ReactNode;
  view: DemoView;
  onViewChange: (view: DemoView) => void;
  pets: PetSpec[];
  allActions: ActionDef[];
  roomCount: number;
  muted: boolean;
  onToggleSound: () => void;
  onOpenCode: () => void;
  getPack: () => PetPack;
}

const PARADE_IDS = [
  'boba-lulu',
  'star-sooso',
  'drago-jeragheh',
  'mimi-moss',
  'fox-akhgar',
  'moon-mahtab',
  'dumpli-gerdoo',
  'cinder',
  'owl-hoohoo',
  'pippa-puff',
  'pen-shalgardan',
  'ribbit',
];
const NAV = [
  { id: 'gallery', label: 'Pets', Icon: LayoutGrid },
  { id: 'habitat', label: 'Habitat', Icon: Home },
  { id: 'playground', label: 'Playground', Icon: Gamepad2 },
  { id: 'studio', label: 'Studio', Icon: Brush },
  { id: 'actions', label: 'Action Lab', Icon: Wand2 },
  { id: 'guide', label: 'Guide', Icon: BookOpen },
  { id: 'api', label: 'API', Icon: FileCode2 },
  { id: 'agent', label: 'Agent', Icon: Code2 },
] as const;

export function DemoShell({
  children,
  view,
  onViewChange,
  pets,
  allActions,
  roomCount,
  muted,
  onToggleSound,
  onOpenCode,
  getPack,
}: DemoShellProps) {
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const reducedMotion = useReducedMotion();
  const walk = BUILTIN_ACTIONS.find((action) => action.id === 'walk')!;
  const parade = PARADE_IDS.map((id) => pets.find((pet) => pet.id === id)).filter(
    (pet): pet is PetSpec => !!pet,
  );
  const bodyCount = new Set(pets.map((pet) => pet.species)).size;

  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copyPack = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(getPack(), null, 2));
      setStatus('Full meadow pack copied. Ready to share!');
    } catch {
      setStatus('Clipboard unavailable. Use Download JSON or Code / Export instead.');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(''), 4500);
  };
  const explore = () => {
    onViewChange('gallery');
    document
      .getElementById('workspace')
      ?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
  };

  return (
    <div className="demo-shell">
      <a href="#workspace" className="skip-link">
        Skip to playground
      </a>
      <header className="meadow-hero">
        <div className="meadow-wrap meadow-topbar">
          <a
            href="#"
            className="meadow-brand"
            aria-label="Pixel Meadow home"
            onClick={(event) => {
              event.preventDefault();
              onViewChange('gallery');
              window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
            }}
          >
            <span className="brand-flower">
              <Flower2 size={23} strokeWidth={2.5} />
            </span>
            <span>
              PIXELPET<span className="brand-divider">/</span>
              <span className="brand-caption">a little digital life</span>
            </span>
          </a>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="meadow-icon-btn"
              onClick={onToggleSound}
              aria-label={muted ? 'Turn sound on' : 'Mute sound'}
              title={muted ? 'Turn sound on' : 'Mute sound'}
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <button type="button" className="meadow-btn meadow-btn-small" onClick={onOpenCode}>
              <Code2 size={16} /> Code / Export
            </button>
            <a
              className="meadow-github"
              href="https://github.com/legionir/pixel-pet"
              target="_blank"
              rel="noreferrer"
            >
              GitHub <ArrowUpRight size={15} />
            </a>
          </div>
        </div>

        <div className="meadow-wrap meadow-intro">
          <div className="meadow-intro-copy">
            <p className="meadow-eyebrow">
              <span className="meadow-live-dot" /> A SMALL WORLD. A LOT OF PERSONALITY.
            </p>
            <h1>
              Pixel Meadow
              <span className="hero-pixel-spark" aria-hidden="true">
                ✳
              </span>
            </h1>
            <p className="meadow-description">
              Meet your next tiny companion. A meadow full of curious creatures to play with, make your own,
              and take anywhere.
            </p>
            <div className="meadow-hero-actions">
              <button type="button" className="meadow-btn meadow-btn-dark" onClick={explore}>
                Meet the pets <ArrowDown size={17} />
              </button>
              <button type="button" className="meadow-btn" onClick={() => void copyPack()}>
                <Copy size={16} /> Copy full pack
              </button>
              <button
                type="button"
                className="meadow-download"
                onClick={() => downloadJSON(getPack(), 'pixel-meadow-pack.json')}
              >
                <Download size={17} /> Download JSON
              </button>
            </div>
            <p className="meadow-export-note">No sign-up. Open source. Made of 24 × 24 little pixels.</p>
          </div>
          <aside className="meadow-field-note" aria-label="About the meadow">
            <span className="field-note-tag">FIELD NOTES / 001</span>
            <div className="field-note-pet" aria-hidden="true">
              {parade[0] && (
                <PetSprite
                  pet={parade[0]}
                  action={BUILTIN_ACTIONS[0]}
                  size={78}
                  playing={!paused}
                  showShadow={false}
                />
              )}
            </div>
            <p>
              Small pixels.
              <br />
              <span>Big personalities.</span>
            </p>
            <div className="field-note-rule" />
            <span className="field-note-caption">Find a friend. Make a little magic.</span>
            <Heart size={16} className="field-note-heart" />
          </aside>
        </div>

        <div className="meadow-census meadow-wrap" aria-label="Meadow statistics">
          <span>
            <b>{pets.length}</b> companions
          </span>
          <i aria-hidden="true" />
          <span>
            <b>{bodyCount}</b> body shapes
          </span>
          <i aria-hidden="true" />
          <span>
            <b>{allActions.length}</b> animations
          </span>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-pressed={paused}
            disabled={reducedMotion}
            className="parade-control"
          >
            {paused || reducedMotion ? <Play size={13} /> : <Pause size={13} />}
            {reducedMotion ? 'Reduced motion' : paused ? 'Play parade' : 'Pause parade'}
          </button>
        </div>
        <div className={`meadow-parade ${paused ? 'is-paused' : ''}`} aria-hidden="true">
          <div className="parade-track">
            {[0, 1].map((copy) => (
              <div className="parade-group" key={copy}>
                {parade.map((pet) => (
                  <div className="parade-sprite" key={pet.id}>
                    <PetSprite pet={pet} action={walk} size={88} playing={!paused} showShadow={false} />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="parade-flower flower-one" />
          <div className="parade-flower flower-two" />
          <div className="parade-flower flower-three" />
        </div>
      </header>

      <div className="meadow-nav-bar">
        <div className="meadow-wrap meadow-nav-inner">
          <nav aria-label="Main navigation" className="meadow-nav">
            {NAV.map(({ id, label, Icon }) => (
              <button
                type="button"
                key={id}
                className="meadow-nav-item"
                aria-label={label}
                aria-current={view === id || (id === 'gallery' && view === 'customize') ? 'page' : undefined}
                onClick={() => onViewChange(id)}
              >
                <Icon size={17} /> {id === 'playground' || id === 'actions' ? <>
                  <span className="nav-label-long">{label}</span>
                  <span className="nav-label-short">{id === 'playground' ? 'Play' : 'Actions'}</span>
                </> : label}
                {id === 'habitat' && roomCount > 0 && <span className="nav-room-count">{roomCount}</span>}
              </button>
            ))}
          </nav>
          <span className="meadow-nav-note">
            <span /> Everything saves on this device
          </span>
        </div>
      </div>

      <main id="workspace" className="meadow-wrap meadow-workspace" tabIndex={-1}>
        {children}
      </main>

      <section className="meadow-invitation">
        <div className="meadow-wrap invitation-inner">
          <div>
            <p className="meadow-eyebrow">YOUR NEXT LITTLE SIDE PROJECT</p>
            <h2>A friend for every corner of your screen.</h2>
            <p>Paint a new companion, dream up an animation, or take your favorite to Codex.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="meadow-btn meadow-btn-dark"
              onClick={() => {
                onViewChange('studio');
                document
                  .getElementById('workspace')
                  ?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
              }}
            >
              <Brush size={16} /> Make a pet
            </button>
            <button type="button" className="meadow-btn" onClick={onOpenCode}>
              <Code2 size={16} /> Get the code
            </button>
          </div>
        </div>
      </section>
      <footer className="meadow-wrap meadow-footer">
        <span>
          <Flower2 size={17} /> Pixel Meadow <span className="footer-byline">by PixelPet</span>
        </span>
        <p>
          A little company for your digital day.{' '}
          <a href="https://github.com/legionir/pixel-pet/blob/main/LICENSE" target="_blank" rel="noreferrer">
            MIT licensed <ArrowUpRight size={12} />
          </a>
        </p>
      </footer>
      {status && (
        <div className="meadow-toast" role="status">
          {status.startsWith('Full') && <Check size={16} />}
          {status}
        </div>
      )}
    </div>
  );
}
