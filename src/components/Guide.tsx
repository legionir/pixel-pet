import { useState } from 'react';
import { BookOpen, Check, Copy, ExternalLink, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { BUILTIN_ACTIONS as ENGINE_ACTIONS } from '../pets/actions';
import { SPECIES_META } from '../pets/sprites';
import { playSfx } from '../utils/sound';

const PROMPT_FA = `با استفاده از راهنمای پیکسل‌پت (https://raw.githubusercontent.com/legionir/pixel-pet/main/docs/AGENT_GUIDE.md)، یک پک با N شخصیت جدید بساز: [توضیحشان بده]. هرجا گونه‌ی آماده جور نبود، گونه‌ی جدید را با پیکسل‌آرت ۲۴ ستونی طبق بخش ۴ طراحی کن. به هر شخصیت پالت رنگ، آمار، شخصیت، جمله‌ها و actionQuotes بده، به‌علاوه یک اکشن امضای اختصاصی. لازم نیست گونه‌ها واقعی باشند. فقط JSON پک را برگردان.`;

const PROMPT_EN = `Using the PixelPet agent guide (https://raw.githubusercontent.com/legionir/pixel-pet/main/docs/AGENT_GUIDE.md), create a pack with N new characters: [describe them]. Use built-in species where they fit; otherwise design a custom species as 24-column pixel art following §4. Give each pet a palette, stats, personality, quotes and actionQuotes, plus one signature custom action. Species do not have to be real. Return only the JSON pack.`;

const LINKS: { label: string; href: string }[] = [
  { label: 'Agent guide (raw)', href: 'https://raw.githubusercontent.com/legionir/pixel-pet/main/docs/AGENT_GUIDE.md' },
  { label: 'Playground', href: 'https://legionir.github.io/pixel-pet/examples/playground.html' },
  { label: 'Bundle — <script> (global PixelPet)', href: 'https://legionir.github.io/pixel-pet/lib/pixel-pet.umd.js' },
  { label: 'Bundle — ES module', href: 'https://legionir.github.io/pixel-pet/lib/pixel-pet.js' },
  { label: 'CDN mirror (jsDelivr)', href: 'https://cdn.jsdelivr.net/gh/legionir/pixel-pet@main/lib/pixel-pet.umd.js' },
  { label: 'Frog example pack', href: 'https://raw.githubusercontent.com/legionir/pixel-pet/main/examples/frog-pack.json' },
  { label: 'Ten new pets pack (agent)', href: 'https://raw.githubusercontent.com/legionir/pixel-pet/main/examples/ten-new-pets-pack.json' },
  { label: 'From-zips pack (60 pets)', href: 'https://raw.githubusercontent.com/legionir/pixel-pet/main/examples/from-zips-pack.json' },
];

const CHECKLIST = [
  'One JSON object with species / pets / customActions keys (no comments, no trailing commas).',
  'Every art row ≤ 24 chars, only tokens from §4.3, body roughly y 4–19, face area left as B.',
  'Eyes placed with eyeC0 / eyeY inside the head.',
  'Every pet has id, name, species and palette; the species exists (built-in or in the same pack).',
  'Frame values come only from the lists in §5 (eyes, mouth, arms, legs, props, emotes).',
  'Speech-bubble text short enough (≤ 32 chars).',
];

const TOKENS: [string, string, string][] = [
  ['B', 'body (palette.body)', '#8FB4E8'],
  ['D', 'body shade (auto)', '#556073'],
  ['H', 'body highlight (auto)', '#E3E9F2'],
  ['L', 'belly (palette.belly)', '#FFE3B3'],
  ['A', 'accent (palette.accent)', '#FF9F7A'],
  ['C', 'cheek (palette.cheek)', '#FFAEBB'],
  ['W', 'white', '#FFFFFF'],
  ['S', 'dark screen', '#2E2940'],
  ['G / g', 'light / mid grey', '#B8B3C4'],
  ['Y / y', 'yellow / amber', '#FFD54D'],
  ['R / r', 'red / dark red', '#E04543'],
  ['T', 'sky blue', '#63C7FF'],
  ['P', 'purple', '#B794F6'],
  ['F', 'green', '#52C77A'],
  ['N', 'brown', '#B97C4C'],
  ['O / E', 'ink / outline', '#2A2433'],
];

export function Guide() {
  const [copied, setCopied] = useState<'fa' | 'en' | null>(null);

  const copy = async (text: string, which: 'fa' | 'en') => {
    try {
      await navigator.clipboard.writeText(text);
      playSfx('click');
      setCopied(which);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pixel-card p-5">
        <h2 className="font-pixel text-2xl font-bold flex items-center gap-2">
          <BookOpen size={24} /> Agent Guide
        </h2>
        <p className="text-sm text-ink-soft mt-2 max-w-3xl">
          Everything an AI agent (or a human) needs to invent new pets, body shapes and animations here: pack
          structure, pixel-art rules, colour tokens, actions, the JS bundle API and a ready-made prompt. Paste an
          agent’s JSON back via <b>Code / Export → Import pasted JSON</b> (or the Playground link below) and the new
          pets join the Habitat &amp; Pets pages for good.
        </p>
      </div>

      {/* Prompt template */}
      <section className="pixel-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-butter px-4 py-3">
          <h3 className="font-pixel text-xl font-bold flex items-center gap-2">
            <Terminal size={20} /> Prompt template (§8)
          </h3>
          <div className="flex gap-2">
            <button type="button" onClick={() => copy(PROMPT_FA, 'fa')} className="pixel-btn px-3 py-1.5 text-xs font-bold bg-card">
              {copied === 'fa' ? <Check size={14} /> : <Copy size={14} />} Copy فارسی
            </button>
            <button type="button" onClick={() => copy(PROMPT_EN, 'en')} className="pixel-btn px-3 py-1.5 text-xs font-bold bg-card">
              {copied === 'en' ? <Check size={14} /> : <Copy size={14} />} Copy English
            </button>
          </div>
        </div>
        <div className="p-4 space-y-3">
          <pre dir="rtl" className="whitespace-pre-wrap rounded-xl border-2 border-dashed border-ink/25 bg-paper px-4 py-3 text-[13px] font-semibold leading-7 text-ink/85 text-right">
            {PROMPT_FA}
          </pre>
          <pre dir="ltr" className="whitespace-pre-wrap rounded-xl border-2 border-dashed border-ink/25 bg-paper px-4 py-3 text-left font-mono text-[12px] leading-6 text-ink/75">
            {PROMPT_EN}
          </pre>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Checklist */}
        <section className="pixel-card p-5">
          <h3 className="font-pixel text-xl font-bold flex items-center gap-2 mb-3">
            <ShieldCheck size={20} /> Before returning a pack (§7)
          </h3>
          <ul className="space-y-2.5">
            {CHECKLIST.map((c) => (
              <li key={c} className="flex items-start gap-2.5 text-[13px] font-semibold leading-6 text-ink/80">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 border-ink bg-minty">
                  <Check size={12} strokeWidth={3} />
                </span>
                {c}
              </li>
            ))}
          </ul>
        </section>

        {/* Tokens */}
        <section className="pixel-card p-5">
          <h3 className="font-pixel text-xl font-bold flex items-center gap-2 mb-3">
            <Sparkles size={20} /> Colour tokens (§4.3)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {TOKENS.map(([tok, meaning, color]) => (
              <div key={tok} className="flex items-center gap-2.5 rounded-lg border border-ink/15 bg-paper px-2.5 py-1.5">
                <span
                  className="grid size-7 shrink-0 place-items-center rounded-md border-2 border-ink font-mono text-[11px] font-black"
                  style={{ backgroundColor: color, color: ['#E3E9F2', '#FFE3B3', '#FFFFFF'].includes(color) ? '#2A2433' : '#FFFDF8' }}
                >
                  {tok}
                </span>
                <span className="text-[11px] font-semibold text-ink-soft leading-tight">{meaning}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="pixel-card p-5">
          <h3 className="font-pixel text-xl font-bold mb-3">Built-in species (§4.1)</h3>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(SPECIES_META)
              .filter(([id]) => !id.startsWith('z'))
              .map(([id, meta]) => (
                <span key={id} className="rounded-full border border-ink/40 bg-white px-2.5 py-1 text-[11px] font-bold" title={meta.label}>
                  <span className="font-mono">{id}</span> · {meta.label}
                </span>
              ))}
          </div>
          <p className="text-xs text-ink-soft mt-3">
            Plus the custom species from imported packs (frog, dragon, fox, the 60 zip-pack species with{' '}
            <span className="font-mono">z1-</span>/<span className="font-mono">z2-</span>/<span className="font-mono">z3-</span>/<span className="font-mono">z4-</span>/<span className="font-mono">z5-</span>/<span className="font-mono">z6-</span> badges…)
          </p>
        </section>

        <section className="pixel-card p-5">
          <h3 className="font-pixel text-xl font-bold mb-3">Built-in actions (§5)</h3>
          <div className="flex flex-wrap gap-1.5">
            {ENGINE_ACTIONS.map((a) => (
              <span key={a.id} className="rounded-full border border-ink/40 bg-white px-2.5 py-1 text-[11px] font-bold">
                <span className="font-mono">{a.id}</span> · {a.name}
              </span>
            ))}
          </div>
          <p className="text-xs text-ink-soft mt-3">
            Frame values — eyes: normal · wide · happy · closed · sad · heart · wink · focus; mouth: smile · cat ·
            open · o · sad · flat · yum; arms/legs, props and emotes are listed in the full guide.
          </p>
        </section>
      </div>

      {/* Links + zip packs note */}
      <section className="pixel-card p-5">
        <h3 className="font-pixel text-xl font-bold mb-3">Links &amp; bundled packs</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl border-2 border-ink/20 bg-paper px-3 py-2 text-[13px] font-bold hover:bg-white transition"
            >
              {l.label}
              <ExternalLink size={14} className="shrink-0 text-ink-soft" />
            </a>
          ))}
        </div>
        <p className="text-xs text-ink-soft mt-4 leading-relaxed">
          The 60 characters from the six uploaded zip packs ship with the app (badged <b>ZIP 1–6</b> in the
          Pets page) — they start outside the room, and the room picker under the Habitat stage (or the house button on each pet card) moves a pet into or out of
          the Habitat. That choice is remembered between visits.
        </p>
      </section>
    </div>
  );
}
