# PixelPet — Guide for AI agents (and humans) creating new characters

This document is everything an agent needs to design **new pixel pets, new body shapes (species) and new animations** for the PixelPet / BitBuddy engine, and to hand them back as one JSON **pack** that the app and the JS bundle both load.

> For live agent control, pairing, command examples and error recovery, read [the MCP agent handbook](MCP.md). This character guide describes pack authoring; it does not require MCP. The demo’s Agent page also includes the complete MCP handbook.

## 1. Links

| What | URL |
| --- | --- |
| Live app (import packs via **Code / Export → paste JSON**) | https://legionir.github.io/pixel-pet/ |
| Playground (paste a pack, preview every pet × action) | https://legionir.github.io/pixel-pet/examples/playground.html |
| JS bundle, `<script>` (global `PixelPet`) | https://legionir.github.io/pixel-pet/lib/pixel-pet.umd.js |
| JS bundle, ES module | https://legionir.github.io/pixel-pet/lib/pixel-pet.js |
| Same files via CDN | https://cdn.jsdelivr.net/gh/legionir/pixel-pet@main/lib/pixel-pet.umd.js |
| Raw source of the bundle in the repo | https://raw.githubusercontent.com/legionir/pixel-pet/main/lib/pixel-pet.js |
| This guide (raw) | https://raw.githubusercontent.com/legionir/pixel-pet/main/docs/AGENT_GUIDE.md |
| Example pack | https://raw.githubusercontent.com/legionir/pixel-pet/main/examples/frog-pack.json |

> `raw.githubusercontent.com` serves files as plain text, so browsers won't execute it from a `<script>` tag. Use the GitHub Pages or jsDelivr URL for `<script src>`.

## 2. What to produce: a pack

Return **one JSON object** (no comments, no trailing commas):

```json
{
  "app": "bitbuddy",
  "version": 2,
  "species": [ /* optional: new body shapes, see §4 */ ],
  "pets": [ /* new characters, see §3 */ ],
  "customActions": [ /* optional: new animations, see §5 */ ]
}
```

- Use English for all names, titles, biographies, traits, dialogue, species labels and action descriptions.
- A pet may use a **built-in species** or one defined in the same pack.
- Ids are lowercase `a-z 0-9 _ -`. Do not reuse built-in ids unless you mean to override that pet.
- Built-in pet ids: `mochi byte pip bloop dot tora biscuit clover bamboo momo peep`.

## 3. Pet (`pets[]`)

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | ✅ | unique, e.g. `"ribbit"` |
| `name` | string | ✅ | ≤ 24 chars |
| `species` | string | ✅ | built-in (§4.1) or a custom species id |
| `title` | string | | e.g. `"The Pond Philosopher"` |
| `bio` | string | | 1–2 sentences |
| `traits` | string[] | | 2–3 words |
| `stats` | `{energy, focus, chaos, charm}` | | each 0–100; drives autopilot (high energy → walk/run, focus → work/typing, chaos → zoomies/dance, charm → love/wave/happy) |
| `palette` | `{body, belly, accent, cheek}` | ✅ | hex colors. Shade `D` and highlight `H` are derived from `body` automatically |
| `accessory` | `none bow crown halo glasses flower` | | |
| `personalityId` | `sweetheart chaotic sleepy shy workaholic sassy` | | flavour + defaults in the Customize tab |
| `quotes` | string[] | | random speech bubbles |
| `petQuotes` | string[] | | said when booped |
| `feedQuotes` | string[] | | said when fed |
| `actionQuotes` | `{ [actionId]: string[] }` | | lines for specific actions, e.g. `{ "sleep": ["zzz..."] }` |
| `onPetAction` | action id | | action played when booped (e.g. `"love"`) |
| `onFeedAction` | action id | | action played after a snack (e.g. `"eat"`) |
| `pixelEdits` | `{ "x,y": token }` | | permanent markings painted over the base sprite (x 0–23, y 0–23). Use a token (§4.3), a hex color, or `""` to erase |

## 4. Species (body shapes)

### 4.1 Built-in species

`mochi` (round bunny bot) · `neko` (cat bot with curled tail) · `chick` (chick, has beak & wings) · `bloop` (floating cloud ghost) · `mecha` (office robot with screen face) · `tabby` (striped cat) · `kitty` (chubby kitty) · `pup` (floppy-eared dog) · `lop` (long-eared bunny) · `panda` (panda with dark patches; its `accent` should be dark).

Recolor any of them with `palette` and decorate with `pixelEdits` — that is often enough for a new character.

### 4.2 Custom species (`species[]`)

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | 2–32 chars `a-z 0-9 _ -`, not a built-in id |
| `label` | string | display name |
| `art` | string[] | **pixel art rows, each ≤ 24 chars; row 0 is y = 0**. `.` = empty |
| `artUp` / `artDroop` | string[] | optional variants for excited (`earMood: up`) and sad/sleepy (`earMood: droop`) frames, same rules |
| `limbs` | `arms+legs` (default) · `legs` · `arms` · `none` | animated feet/arms drawn on top of the art in body color |
| `autoOutline` | bool, default `true` | adds the dark 1-px outline around everything — so **draw only fills**, not the outline |
| `face` | bool, default `true` | eyes, mouth and blush are drawn automatically; set `false` if you draw the face yourself |
| `eyeC0`, `eyeY` | numbers, default 8 and 11 | left eye occupies columns `eyeC0..eyeC0+1`, rows `eyeY..eyeY+2`; the right eye mirrors at `23-x`. Blush sits 2 px left/below. Mouth is always around row 14, columns 9–14 |
| `defaultMouth` | `smile cat open o sad flat yum` | |
| `nativeFacing` | 1 or -1, default right/front | Direction of unmirrored art: use -1 for left-facing bodies. World-facing renderers mirror as needed. |
| `groundRow` | optional integer -4…23 | Resting contact row; otherwise measured from the fitted resting body. Display aligns standing feet without changing source artwork. |
| `floating` | bool | hovers and bobs like `bloop` |

**Grid & layout rules**

- The grid is **24 columns (x 0–23) × 24 rows (y 0–23)**. Feet are drawn at y = 19–20 and the floor shadow at y = 22, so a standing body normally spans **y ≈ 4–19**, centred on x = 11.5.
- Make it **symmetric** (write the left 12 chars and mirror them) unless asymmetry is the point.
- Leave the **face area** (eyes at rows `eyeY..eyeY+2`, mouth around row 14, columns 7–16) as plain `B` so the automatic face reads clearly.
- Use `L` for the belly/muzzle, `A` for ears/markings/spots, `D` for shading, `H` for highlights.
- Animated arms default to x 2–5 (and mirrored 18–21) around rows 10–17; keep the body edge near x 3–4 there so arms look attached.

### 4.3 Color tokens

| Token | Meaning | Token | Meaning |
| --- | --- | --- | --- |
| `B` | body (`palette.body`) | `W` | white |
| `D` | body shade (auto) | `S` | dark screen `#2E2940` |
| `H` | body highlight (auto) | `G` `g` | light / mid grey |
| `L` | belly (`palette.belly`) | `Y` `y` | yellow / amber |
| `A` | accent (`palette.accent`) | `R` `r` | red / dark red |
| `C` | cheek (`palette.cheek`) | `T` | sky blue |
| `O` `E` | ink / outline `#2A2433` | `P` `F` `N` | purple / green / brown |

Any other character in `art` is rejected by the validator.

### 4.4 Example: a frog species (from `examples/frog-pack.json`)

```json
{
  "id": "frog", "label": "Pond Frog", "eyeC0": 5, "eyeY": 7,
  "art": [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "....BBBB........BBBB....",
    "...BBBBBB......BBBBBB...",
    "...BBBBBB......BBBBBB...",
    "..BBBBBBBBBBBBBBBBBBBB..",
    ".BBBBBBBBBBBBBBBBBBBBBB.",
    ".BBBBBBBBBBBBBBBBBBBBBB.",
    ".BBBBBBBBBBBBBBBBBBBBBB.",
    ".BBBBBBBBBBBBBBBBBBBBBB.",
    ".BBBBBBBBBBBBBBBBBBBBBB.",
    "..BBBBBBBBBBBBBBBBBBBB..",
    "..BBBBBLLLLLLLLLLBBBBB..",
    "...BBBLLLLLLLLLLLLBBB...",
    "...BBBLLLLLLLLLLLLBBB...",
    "....BBBLLLLLLLLLLBBB...."
  ]
}
```

### 4.5 Hand-drawn animated bodies

For fully authored bodies, a custom species can additionally define:

```ts
pixelArt: {
  palette: { X: '#202030', B: '#80c8a0' },
  paletteSlots: { B: 'body' }, // optional: body | belly | accent | cheek
  animations: {
    idle: { fps: 3, loop: true, frames: [rowsA, rowsB] },
    walk: { fps: 6, loop: true, frames: [rowsC, rowsD] },
  },
}
```

Each `rowsA` etc. is 1–24 strings of at most 24 characters, in local coordinates (row 0 = y 0). Dot or space means transparent; every other character must exist in `pixelArt.palette` as a six-digit hex colour. Each animation has 1–64 frames, `fps` from 1–16 and a boolean `loop`. **Idle is required**; it is the animated fallback when no semantically matching body cycle exists. Keep an ordinary engine-token `art` silhouette too, and set `face: false`, `limbs: 'none'`, `autoOutline: false` for complete hand-drawn creatures.

Names in `animations` are action IDs. Use a built-in action ID or include a corresponding custom action in the pack so it can be selected. Optional `paletteSlots` makes individual source tokens respond to the pet's editable palette; initialize those pet palette slots to the same hex colours to preserve the original appearance. Other colours remain exact.

The app, library players, SVG/canvas renderers and exporters select the appropriate frames and timing automatically. Low-level integrations should call `resolveSpeciesAction(speciesId, action)` before iterating frames or scheduling playback. Action Lab remixes store each complete body as `FrameSpec.sprite = { rows, palette, paletteSlots? }`; accessories, permanent paint, shifts, props and final frame overrides still work. Automatic pose/face controls only affect procedural bodies, not facial pixels already drawn into an authored frame.

`getSpeciesAnimationIds(species)` lists authored action IDs. `getSpeciesPreviewAction(species, preferred)` selects a real authored preview (procedural bodies keep their original preference). `getSpeciesActionInfo(species, action)` reports `authored`, `adapted`, `procedural` or `custom`; resolved actions carry optional `animationSource: { kind, actionId }` metadata. IDs and movement speed always remain those of the selected action, not its body fallback. Native animation timing is unchanged. Adapted Run uses Walk at 1.5× fps (capped at 16); other adaptations use a gentle cadence, bounded at 8 fps. The body and effect phases cycle together, capped at 64 frames.

Standard adaptations: Run → Walk; Love/Wave/Dance/Jump → Happy; Sad → Sleep; work/thinking/eating → Idle (unless that action has its own authored frames). Props, emotes, offsets and pixel overrides stay active. Explicit `FrameSpec.sprite` frames are never replaced, so remixes remain portable. Profile labels distinguish authored cycles, adaptations and extra custom moves; a 24×24 resting-body preview is available for every species.

## 5. Actions (`customActions[]`)

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | unique |
| `name` | string | ≤ 26 chars (button label) |
| `icon` | `sparkles footprints zap heart cloudRain hammer laptop moon cookie music hand star` | |
| `description` | string | |
| `fps` | 1–16 | frames per second |
| `moveSpeed` | 0–36 | 0 = stays put; ~8 = stroll; ~30 = zoomies |
| `frames` | Frame[] | Up to 64 frames accepted by imports/playback (the builder normally adds up to 12); `loop` defaults to true |

**Frame fields** (all optional):

| Field | Values |
| --- | --- |
| `dy` | vertical offset −5…4 (negative = up, for jumps) |
| `dx` | horizontal lean −3…3 |
| `earMood` | `normal up droop` |
| `armL`, `armR` | `down up out wave hold` |
| `leg` | `stand left right tuck sit` |
| `eye` | `normal wide happy closed sad heart wink focus` |
| `mouth` | `smile cat open o sad flat yum` (omit for the species default) |
| `prop` | `none laptop hammer coffee onigiri book gamepad flower ball` |
| `emote` | `none hearts tear zzz note spark sparkle code steam question` |
| `sprite` | optional complete hand-drawn body (`{ rows, palette, paletteSlots? }`), before accessories and paint |
| `overrides` | `{ "x,y": token-or-hex }` per-frame pixel paint (sparks, sweat drops…) |

Built-in action ids you can reference in `onPetAction`, `onFeedAction` and `actionQuotes`: `idle walk run happy love sad working typing sleep eat dance wave play think grumpy`.

Needs (Tamagotchi mode) react to built-in action ids. Unknown custom actions use a gentle default drain.

## 6. Using the JS bundle

```html
<div id="pet"></div>
<script src="https://legionir.github.io/pixel-pet/lib/pixel-pet.umd.js"></script>
<script>
  // optional: load a pack an agent produced
  PixelPet.loadPack(myPack);                 // -> { species, pets, actions, errors }

  const p = PixelPet.mount('#pet', { pet: 'ribbit', action: 'hop', size: 160 });
  p.setAction('dance');  p.setPet('biscuit');  p.setFacing(-1);  p.pause();  p.play();
</script>
```

```js
import * as PixelPet from 'https://legionir.github.io/pixel-pet/lib/pixel-pet.js';
```

| API | Purpose |
| --- | --- |
| `listPets()`, `listActions()`, `getPet(id)`, `getAction(id)` | discover what exists |
| `defineSpecies(def)`, `validateSpecies(def)` | register / check a body shape (validate returns a list of problems) |
| `definePet(partial)`, `createPet(partial)` | register / build a pet (missing fields get defaults) |
| `defineAction(partial)`, `createAction(partial)` | register / build an animation |
| `loadPack(pack)` | load species + pets + actions at once |
| `renderSVG(pet, action, frame, {size, facing, shadow})` | one frame as an SVG string |
| `renderToCanvas(ctx, pet, action, frame, {x, y, scale, facing})` | draw on a canvas |
| `spriteSheetDataURL(pet, action, scale)` | PNG strip of all frames |
| `mount(el, {pet, action, size})` | animated player |
| `createEnvironment(container, options)` | gravity, scoped DIV platforms, drag, landing events and cleanup; see [environment guide](ENVIRONMENTS.md) |
| `createPhysicsWorld(options)` | deterministic non-DOM physics for canvas and other hosts |
| `renderPetMatrix(...)` | raw token matrix (27 rows × 24 cols, y −4…22) for inspection |

**Self-check for agents:** in Node you can bundle/import `lib/pixel-pet.js`, call `loadPack(pack)` and make sure `errors` is empty, then print `renderPetMatrix(species, 'none', undefined, getAction('idle').frames[0], 0, 0)` as ASCII to eyeball the sprite before handing it over.

## 7. Checklist before returning a pack

1. Valid JSON, one object, keys `species` / `pets` / `customActions`.
2. Every `art` row ≤ 24 chars, only tokens from §4.3, body roughly y 4–19, face area left as `B`.
3. Eyes positioned with `eyeC0` / `eyeY` inside the head.
4. Every pet has `id`, `name`, `species`, `palette`; species exists (built-in or in the pack).
5. Frame values come only from the lists in §5.
6. Text is short enough for a speech bubble (≤ 32 chars).

## 8. Prompt template

> Using the PixelPet agent guide (https://raw.githubusercontent.com/legionir/pixel-pet/main/docs/AGENT_GUIDE.md), create a pack with **N** new characters: _[describe them]_. Use built-in species where they fit; otherwise design a custom species as 24-column pixel art following §4. Give each pet a palette, stats, personality, quotes and `actionQuotes`, plus one signature custom action. Return only the JSON pack.

Complete runtime methods, physics settings and per-method examples are on the separate [API reference](API.md) page (app: `#/api`). The physical Playground is at `#/playground`.
