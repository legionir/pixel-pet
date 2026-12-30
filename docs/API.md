# PixelPet API reference

A complete single-page reference for the public ESM/UMD API, animation players, DOM environments and deterministic physics. All examples use English labels and CSS-pixel coordinates. The same reference is available in the app at `#/api`; the interactive physical playground is at `#/playground`.

## 1. Installation and quick start

Install with `npm install @legionir/pixel-pet`, or serve this repository over HTTP. Published packages contain `lib` bundles and TypeScript declarations. Use the updated build from this branch until these additions are published to npm. Never load the browser module through a file:// URL.

```js
// npm / bundlers
import * as Pet from '@legionir/pixel-pet';
// Alternatively, when hosting this repository:
// import * as Pet from './lib/pixel-pet.js';
const player = Pet.mount('#buddy', { pet: 'byte', size: 72 });
player.setAction('walk');
player.setFacing(1); // world right, not an unconditional mirror
// On component unmount:
player.destroy();
```

```html
<!-- UMD, no bundler or framework required -->
<div id="buddy"></div>
<script src="./lib/pixel-pet.umd.js"></script>
<script>
  const player = PixelPet.mount('#buddy', { pet: 'pip', size: 96 });
  player.setAction('happy');
</script>
```

The bundles share the factory catalog. No pack import is needed for factory pets. `VERSION` is the library version string. Importing ESM in Node is supported; only DOM mounting, environments, web components and PNG generation require browser APIs.

## 2. Discover and create characters

### listPets(), getPet(id), listActions(), getAction(id)

`listPets()` and `listActions()` return arrays of registered definitions. `getPet(id)` and `getAction(id)` return a definition or `undefined`. Treat returned definitions as registry data; clone before editing. Defining an existing ID overrides it in that registry.

```js
const pets = Pet.listPets();
const actions = Pet.listActions();
const byte = Pet.getPet('byte');
const walk = Pet.getAction('walk');
if (!Pet.getPet('missing-id')) console.log('Unknown pet');
```

### createPet(partial), definePet(partial)

Both accept `Partial<PetSpec>` plus a required unique string `id`. `createPet` fills missing fields from defaults and returns a pet without registering it. `definePet` also registers it and returns it. Provide an existing species ID; define custom species first. Definitions contain palette, stats, quotes, biography, personality, accessory and optional pixel edits.

```js
const draft = Pet.createPet({ id: 'my-byte', name: 'My Byte', species: 'neko' });
const registered = Pet.definePet({ ...draft, title: 'The Explorer' });
Pet.mount('#buddy', { pet: registered });
// getPet('my-byte') now resolves the registered pet.
```

### createAction(partial), defineAction(partial), makeFrame(partial?)

`createAction` accepts an ID and an array of partial frames; it supplies frame/action defaults without registration. `defineAction` also registers the result. `makeFrame` supplies defaults for one `FrameSpec`. Frames describe eyes, mouth, legs, arms, props, effects, offsets, optional sprite art and pixel overrides. Actions contain `fps`, `loop`, `moveSpeed` and frames; `moveSpeed` informs ambient simulation, not the independent physics world.

```js
const frame = Pet.makeFrame({ eye: 'happy', armR: 'wave' });
const draftAction = Pet.createAction({ id: 'greet', frames: [frame] });
const greet = Pet.defineAction({ ...draftAction, name: 'Greet', fps: 4, loop: true });
player.setAction(greet);
```

### validateSpecies(def), defineSpecies(def), getCustomSpecies(), removeSpecies(id)

`validateSpecies` returns an array of error strings, empty when valid. `defineSpecies` validates, registers/replaces and returns a custom body, throwing on invalid input. `getCustomSpecies` returns registered custom bodies. `removeSpecies` removes a custom body (not built-ins). Re-registration invalidates presentation geometry caches. Removing a body still referenced by pets falls back to the engine's default body; update references first.

```js
const body = {
  id: 'tiny-friend', label: 'Tiny Friend',
  art: ['........BBBBBBBB........', '........BBBBBBBB........'],
  limbs: 'arms+legs', face: true,
  nativeFacing: 1, // unmirrored art faces right/front; -1 means left
  // groundRow: 21, // optional inclusive source contact row, otherwise auto-detected
};
const errors = Pet.validateSpecies(body);
if (!errors.length) Pet.defineSpecies(body);
console.log(Pet.getCustomSpecies().length);
// When no longer referenced:
Pet.removeSpecies('tiny-friend');
```

`CustomSpeciesDef` supports 24-column token art, optional `artUp`/`artDroop`, limbs, outline/face settings, eye placement, `floating`, `nativeFacing`, and `groundRow`. Authored bodies can instead supply `pixelArt: { palette, paletteSlots?, animations }`; animations must include `idle`, use 1–16 fps and 1–64 frames, each up to 24×24 pixels. `nativeFacing` is 1 or -1. `groundRow` is an integer -4 through 23. It describes resting feet, not temporary action effects or hats. For the full character schema and token examples, see [Character authoring guide](./docs/AGENT_GUIDE.md).

### loadPack(pack)

Accepts `{ app: 'bitbuddy', version: 2, species?, pets?, customActions? }`. Registers bodies, then pets and actions. Returns counts plus `errors`; loading can be partial, so always inspect errors. It does not fetch URLs or persist storage automatically.

```js
const result = Pet.loadPack({ app: 'bitbuddy', version: 2,
  pets: [{ ...Pet.createPet({ id: 'new-friend' }), name: 'New Friend' }],
});
console.log(result.species, result.pets, result.actions, result.errors);
// Fetching a trusted pack is the host's responsibility:
// const result = Pet.loadPack(await (await fetch('./my-pack.json')).json());
```

## 3. Rendering and animation players

### renderSVG(pet, action = 'idle', frameIndex = 0, options = {})

Returns an SVG string. Pet/action accept IDs or definitions. Options: `size` (width, default 120), `facing` (world right 1 / left -1), `shadow` (default true), `blink`, and `eyeLook: { dx, dy }`. Height is width × 27/24. Looping frame indexes wrap; non-looping actions clamp. Unknown pet IDs throw; unknown action IDs fall back to Idle. Rendering applies species-aware direction and a stable resting baseline; raw source matrices remain unchanged.

```js
const svg = Pet.renderSVG('byte', 'walk', 1, {
  size: 96, facing: -1, shadow: false, blink: false, eyeLook: { dx: -1, dy: 0 },
});
document.querySelector('#preview').innerHTML = svg;
```

### renderToCanvas(ctx, pet, action = 'idle', frameIndex = 0, options = {})

Draws colored pixels onto an existing 2D context; it does not clear the canvas. Options: `x`, `y` (top-left canvas origin), `scale` (default 4 CSS pixels per logical pixel), `facing`, `eyeLook`. Uses the same direction and standing alignment as SVG. Canvas dimensions, clearing and animation clocks belong to the host. No CSS shadow is drawn.

```js
canvas.width = 96; canvas.height = 108;
const ctx = canvas.getContext('2d');
ctx.clearRect(0, 0, canvas.width, canvas.height);
Pet.renderToCanvas(ctx, 'pip', 'idle', 0, { x: 0, y: 0, scale: 4, facing: 1 });
```

### spriteSheetDataURL(pet, action = 'idle', scale = 8)

Browser-only PNG data URL containing every resolved action frame in a horizontal strip. One cell is 24×27 logical pixels multiplied by scale. Uses presentation alignment like canvas; authored JSON rows are not modified. This API needs an actual canvas implementation (plain jsdom has none).

```js
const png = Pet.spriteSheetDataURL('byte', 'walk', 4);
const link = document.createElement('a');
link.href = png; link.download = 'byte-walk.png'; link.click();
```

### mount(target, { pet, action?, size?, facing?, shadow? })

Mounts into an HTMLElement or CSS selector, renders immediately and starts an animation interval. Default action Idle, size 120, facing right, shadow true. Throws if the target or pet cannot be found. The host's contents are owned by the player; use a dedicated anchor. The player does not move or apply gravity by itself.

| Player method / property | Behavior | Example |
| --- | --- | --- |
| `element` | Read-only host element | `environment.addPet(player.element, options)` |
| `setAction(action)` | ID or definition; restarts cycle and updates timing | `player.setAction('happy')` |
| `setPet(pet)` | ID or definition; preserves requested action and resolves new body's cycle | `player.setPet('pip')` |
| `setFacing(1 or -1)` | World movement direction, respecting source orientation | `player.setFacing(-1)` |
| `play()` | Starts/resumes animation interval | `player.play()` |
| `pause()` | Stops interval without clearing rendered frame | `player.pause()` |
| `destroy()` | Stops interval and clears owned contents | `player.destroy()` |

```js
const player = Pet.mount('#buddy', { pet: 'byte', action: 'walk', size: 72, facing: 1 });
player.pause();
player.setPet('pip');
player.setAction('idle');
player.setFacing(-1);
player.play();
// Call during host cleanup, not before using the player:
// player.destroy();
```

### definePixelPetElement(tagName = 'pixel-pet')

Registers a custom element once, returns whether registration occurred, and is a no-op outside browsers or if already defined. The standard tag auto-registers when loading the browser bundle. Supported attributes: `pet`, `action`, `size`, `facing`, `shadow`, `static`, `frame`, `src`. `src` fetches and loads a pack. Disconnection stops its player. A separate outer anchor is recommended when adding a web component to a physical environment.

```html
<pixel-pet pet="byte" action="walk" size="96" facing="1"></pixel-pet>
<pixel-pet pet="pip" action="idle" static frame="0" shadow="false"></pixel-pet>
```

```js
Pet.definePixelPetElement('my-pixel-pet');
```

## 4. DOM physical environments

### Complete runnable setup

The container must have a nonzero layout size. Pet anchors must be direct children. Only marked elements become platforms; making every nested DIV solid would create accidental walls. Run after DOM mount. This is independent of React.

```html
<div id="world" style="position:relative; height:460px; overflow:hidden">
  <div data-pet-surface style="position:absolute; left:20%; top:180px; width:50%; height:80px">
    A solid DIV
  </div>
  <div id="buddy"></div>
</div>
```

```js
const container = document.querySelector('#world');
const player = Pet.mount('#buddy', { pet: 'byte', size: 72 });
let lastAction = '', lastFacing = 1;
const environment = Pet.createEnvironment(container, {
  surfaces: '[data-pet-surface]', collision: 'solid', support: 'center',
  gravity: 1500, restitution: 0.25, wallRestitution: 0.65,
  throwing: { enabled: true, strength: 1, maxSpeed: 2200, sampleWindow: 100 },
  onEvent(event) {
    if (event.type === 'land') console.log('Landed', event.surface);
    if (event.type === 'throw') console.log('Release velocity', event.body.vx, event.body.vy);
  },
});
const buddy = environment.addPet(player.element, {
  id: 'buddy', width: 72, height: 78, x: 80, y: 5,
  onUpdate(body) {
    const action = body.dragging ? 'happy' : !body.grounded ? 'jump'
      : Math.abs(body.vx) > 1 ? 'walk' : 'idle';
    if (action !== lastAction) { player.setAction(action); lastAction = action; }
    const facing = body.vx ? (body.vx > 0 ? 1 : -1) : lastFacing;
    if (facing !== lastFacing) { player.setFacing(facing); lastFacing = facing; }
  },
});
// Cleanup must run on route exit / framework unmount:
// environment.destroy();
// player.destroy();
```

At size 72, the SVG is 81px tall, but standing feet end at 78px (logical ground boundary 22, viewBox starts at -4). Use a 78px physics anchor with the 81px SVG overflowing naturally; this removes transparent ground padding. Collision width/height describe the physical body, not labels or effects. Center support means a pet cannot stay parked when only an invisible outside corner overlaps a card.

### createEnvironment(container, options = {})

Returns a local-world adapter. `container` must be an actual HTMLElement with a browser document. It becomes positioned if originally static. Surfaces may be a scoped CSS selector (default `[data-pet-surface]`) or iterable of HTMLElements; detached, hidden and pet-owned descendants are ignored. Geometry is remeasured every frame, including new/removed/moving/resized DIVs. `autoStart` defaults true. The physics and throw options are documented in sections 5–6.

| Environment API | Behavior and example |
| --- | --- |
| `addPet(element, options)` | Attach a unique direct-child anchor; `const buddy = environment.addPet(el, { width:72, height:78 })` |
| `configure(patch)` | Change physics immediately without reset; `environment.configure({ gravity:900, friction:4, restitution:0.5, collision:'solid' })` |
| `getSettings()` | Copy of all effective physics settings; `console.log(environment.getSettings().gravity)` |
| `setGravity(value)` | Shorthand; `environment.setGravity(1500)` |
| `setThrowing(patch)` | Change throw settings; `environment.setThrowing({ enabled:false })` |
| `getThrowing()` | Copy of effective throw settings; `console.log(environment.getThrowing().maxSpeed)` |
| `setSurfaces(selectorOrElements)` | Replace discovery source; `environment.setSurfaces('.ledge')` |
| `getSurface(id)` | HTMLElement or null; `environment.getSurface(buddy.getState().surfaceId)` |
| `refresh()` | Remeasure bounds/surfaces without advancing simulation; `environment.refresh()` |
| `step(seconds)` | Remeasure, simulate, draw, call callbacks; returns physics events; `environment.step(1/60)` |
| `pause()` | Cancel RAF; `environment.pause()` |
| `start()` | Idempotent start/resume, fresh clock; `environment.start()` |
| `destroy()` | Idempotent detach-all, restore owned styles, remove listeners, cancel RAF; `environment.destroy()` |

Do not combine your own physics stepping loop with auto-start. For manual stepping use `{ autoStart:false }`. `pause()` pauses simulation, not pointer input or an independent animation player. Call `player.pause()` separately when desired. `step(0)` reconciles layout and contacts without elapsed time. Invalid configuration throws before replacing settings. Operations on a destroyed environment throw except idempotent destroy/pause and snapshot reads.

### addPet(element, options): EnvironmentPet

Required: `width`, `height` positive CSS px. Optional: `id` (unique auto-generated if omitted), `x`/`y` (default 0), `draggable` (default true), `onUpdate(body)`. The same element cannot be attached twice. Each pet is independent; pets do not collide with each other. Per-frame callbacks receive snapshots; avoid setting React state or resetting sprite actions on every frame unless values actually change.

| Pet handle | Behavior and example |
| --- | --- |
| `id` | Body identifier; `console.log(buddy.id)` |
| `getState()` | Snapshot of full body; `const {x,y,vx,vy,grounded,surfaceId,dragging} = buddy.getState()` |
| `moveTo(x,y)` | Teleport, clear horizontal command and velocities, detach support; `buddy.moveTo(80,5)` |
| `walk(speed)` | Constant horizontal px/s; `buddy.walk(-100)` left, `buddy.walk(0)` stop |
| `jump(speed=620)` | Upward impulse only if grounded and not dragging; returns boolean; `buddy.jump(550)` |
| `impulse(vx,vy)` | Add velocity and cancel walking; `buddy.impulse(400,-300)` |
| `destroy()` | Idempotent individual detach and restore styles; `buddy.destroy()` |

The adapter owns anchor `position`, `left`, `top`, dimensions, `transform`, `touchAction` and `userSelect` until detach. Do not animate transforms on that anchor; animate inner content. It never reparents DOM nodes or destroys your renderer. All owned inline styles are restored during cleanup.

### Events and lifecycle

`onEvent(event)` receives `type`, `bodyId`, `surfaceId`, `surface` (HTMLElement or null), and `body` (snapshot). Generated surface IDs are stable for that element in that environment; do not persist them across environments. The implicit floor uses `WORLD_FLOOR` (`'@floor'`), with `surface:null`. Boundary hits also have no DOM surface. Physics events returned by `step()` contain only type/bodyId/surfaceId. DOM interaction events are delivered to callbacks, not returned by physics stepping.

| Event | Meaning | Example handler |
| --- | --- | --- |
| `land` | Contact from above, including a bounce; not every resting frame | `if(e.type==='land') player.setAction('happy')` |
| `leave` | Former support lost, removed, teleported away or jumped from | `if(e.type==='leave') console.log(e.surfaceId)` |
| `wall` | Side boundary or solid DIV side collision | `if(e.type==='wall') console.log(e.body.vx)` |
| `hit` | Ceiling, underside, or overlap-release correction | `if(e.type==='hit') console.log(e.surface)` |
| `grab` | Primary pointer captured | `if(e.type==='grab') player.pause()` |
| `release` | Pointer interaction ended, including cancel | `if(e.type==='release') player.play()` |
| `throw` | Valid pointer release with nonzero measured velocity | `if(e.type==='throw') console.log(e.body.vx,e.body.vy)` |

Keep event handlers cheap and avoid mutating the world recursively inside callbacks. Renderer calls and UI notifications are safe. If a platform disappears, the departing event retains its ID but its element can be null. A solid-body release inside a DIV is corrected by the shortest valid exit; dragging itself is allowed through platforms so users can reposition the pet.

### React integration and cleanup

```jsx
function BuddyWorld() {
  const stage = useRef(null), anchor = useRef(null);
  useEffect(() => {
    const player = Pet.mount(anchor.current, { pet:'byte', size:72 });
    const world = Pet.createEnvironment(stage.current, { collision:'solid' });
    const body = world.addPet(anchor.current, { width:72, height:78, x:80 });
    body.walk(80);
    return () => { world.destroy(); player.destroy(); };
  }, []);
  return <div ref={stage} style={{position:'relative',height:460,overflow:'hidden'}}>
    <div data-pet-surface style={{position:'absolute',top:180,left:80,width:160,height:50}} />
    <div ref={anchor} />
  </div>;
}
```

Import `useRef` and `useEffect` from React in this example. If React renders the sprite itself, attach only the physical anchor and leave its children owned by React, as the app Playground does. Cleanup works with Strict Mode mount/cleanup/remount. Resize does not recreate the environment.

## 5. Throwing and adjustable physics

Flick-to-throw is enabled by default. Mouse, touch and pen use the same Pointer Events path. Recent local CSS-pixel samples determine direction and speed. Pointer capture keeps drags alive outside the element. Sampling includes coalesced events when available and uses clamped body positions, so dragging against a boundary does not build hidden launch speed. A stationary hold, pointer cancellation or lost capture releases without a throw.

### ThrowOptions and estimateReleaseVelocity(samples, releaseTime, options?)

Pure helper returning `{ vx, vy }` in px/s. Samples are `{ x,y,time }`, ordered chronologically; times and `releaseTime` use the same monotonic millisecond clock. Finite inputs required. The default sample window is 100ms; samples older than it are ignored. Stale releases (last sample older than 60ms), fewer than two samples, under-8ms intervals, or speeds below 30 px/s yield zero. Maximum speed caps vector magnitude, not each axis separately. `DEFAULT_THROW` exposes defaults; changing that object does not configure existing environments.

| Setting | Default | Valid values |
| --- | --- | --- |
| `enabled` | true | boolean |
| `strength` | 1 | finite, at least 0 |
| `maxSpeed` | 2200 | finite, greater than 0, px/s |
| `sampleWindow` | 100 | finite, 16–250ms |

```js
const velocity = Pet.estimateReleaseVelocity([
  {x:20,y:100,time:0}, {x:50,y:90,time:20}, {x:90,y:80,time:40},
], 40, { strength:1, maxSpeed:1800 });
console.log(velocity.vx, velocity.vy);
environment.setThrowing({ enabled:true, strength:1.2, maxSpeed:1800 });
// If paused, a throw still sets velocity, but movement waits for start()/step().
```

### Physics settings

All settings can be provided at world/environment creation and changed with `configure(patch)`. `getSettings()` returns a copy. Changing gravity/friction does not reset position or velocity. Width/height are handled by `setBounds` in non-DOM worlds and by container measurement in DOM worlds.

| Setting | Default | Meaning / valid values |
| --- | --- | --- |
| `gravity` | 1500 | Downward px/s², finite and at least 0 |
| `floor` | true | Implicit bottom floor; false permits falling below bounds |
| `restitution` | 0 | Floor/platform rebound coefficient, 0–1 |
| `wallRestitution` | 0 | Side/ceiling rebound coefficient, 0–1 |
| `friction` | 9 | Ground horizontal exponential damping per second, at least 0 |
| `airDrag` | 0 | Air horizontal exponential damping per second, at least 0 |
| `maxFallSpeed` | 1800 | Positive downward velocity cap, px/s |
| `support` | center | center must lie above platform; overlap uses any body-box overlap |
| `collision` | one-way | one-way top edges, or solid axis-aligned rectangles |

```js
environment.configure({ collision:'solid', support:'center', gravity:1500,
  restitution:0.4, wallRestitution:0.7, friction:6, airDrag:0.2 });
console.log(environment.getSettings());
// Float without gravity, or disable flicking independently:
environment.setGravity(0);
environment.setThrowing({ enabled:false });
```

The app Playground defaults to solid DIVs, center support, gravity 1500, bounce 0.25, wall bounce 0.65, friction 7 and air drag 0.2. These interactive presets differ from the backward-compatible core defaults. Zero gravity does not stop existing velocity. `walk(0)` stops horizontal movement, while pause stops integration.

## 6. Non-DOM physics API

### createPhysicsWorld({ width, height, ...settings })

Creates a deterministic world, with positive finite bounds. Coordinates are y-down CSS px; step times are seconds. No DOM or animation dependency. Used for canvas/game hosts, tests or another host's surfaces.

```js
const world = Pet.createPhysicsWorld({ width:800,height:600,collision:'solid',wallRestitution:0.7 });
world.setSurfaces([{ id:'card', x:100,y:240,width:220,height:70 }]);
world.addBody({ id:'pet', x:130,y:0,width:72,height:78,vx:100,vy:0 });
const events = world.step(1/60);
const state = world.getBody('pet'); // render state.x / state.y
```

| World API | Contract / individual example |
| --- | --- |
| `addBody(input)` | Required unique nonempty ID and positive width/height; x/y required, vx/vy default 0; returns snapshot. `world.addBody({id:'b',x:0,y:0,width:30,height:30})` |
| `removeBody(id)` | Remove body and queued events. `world.removeBody('b')` |
| `getBody(id)` | Snapshot or undefined. `const b = world.getBody('pet')` |
| `getBodies()` | Array of snapshots. `world.getBodies().forEach(draw)` |
| `setBody(id, patch)` | Change x/y/vx/vy/dragging/walkSpeed; unknown ID throws. `world.setBody('pet',{vx:400,vy:-300,walkSpeed:null})` |
| `setBounds(width,height)` | Positive finite bounds, reconciled next step. `world.setBounds(640,480)` |
| `setSurfaces(rectangles)` | Replace surfaces, unique IDs, nonnegative heights; `'@floor'` reserved. `world.setSurfaces([{id:'a',x:40,y:150,width:90,height:20}])` |
| `configure(patch)` | Validate and update effective settings atomically. `world.configure({restitution:0.6})` |
| `getSettings()` | Snapshot of effective settings. `console.log(world.getSettings().support)` |
| `setGravity(value)` | Shorthand. `world.setGravity(1200)` |
| `step(seconds)` | Nonnegative finite dt, returns ordered physics events. `for(const e of world.step(1/60)) console.log(e.type)` |
| `clear()` | Remove bodies/surfaces/queued events; retain settings/bounds. `world.clear()` |

Body snapshots contain `id,x,y,width,height,vx,vy,grounded,surfaceId,dragging,walkSpeed`. `walkSpeed:null` enables inertia/friction; 0 actively holds horizontal movement. Teleports, upward velocities and grabbing detach a former support. To implement a non-DOM drag, set dragging true with positions, then false with measured release velocity. To implement a jump, check grounded and set negative vy.

### Collision, support and performance contract

- Simulation uses substeps no longer than 1/120 second and swept axis collision tests; downward tests prevent thin stationary platforms from being skipped. Each step caps elapsed catch-up at 0.25 seconds after a background tab.
- One-way mode ignores DIV sides/undersides; solid mode adds side/underside collision and resolves overlap releases. Rectangles are axis-aligned. Center support prevents edge balancing on transparent sprite padding; overlap support deliberately restores permissive legacy behavior.
- Bounds have side/top walls. Optional floor is at world height. Rebound uses the relevant coefficient; very low-speed rebounds settle to avoid endless jitter. Constant walking stops at a wall rather than repeatedly firing collisions.
- Riders follow their supporting surface's measured translation. Removing/hiding a surface causes leave and falling. A platform above the ceiling or below an enabled floor is not a valid support.
- No rotation, slopes, negative scale, rigid-body torque, pet-to-pet collisions, stacking pets, cross-iframe collision or autonomous navigation. Fast moving platforms do not continuously sweep airborne pets. Overlapping or impossible host geometry may not have a valid depenetration exit; avoid enclosing a body in walls smaller than itself.
- The DOM world bounds are the container client box, not its entire scrollable content. Page scrolling, borders, local coordinate offsets and positive axis-aligned scale are accounted for. Use a dedicated positioned, non-scrolling world wrapper; use a full-page wrapper for a full-page pet.
- A physical contact box does not derive from every animated pixel. Its center/feet are stable while arms, effects, labels and jumping poses can extend outside. Tune anchor dimensions for nonstandard art.

## 7. Sprite geometry, animation resolution and colors

### getSpriteGeometry(species), spritePresentation(species, facing = 1)

`getSpriteGeometry` returns `groundRow`, `groundOffsetY`, `nativeFacing`. The engine detects contact from the resting body, not changing per-frame effects, so animation motion is preserved. `spritePresentation` adds `flip` for the requested world direction. Built-in and catalog side-facing bodies are audited; custom definitions can override `nativeFacing`/`groundRow`. Front-facing bodies naturally have no distinct left/right face. Intentional float/bob/jump animation remains visible.

```js
const geometry = Pet.getSpriteGeometry('neko');
const presentation = Pet.spritePresentation('neko', 1);
// Byte's original art faces left, so world-right movement flips it.
console.log(presentation.flip, geometry.groundOffsetY);
```

All standing sprites share logical contact boundary y=22. The Habitat also uses a common standing floor rather than giving different depth lanes different bottom offsets. Low-level `renderPetMatrix` intentionally returns raw source coordinates for editing and interoperable JSON; apply presentation metadata when writing a custom renderer.

### resolveSpeciesAction, getSpeciesAnimationIds, getSpeciesPreviewAction, getSpeciesActionInfo

`resolveSpeciesAction(species, action)` returns body-appropriate frames/fps/loop while retaining action identity, effects and movement. Native authored cycles are exact; unsupported actions adapt semantic cycles. Explicit sprite remixes take precedence. `getSpeciesAnimationIds(species)` returns authored cycle IDs. `getSpeciesPreviewAction(species, preferred='idle')` chooses an available cycle. `getSpeciesActionInfo(species, action)` returns `{kind,actionId}`; kind is authored, adapted, procedural or custom.

```js
const action = Pet.getAction('run');
const resolved = Pet.resolveSpeciesAction('critter-otter', action);
const ids = Pet.getSpeciesAnimationIds('critter-otter');
const preview = Pet.getSpeciesPreviewAction('critter-otter', 'run');
const info = Pet.getSpeciesActionInfo('critter-otter', action);
console.log(resolved.fps, ids, preview, info.kind);
```

### renderPetMatrix, matrixToPaths, buildTokenMap, resolveColor

`renderPetMatrix(species, accessory, pixelEdits, frame, frameIndex, tick, options?)` returns a 27-row × 24-column matrix for logical y=-4 through 22. Entries are tokens/literal colors or null. Options include blink/eyeLook. This API is raw, without presentation mirroring/ground translation. `matrixToPaths(matrix,palette,yStart=-4)` groups colored SVG path data as `{color,d}` entries. `buildTokenMap(palette)` produces token-to-color mapping; `resolveColor(token,map)` returns a CSS color or no color for empty cells.

```js
const pet = Pet.getPet('byte');
const action = Pet.resolveSpeciesAction(pet.species, Pet.getAction('idle'));
const matrix = Pet.renderPetMatrix(pet.species, 'none', undefined, action.frames[0], 0, 0);
const paths = Pet.matrixToPaths(matrix, pet.palette, -4);
const colors = Pet.buildTokenMap(pet.palette);
console.log(paths.length, Pet.resolveColor('B', colors));
```

### Exported catalogs and constants

| Export | Purpose and example |
| --- | --- |
| `VERSION` | Version string; `console.log(Pet.VERSION)` |
| `BUILTIN_ACTIONS` | Built-in action definitions; `Pet.BUILTIN_ACTIONS.map(a=>a.id)` |
| `ACTION_TEMPLATES` | Templates for custom actions; `console.log(Pet.ACTION_TEMPLATES)` |
| `DEFAULT_PETS` | Original default pets; `Pet.DEFAULT_PETS.map(p=>p.name)` |
| `PERSONALITIES` | Personality definitions; `console.log(Pet.PERSONALITIES)` |
| `NEED_EFFECTS` | Per-action needs deltas; `console.log(Pet.NEED_EFFECTS)` |
| `ACCESSORY_LIST` | Available accessories; `console.log(Pet.ACCESSORY_LIST)` |
| `BUILTIN_SPECIES` | Built-in body IDs; `Pet.BUILTIN_SPECIES.includes('neko')` |
| `SPECIES_META` | Body metadata registry; `console.log(Pet.SPECIES_META.neko.label)` |
| `FIXED_TOKENS` | Fixed art-token colors; `console.log(Pet.FIXED_TOKENS)` |
| `PALETTE_THEMES` | Palette presets; `console.log(Pet.PALETTE_THEMES)` |
| `WORLD_FLOOR` | Implicit floor ID; `if(body.surfaceId===Pet.WORLD_FLOOR) console.log('ground')` |
| `DEFAULT_THROW` | Default throw options; `console.log(Pet.DEFAULT_THROW.maxSpeed)` |

Treat exported constants as read-only data. Use registration/configuration methods rather than mutating shared catalogs.

## 8. Personality and needs helpers

These helpers do not run timers or persist data. The host chooses when to update, draw and save. See the exported TypeScript types for `PetSpec`, `PetNeeds` and `ActionDef` fields.

### defaultNeeds(pet), tickNeeds, moodLabel

`defaultNeeds(pet)` creates starting fullness/energy/joy. `tickNeeds(needs, actionId, seconds)` returns updated needs using the action's effects. `moodLabel(needs)` returns `{label,emoji}` describing the overall mood.

```js
const pet = Pet.getPet('byte');
let needs = Pet.defaultNeeds(pet);
needs = Pet.tickNeeds(needs, 'walk', 1/60);
console.log(Pet.moodLabel(needs).label, Pet.moodLabel(needs).emoji);
```

### chooseAutonomousAction, getRosterIdleAction, quoteFor

`chooseAutonomousAction(pet, actions, currentActionId, needs?)` chooses an action ID from available actions using personality and needs. `getRosterIdleAction(pet)` returns a suitable resting-preview action ID. `quoteFor(pet, actionId)` returns a dialogue line. Randomized helpers are not deterministic physics.

```js
const pet = Pet.getPet('byte');
const resting = Pet.getRosterIdleAction(pet);
const next = Pet.chooseAutonomousAction(pet, Pet.listActions(), resting, Pet.defaultNeeds(pet));
console.log(next, Pet.quoteFor(pet, next));
```

## 9. Errors, accessibility and migration

- Validate imported packs, check `loadPack().errors`, and avoid unknown pet IDs. Names/quotes are data, not HTML. The documentation renderer does not execute raw HTML or scripts from Markdown.
- Settings and body coordinates must be finite; sizes positive. IDs unique. Restitution 0–1. Invalid updates throw before replacing configuration. Do not pass milliseconds to `step`; milliseconds are only for release samples.
- Respect reduced-motion preferences for decorative sprite animation and autonomous movement. Pause players explicitly in framework-free hosts. User-triggered dragging and physics are functional interactions; offer pause and disable-throw controls.
- Provide focusable anchors and keyboard equivalents for dragging. The Playground uses arrow keys/Space plus visible Walk/Stop/Jump controls. Do not hijack arrow keys while users are editing inputs.
- Existing integrations retain one-way core collision defaults; center support now avoids accidental edge balance. Choose `support:'overlap'` explicitly for legacy edge behavior. Flicking is enabled by default; disable with `throwing:{enabled:false}` for drop-only integrations.
- `facing` now consistently means world direction. Byte and other left-authored bodies are mirrored when moving right, not left. Custom packs can specify `nativeFacing` to correct a body's source orientation without repainting frames. Baseline presentation does not rewrite saved artwork or authored animation rows.
- All environment-owned RAF and pointer handlers must be cleaned up with destroy. Renderer animation lifecycle is separate. Never reuse a detached pet handle except for idempotent destroy; create a new handle on remount.

For a standalone, dependency-free working host, open [HTML environment example](./examples/environment.html) from the served repository. For source-pack authoring, use the Character Guide. The Playground and this API reference are independent app pages, with direct hash links and browser back/forward navigation.

## 10. MCP and agent-controlled hosts

The **Agent** page (`#/agent`) is an opt-in local companion host. The complete
[MCP setup and tool reference](./docs/MCP.md) covers stdio client configuration,
private pairing, permissions, every tool/resource and content-authoring examples.
There is also a [standalone host](./examples/agent.html). No connection occurs
until the user enters a local bridge URL/token and presses Connect.

### mountAgentHost(container, options?)

A ready-made browser renderer/physics/runtime adapter. Options: pet (ID), size
(24–240, default 72), onConnectionStatus. The container needs nonzero dimensions;
mark DIVs with data-pet-surface and optionally data-pet-target names. Returns
runtime, connect, disconnect, destroy. It appends its own anchor without taking
over surrounding DOM. Clean up on route exit. It respects reduced-motion sprite
preferences. Server and browser catalogs are separate until explicit sync.

```js
const host=Pet.mountAgentHost(document.querySelector('#world'),{
  pet:'byte',size:72,onConnectionStatus:console.log,
});
host.connect('ws://127.0.0.1:4318', userSuppliedToken, 'My world');
host.runtime.cue({action:'happy',dialogue:'Ready to help!',durationMs:4000});
host.disconnect(); // cancels commands, stops walking
host.destroy(); // idempotent; releases connection, timers, player, physics and DOM
```

### createAgentRuntime(options)

Renderer-independent command runtime. Required callbacks: getPets(), getActions(),
present({petId,action,dialogue,facing}). Optional: defaultPetId, move(command),
getPosition(), getTargets(), loadPack(pack), onEvent(event). Rendering is atomic
per presentation; clock/physics stay in your host. It returns to selected-pet Idle
on command expiry, not to an external autonomous brain.

| Runtime method | Example and behavior |
| --- | --- |
| getState() | `runtime.getState()` includes selected pet, presentation, commandId, activity, expiresAt, queue, fallback info, position and targets |
| cue(input) | `runtime.cue({action:'working',dialogue:'Testing…',durationMs:12000})`; at least action or dialogue, max 240 text chars, duration 100–300000ms, default 4000 |
| setActivity(input) | `runtime.setActivity({activity:'testing',durationMs:60000})`; thinking/working/testing/waiting/success/error/idle, leases expire |
| select(petId) | `runtime.select('pip')`; cancels prior commands and walking |
| cancel(commandId?) | `runtime.cancel()` clears all and stops movement; passing a queued ID removes only that cue |
| move(input) | `runtime.move({kind:'walk',speed:100,durationMs:2000})`; jump/stop/moveTo/target also supported; walking stops on expiry |
| loadPack(pack) | `runtime.loadPack(pack)` delegates to the host's registry; unsupported hosts throw |
| dispatch(method,args) | `runtime.dispatch('cue',{dialogue:'Hello'})`; fixed whitelist state/cue/activity/select/cancel/move/loadPack, no arbitrary code |
| destroy() | `runtime.destroy()` cancels timers, stops movement and permanently detaches runtime |

Cues can queue with interrupt:false; lower priority than the active cue also queues.
Priority is 0–10, highest first, queue capacity 16. Activities replace the current
cue, default duration 60s. Runtime methods throw on unknown pet/action or invalid
bounds. Dialogue is plain text; host must not interpret it as HTML. Typed exports
include AgentRuntime, AgentRuntimeOptions, AgentPresentation, AgentCue, AgentMove,
and Activity. Movement targets are explicit placements, not navigation/pathfinding.

### connectAgentSession(options)

Explicit browser WebSocket client. Options: url, token, runtime, label?, onStatus?.
URL must be a loopback ws/wss URL without query, credentials or path. Token is sent
in an authentication message, not a URL, and is not persisted. Commands are handled
in order and acknowledged only after runtime dispatch. disconnect() cancels runtime
commands and closes the socket; the runtime itself remains reusable until destroyed.
There is no automatic reconnection. Browser security policies still apply.

```js
const runtime=Pet.createAgentRuntime({
  getPets:Pet.listPets,getActions:Pet.listActions,
  present:state=>renderActionAndDialogueTogether(state),
});
const connection=Pet.connectAgentSession({
  url:'ws://127.0.0.1:4318',token:userSuppliedToken,runtime,
  label:'Custom renderer',onStatus:console.log,
});
connection.disconnect();runtime.destroy();
```

AgentConnectionOptions is the typed connection contract. For local MCP startup,
use `node mcp/server.mjs` in an MCP client. Default permissions allow control only;
--allow-drafts enables ephemeral authoring and --allow-write enables versioned disk
writes. The bridge binds only to 127.0.0.1 and requires an exact allowed browser
origin plus a fresh pairing token. See the separate MCP guide before enabling writes.
