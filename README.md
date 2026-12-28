# 🐾 Pixel Pet — BitBuddy Pet Lab v2

Ten tiny pixel pets with real personalities **and** needs. Watch them live in a habitat, test every character × every action in the gallery, recolor and hand‑paint them, build your own animations, and export everything.

**Live demo:** https://legionir.github.io/pixel-pet/

This repo merges the best parts of three earlier prototypes:

| From | What came over |
| --- | --- |
| **BitBuddy** (base) | Habitat with 4 scenes, personality autopilot, Customize Studio (themes, personality, pixel paint), Action Lab (keyframe editor, templates, PNG sprite‑sheet export), Code/Export packs, chiptune SFX, localStorage |
| **Mochi** | Momo the meadow kitty (new species); Tamagotchi needs (Fullness / Energy / Joy) that drift over time and steer behaviour, mood badge, keyboard steering (← → / A D), Play & Nap quick actions, picket‑fence meadow |
| **Pixel Pals** | Tora (tabby), Biscuit (pup), Clover (lop bunny), Bamboo (panda) as new sprite species; Gallery with one card per pet + “Everyone” action bar, per‑action speech lines, *Make it yours* data‑driven guide, Play / Think / Grumpy actions, fixed frame‑index bug |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # single self-contained dist/index.html
```

Every push to `main` builds and deploys the demo to GitHub Pages (`.github/workflows/deploy.yml`).

## Using it

- **Habitat** – click a pet to boop it, click the floor to send the selected pet there, or steer with ← → / A D. *Snack* drops a treat, *Play* and *Nap* fix needs, *Party!* gets everyone dancing. Toggle *Personality AI* to let pets decide for themselves.
- **Gallery** – every pet side by side. Pick an action per pet or for everyone at once.
- **Customize** – 1‑click color themes, accessories, personality sliders and a pixel paint editor.
- **Action Lab** – remix or create actions frame by frame (eyes, mouth, arms, legs, props, emotes, hand‑painted pixels) and export PNG sprite sheets.
- **Code / Export** – export/import JSON packs of pets and custom actions.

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
