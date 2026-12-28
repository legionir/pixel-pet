# 🐾 Pixel Pet — BitBuddy Pet Lab v2

Eleven tiny pixel pets with real personalities **and** needs. Watch them live in a habitat, test every character × every action in the gallery, recolor and hand‑paint them, build your own animations, and export everything.

**Live demo:** https://legionir.github.io/pixel-pet/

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
| Ten new pets pack (dragon, fox, owl, penguin, axolotl, mushroom, octopus, unicorn, turtle, bat — 10 custom species + 10 signature actions) | [`examples/ten-new-pets-pack.json`](examples/ten-new-pets-pack.json) |
| From-zips pack (60 characters merged from the six uploaded zip packs, ids prefixed `z1-`–`z6-`; auto-loaded into the app roster & gallery) | [`examples/from-zips-pack.json`](examples/from-zips-pack.json) |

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
- **Pets** – every pet side by side. Click a pet to open its full profile: details, stats, palette, species art, every action with live preview, frame strip and PNG downloads (sprite sheet + portrait); from there jump into Customize, the Action Lab or the room.
- **Studio** – paint a brand-new 24×24 character from scratch (body art + face paint over the auto face, eye position/spacing presets, limbs, mouth style, palette, stats) and save it straight into the roster.
- **Customize** – part of the pet profile flow (open it from a pet's profile): 1‑click color themes, accessories, personality sliders and a pixel paint editor.
- **Action Lab** – remix or create actions frame by frame (eyes, mouth, arms, legs, props, emotes, hand‑painted pixels) and export PNG sprite sheets.
- **Code / Export** – export/import JSON packs of pets and custom actions.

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
npm pack --dry-run    # preview the tarball (12 files, ~51 kB)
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

Add an entry and the habitat buttons, gallery and autopilot pick it up automatically.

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

---

## راهنمای فارسی

ده حیوان خانگی پیکسلی با شخصیت و نیازهای واقعی. این مخزن نقاط قوت سه پروژه را روی **BitBuddy** (که کامل‌ترین شخصی‌سازی را داشت) ادغام کرده است:

- **از BitBuddy:** محیط زندگی با ۴ صحنه، هوش شخصیتی، استودیوی شخصی‌سازی (تم رنگ، شخصیت، نقاشی پیکسلی)، آزمایشگاه اکشن با ویرایشگر فریم و خروجی PNG، خروجی/ورودی JSON، صدای چیپ‌تیون
- **از Mochi:** گربه‌ی Momo، نیازهای تاماگوچی (سیری، انرژی، شادی) که با زمان تغییر می‌کنند و رفتار را هدایت می‌کنند، نشان حالت، کنترل با کیبورد (← → یا A / D)، دکمه‌های Play و Nap، صحنه‌ی چمنزار با نرده
- **از Pixel Pals:** کاراکترهای Tora، Biscuit، Clover و Bamboo، گالری کارت‌به‌کارت همه‌ی کاراکترها با نوار «Everyone»، جمله‌های مخصوص هر اکشن، راهنمای «Make it yours»، اکشن‌های Play و Think و Grumpy

**اجرا:** `npm install` و بعد `npm run dev`. خروجی `npm run build` یک فایل HTML تکی است.

**دمو آنلاین:** با هر push روی `main`، نسخه‌ی دمو خودکار روی GitHub Pages به‌روز می‌شود.

**شخصی‌سازی بدون کد:** از تب‌های Customize و Action Lab. **با کد:** همه چیز داده است؛ کافیست به `DEFAULT_PETS` یا `BUILTIN_ACTIONS` یک مورد اضافه کنید تا دکمه‌ها، گالری و هوش خودکار آن را بشناسند. میزان اثر هر اکشن روی نیازها در `src/pets/needs.ts` تنظیم می‌شود.

**ساخت کاراکتر بیشتر با ایجنت:** فایل `docs/AGENT_GUIDE.md` همه‌ی قواعد (ساختار JSON، توکن‌های رنگ، شبکه‌ی ۲۴×۲۴ برای پیکسل‌آرت گونه‌های جدید، اکشن‌ها و یک قالب پرامپت) را دارد. لینک خام آن را همراه لینک باندل `https://legionir.github.io/pixel-pet/lib/pixel-pet.umd.js` به ایجنت بدهید؛ خروجی ایجنت یک پک JSON است که در تب Code / Export (یا Playground) ایمپورت می‌شود.
