# Pixel Meadow — PixelPet Playground

237 tiny pixel pets with real personalities **and** needs. Watch them live in a habitat, test every character × every action in the gallery, recolor and hand‑paint them, build your own animations, and export everything.

**Live demo:** https://legionir.github.io/pixel-pet/

**Pixel Meadow** is the default English demo, with a scrolling parade and stepped pixel cards connected to the complete pet lab.

This repo merges the best parts of three earlier prototypes:

| From | What came over |
| --- | --- |
| **BitBuddy** (base) | Habitat with 4 scenes, personality autopilot, Customize Studio (themes, personality, pixel paint), Action Lab (keyframe editor, templates, PNG sprite‑sheet export), Code/Export packs, chiptune SFX, localStorage |
| **Mochi** | Momo the meadow kitty (new species); Tamagotchi needs (Fullness / Energy / Joy) that drift over time and steer behaviour, mood badge, keyboard steering (← → / A D), Play & Nap quick actions, picket‑fence meadow |
| **Pixel Pals** | Tora (tabby), Biscuit (pup), Clover (lop bunny), Bamboo (panda) as new sprite species, Peep (the bossy chick, originally “Pip”); Gallery with one card per pet + “Everyone” action bar, per‑action speech lines, *Make it yours* data‑driven guide, Play / Think / Grumpy actions, fixed frame‑index bug |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # single self-contained dist/index.html
```

Every push to `main` builds and deploys the demo to GitHub Pages (`.github/workflows/deploy.yml`).

## JS bundle & agent guide (make more characters)

The engine is also published as a framework-free bundle, so you (or an AI agent) can create new characters as a JSON **pack** — including brand-new body shapes drawn as 24-column pixel art.

| | URL |
| --- | --- |
| Agent guide (schema, tokens, rules, prompt template) | [`docs/AGENT_GUIDE.md`](docs/AGENT_GUIDE.md) · raw: https://raw.githubusercontent.com/legionir/pixel-pet/main/docs/AGENT_GUIDE.md |
| `<script>` bundle (global `PixelPet`) | https://legionir.github.io/pixel-pet/lib/pixel-pet.umd.js |
| ES module | https://legionir.github.io/pixel-pet/lib/pixel-pet.js |
| CDN mirror | https://cdn.jsdelivr.net/gh/legionir/pixel-pet@main/lib/pixel-pet.umd.js |
| Playground (paste a pack, preview all pets) | https://legionir.github.io/pixel-pet/examples/playground.html |
| Example pack (frog species + pet + action) | [`examples/frog-pack.json`](examples/frog-pack.json) |

```html
<div id="pet"></div>
<script src="https://legionir.github.io/pixel-pet/lib/pixel-pet.umd.js"></script>
<script>
  PixelPet.mount('#pet', { pet: 'biscuit', action: 'dance', size: 160 });
</script>
```

Or drop a pet into any page as a web component (auto-registered when the bundle loads):

```html
<script src="https://legionir.github.io/pixel-pet/lib/pixel-pet.umd.js"></script>
<pixel-pet pet="biscuit" action="dance" size="160"></pixel-pet>
<pixel-pet pet="ember" action="happy" src="./my-pack.json" static frame="2"></pixel-pet>
```

Attributes: `pet`, `action`, `size`, `facing="-1"`, `shadow="false"`, `static`, `frame`, `src` (pack JSON URL, loaded with `loadPack`). From JS you can also call `PixelPet.definePixelPetElement()` explicitly, or `import { definePixelPetElement } from '@legionir/pixel-pet'`.

Import a pack into the app with **Code / Export → Import .json Pack** or **paste JSON**. Rebuild the bundle with `npm run build:lib` (`npm run build:all` builds app + bundle + docs into `dist/`).

## Using it

- **Habitat** – the room. Click a pet to boop it, click the floor to send the selected pet there, or steer with ← → / A D. *Snack* drops a treat, *Play* and *Nap* fix needs, *Party!* gets everyone dancing. Toggle *Personality AI* to let pets decide for themselves. The room starts empty: use the room picker below the stage (or the house button on any pet/profile) to invite characters in or move them out (persisted).
- **Pets** – the default home page. Search all 237 pets by name, title, species or trait; filter custom/classic bodies or device-local favorites. Browse 30 cards at a time, load more, or show everyone. Choose one action for everyone or each pet, inspect card stats, pause previews, or let their personalities lead. Click a pet to open its full profile: details, stats, palette, species art, every action with live preview, frame strip and PNG downloads (sprite sheet + portrait); copy/download a self-contained single-pet JSON pack; from there jump into Customize, the Action Lab or the room.
- **Studio** – paint a brand-new 24×24 character from scratch (body art + face paint over the auto face, eye position/spacing presets, limbs, mouth style, palette, stats) and save it straight into the roster.
- **Customize** – part of the pet profile flow (open it from a pet's profile): 1‑click color themes, accessories, personality sliders and a pixel paint editor.
- **Action Lab** – remix or create actions frame by frame (eyes, mouth, arms, legs, props, emotes, hand‑painted pixels) and export PNG sprite sheets.
- **Code / Export** – export/import JSON packs of pets and custom actions. The hero's **Copy full pack** and **Download JSON** include the current roster, custom bodies, and actions, including your edits.

The meadow works as a static, single-file site: no database, account, `/api/pack`, or `/api/hearts` is needed. Favorites are explicitly local to the device, not shared vote totals. Existing habitat picks, needs, edits, bonds, actions and imports keep their original storage keys. Factory reset restores the full catalog and clears local favorites and room picks.

The parade has a pause control, and sprite previews respect reduced-motion preferences. The layout supports small screens and keyboard navigation, with search labels, visible focus, and focus trapping in pet profiles. Fonts are bundled locally (no external font requests); see [`docs/FONT_LICENSES.md`](docs/FONT_LICENSES.md).

## Codex desktop pets

Any pet can be installed in the **Codex desktop app** as a custom companion:

1. Open the pet's profile (Pets page → click a pet) — or save one in the Studio — and press **Codex pack**.
2. Unzip `<pet-id>-codex-pet.zip` anywhere and copy the `<pet-id>` folder into your Codex pets directory (`~/.codex/pets/` on macOS/Linux, `%USERPROFILE%\.codex\pets\` on Windows; `$CODEX_HOME/pets/` if configured) so `pet.json` and `spritesheet.webp` sit directly inside it.
3. In Codex open **Settings → Pets**, press Refresh if needed, select the pet and wake it with `/pet`.

The pack uses the Codex v2 atlas contract: transparent `spritesheet.webp`, 1536×2288 (8×11 cells of 192×208), rows = idle · running-right · running-left · waving · jumping · failed · waiting · running · review · 16 look directions (clockwise from up, row 0 col 6 = neutral frame), mapped from this engine's actions (idle/run mirrored/wave/happy/sad/sleep/typing/think) with eyes shifted per direction.

## Publishing to npm (maintainer, not yet published)

The package is prepared as `@legionir/pixel-pet` (the unscoped name `pixel-pet` is taken on npm; publishing the scope needs an npm account/org named `legionir` — rename the `name` field in `package.json` if yours differs):

```bash
npm run build:lib     # ESM + UMD bundles into lib/
npm run build:types   # .d.ts into types/
npm pack --dry-run    # preview the package contents and size
npm publish --access public   # rebuilds via prepublishOnly first
```

## Customizing in code (everything is data)

| What | Where |
| --- | --- |
| Pets (name, species, palette, stats, quotes, `actionQuotes`) | `src/pets/pets.ts` → `DEFAULT_PETS` |
| Personality presets | `src/pets/pets.ts` → `PERSONALITIES` |
| Built‑in actions | `src/pets/actions.ts` → `BUILTIN_ACTIONS` |
| Action templates for the lab | `src/pets/actions.ts` → `ACTION_TEMPLATES` |
| How actions affect needs | `src/pets/needs.ts` → `NEED_EFFECTS`, `BOOP_BONUS`, `TREAT_BONUS` |
| Sprites, props, emotes | `src/pets/sprites.ts` |
| Scenes | `src/components/Scenes.tsx` |
| Sounds | `src/utils/sound.ts` |

Add an entry and the habitat buttons, gallery and autopilot pick it up automatically. The shared factory roster in `src/pets/catalog.ts` also loads the example packs for both the app and the framework-free library.

```ts
// src/pets/actions.ts
{
  id: 'juggle', name: 'Juggle', icon: 'star', category: 'builtin',
  description: 'Juggles a beach ball!', fps: 6, loop: true, moveSpeed: 0,
  frames: [
    { id: 'j1', dy: 0,  armL: 'up', prop: 'ball', eye: 'happy' },
    { id: 'j2', dy: -2, armR: 'up', prop: 'ball', emote: 'sparkle' },
  ],
},
```

Frame options: eyes `normal wide happy closed sad heart wink focus` · mouth `smile cat open o sad flat yum beak` · arms `down up out wave hold` · legs `stand left right tuck sit` · props `laptop hammer coffee onigiri book gamepad flower ball` · emotes `hearts tear zzz note spark sparkle code steam question`.


## Factory catalog

The app, ESM/UMD library, and `<pixel-pet>` component share **237 factory pets**, **162 custom species** (plus the 10 built-in bodies), and **93 actions** (15 built-in + 78 custom actions). No manual import is required. Existing saves gain the new factory pets without losing edits, and factory reset restores the entire catalog.

The catalog includes 50 hand-drawn animated characters, with 806 pixel-art frames (including six secondary-motion improvements) and per-species animation timing. Custom species may provide a `pixelArt` palette and named animations; `resolveSpeciesAction(species, action)` supplies the appropriate frames, fps and loop setting. These bodies work in the app, SVG/canvas library renderers, PNG sheets and Codex exports, and travel with normal JSON exports. Existing token-art species and custom actions remain supported.

Profiles show **Character art** for every body, including a rendered 24×24 resting pose for procedural species. **Character animations** lists genuine hand-drawn cycles, **Adapted actions** explains when a body cycle is reused with effects/props/movement, and **Extra moves** lists referenced custom actions separately. Procedural bodies retain their **Standard actions**. The lightning marker means featured, not necessarily a unique signature.

Roster previews choose available body animations rather than unsupported personality poses. Run reuses Walk at a brisker cadence; Love/Wave/Dance use Happy, and work/thinking moves use animated Idle with their original props and effects. Explicit hand-painted action frames take precedence. The 50 hand-drawn characters have differentiated personality presets and stats based on their biographies. A one-time save migration updates former factory defaults and the three previously static cycles, preserving edited fields, palettes, imported bodies, and user-modified animation frames.

Validation:

```bash
npm run typecheck
npm test             # builds the library, validates catalog data and renders all pet/action frames
npm run build:all
npm run build:types
```

## Gravity and DOM platforms

The independent **Playground** page (`#/playground`) contains **Try it: drag the pet onto the page**,
with adjustable gravity, mouse/touch flick-to-throw, wall/platform rebound, jumping,
walking and ordinary DIVs as solid objects or one-way platforms. Center support prevents
pets balancing on transparent sprite corners. All resting bodies share a contact baseline
and world-facing direction respects each species’ source art.
Use the same framework-free `createEnvironment(container, options)` API to attach
an existing renderer; it supplies `addPet`, surface discovery, landing events,
pause/resume and cleanup. Pet handles provide `walk`, `jump`, `moveTo`, `impulse`
and `getState`. `createPhysicsWorld` exposes the deterministic non-DOM layer.

Try the [standalone HTML example](examples/environment.html) (serve the repository over HTTP).
See [Environment integration](docs/ENVIRONMENTS.md) for a complete ready-to-use
example, React/DOM ownership rules, units, lifecycle, and physics limitations.

The separate **API** page (`#/api`) renders the [complete public API reference](docs/API.md),
including every public method, configuration option, event, lifecycle rule, and examples.

## Agent control via MCP

The **Agent** page (`#/agent`) pairs explicitly with the local stdio MCP server.
Agents can send one small `pet_cue` call for an action plus dialogue, set expiring
work activities, select pets and issue host-owned movement commands. Optional
permission flags enable drafts, previews, versioned saves, rollback and pack I/O.
Nothing connects automatically and persistent writes are disabled by default.

See [MCP setup, security and every tool](docs/MCP.md),
[the implementation plan](docs/MCP_PLAN.md), and
[the standalone host](examples/agent.html). Start from an MCP client with
`node /absolute/path/pixel-pet/mcp/server.mjs`; add `--allow-drafts` or
`--allow-write` only when desired. Browser and MCP must be on the same machine
for the loopback bridge; no public remote relay is included.


The Agent page embeds the complete MCP handbook, including command examples and
error recovery. MCP clients can read `pet://guide`, `pet://authoring-guide` and
`pet://recovery`. Failed tools return structured recovery advice (including schema
validation failures); timeouts never trigger automatic retries or permission escalation.
