import { useEffect, useRef, useState } from 'react';
import { X, Download, Upload, Copy, Check, Code2, RotateCcw } from 'lucide-react';
import type { ActionDef, PetSpec } from '../pets/types';
import { getCustomSpecies } from '../pets/sprites';
import { downloadJSON } from '../utils/export';
import { playSfx } from '../utils/sound';

interface CodeModalProps {
  pets: PetSpec[];
  customActions: ActionDef[];
  onImportData: (data: unknown) => { ok: boolean; message: string };
  onResetAll: () => void;
  onClose: () => void;
}

const CODE_SNIPPET = `// Adding an action in code is just declarative keyframes!
import { BUILTIN_ACTIONS } from './pets/actions';

const coffeeTime = {
  id: 'coffee-time',
  name: 'Coffee Break',
  icon: 'cookie',
  category: 'custom',
  description: 'Sips pixel coffee with steam.',
  fps: 4,               // animation speed (1–16 FPS)
  loop: true,
  moveSpeed: 0,         // 0 = stay put; 8 = stroll; 30 = zoomies!
  frames: [
    { id: 'c1', dy: 0, eye: 'normal', mouth: 'smile', prop: 'coffee', armL: 'hold', armR: 'hold' },
    { id: 'c2', dy: -1, eye: 'closed', mouth: 'yum', prop: 'coffee', armL: 'hold', armR: 'hold', emote: 'sparkle' },
  ],
};

// Available FrameSpec tokens:
// eye: normal | wide | happy | closed | sad | heart | wink | focus
// mouth: smile | cat | open | o | sad | flat | yum (omit = species default!)
// prop: laptop | hammer (adds hard hat!) | coffee | onigiri | book | gamepad | flower | ball
// emote: hearts | tear | zzz | note | spark | sparkle | code | steam | question
// armL/armR: down | up | out | wave | hold   leg: stand | left | right | tuck | sit`;

export function CodeModal({ pets, customActions, onImportData, onResetAll, onClose }: CodeModalProps) {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [pasted, setPasted] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(CODE_SNIPPET);
      setCopied(true);
      playSfx('save');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatus({ ok: false, message: 'Clipboard unavailable here — select the snippet text manually.' });
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = onImportData(parsed);
      setStatus(res);
      if (res.ok) playSfx('save');
    } catch {
      setStatus({ ok: false, message: 'Could not read that file as valid JSON.' });
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[#2A2433]/55 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pixel-card w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-card animate-pop">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-ink bg-paper px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-ink bg-butter">
              <Code2 size={18} />
            </span>
            <h3 className="font-pixel text-2xl font-bold">For Developers & Export</h3>
          </div>
          <button type="button" onClick={onClose} className="pixel-btn p-1.5 bg-white" aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Code snippet */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-pixel text-lg font-bold">Declarative Action Schema</h4>
              <button type="button" onClick={copyCode} className="pixel-btn px-2.5 py-1 text-xs">
                {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied!' : 'Copy Snippet'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl border-2 border-ink bg-[#211C2E] p-4 text-[11px] sm:text-xs leading-relaxed text-[#C9F7E7] font-mono">
              <code>{CODE_SNIPPET}</code>
            </pre>
            <p className="text-xs text-ink-soft leading-relaxed">
              Each pet is also just data (<code className="font-mono font-bold">palette</code>, <code className="font-mono font-bold">stats</code>, <code className="font-mono font-bold">personalityId</code>, <code className="font-mono font-bold">pixelEdits</code>) — recolors, markings and personality weights apply automatically through <code className="font-mono font-bold">renderPetMatrix()</code>.
            </p>
          </section>

          {/* Export / Import */}
          <section className="rounded-xl border-2 border-ink bg-paper/60 p-4 space-y-3">
            <h4 className="font-pixel text-lg font-bold">Share Your Custom Pets & Actions</h4>
            <p className="text-xs text-ink-soft">
              Download a JSON bundle of your customized pets and custom actions, or load one back in. You can also export individual actions from the Action Lab cards as PNG sprite sheets!
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  downloadJSON({ app: 'bitbuddy', version: 2, species: getCustomSpecies(), pets, customActions }, 'bitbuddy-custom-pack.json');
                  playSfx('save');
                  setStatus({ ok: true, message: 'Downloaded bitbuddy-custom-pack.json!' });
                }}
                className="pixel-btn pixel-btn-mint px-4 py-2 text-xs"
              >
                <Download size={15} /> Export My Custom Pack (.json)
              </button>

              <button type="button" onClick={() => fileRef.current?.click()} className="pixel-btn px-4 py-2 text-xs bg-white">
                <Upload size={15} /> Import .json Pack
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold">Or paste a pack JSON (e.g. one an AI agent generated):</label>
              <textarea
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
                rows={5}
                placeholder='{ "species": [...], "pets": [...], "customActions": [...] }'
                className="w-full rounded-lg border-2 border-ink bg-white p-2 font-mono text-[11px]"
              />
              <button
                type="button"
                disabled={!pasted.trim()}
                onClick={() => {
                  try {
                    const res = onImportData(JSON.parse(pasted));
                    setStatus(res);
                    if (res.ok) {
                      playSfx('save');
                      setPasted('');
                    }
                  } catch {
                    setStatus({ ok: false, message: 'That text is not valid JSON.' });
                  }
                }}
                className="pixel-btn px-4 py-2 text-xs bg-butter disabled:opacity-50"
              >
                <Upload size={15} /> Import pasted JSON
              </button>
            </div>

            {status && (
              <div className={`rounded-lg border-2 px-3 py-2 text-xs font-bold ${status.ok ? 'border-ink bg-minty/50' : 'border-[#D93D55] bg-[#FFE1E7]'}`}>
                {status.message}
              </div>
            )}
          </section>

          {/* Factory reset */}
          <section className="rounded-xl border-2 border-[#D93D55]/40 bg-[#FFF1F3] p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-pixel text-base font-bold text-[#A32038]">Factory Reset Everything</h4>
              <p className="text-xs text-ink-soft">Restores all factory pets, species & actions and removes your imports and edits.</p>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setConfirmReset(false)} className="pixel-btn px-3 py-2 text-xs bg-white">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                    setStatus({ ok: true, message: 'Everything restored to factory defaults!' });
                    playSfx('save');
                  }}
                  className="pixel-btn px-3 py-2 text-xs bg-[#FF5D73] text-white"
                >
                  Yes, reset all
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmReset(true)} className="pixel-btn px-3 py-2 text-xs bg-white text-[#D93D55]">
                <RotateCcw size={14} /> Reset Data
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
