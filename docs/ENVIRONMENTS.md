# Pets in physical environments

`createEnvironment` adds local, y-down gravity and DOM platforms to an existing
pet renderer. It is framework-free and works with `mount()`, `<pixel-pet>`, React,
or your own sprite renderer. `createPhysicsWorld` is the independent deterministic
math layer for canvas, games, and other hosts. Both are exported by the ESM and
UMD bundles, with TypeScript declarations.

The Habitat tab's **Try it: drag the pet onto the page** demo uses this same API.
The ambient Live Pet Habitat retains its depth-lane simulation; the playground
is the physical environment, not a change to all ambient pet movement.

## Ready-to-use DOM integration

```html
<div id="world" style="position:relative; height:460px; overflow:hidden">
  <div data-pet-surface style="position:absolute; left:15%; top:170px; width:55%; height:70px">
    An ordinary DIV platform
  </div>
  <div id="buddy"></div>
</div>
```

```js
import { mount, createEnvironment } from '@legionir/pixel-pet';

const container = document.querySelector('#world');
const player = mount('#buddy', { pet: 'mochi', size: 72 });
let lastAction = '';
let lastFacing = 1;
const environment = createEnvironment(container, {
  surfaces: '[data-pet-surface]', // opt-in; do not turn every nested DIV into a floor
  gravity: 1500,                 // CSS pixels / second²
  floor: true,                   // implicit floor at container bottom
  onEvent(event) {
    // event.type: 'land' | 'leave' | 'wall'
    // event.bodyId, event.surfaceId; event.surface is the actual DIV, or null
    if (event.type === 'land') console.log('Landed on', event.surface);
  },
});
const buddy = environment.addPet(player.element, {
  id: 'buddy', width: 72, height: 81, x: 80, y: 5,
  draggable: true, // mouse/touch/pen, pointer capture, cancel/lost-capture cleanup
  onUpdate(body) {
    const action = body.dragging ? 'happy' : !body.grounded ? 'jump'
      : Math.abs(body.vx) > 1 ? 'walk' : 'idle';
    if (action !== lastAction) { player.setAction(action); lastAction = action; }
    const facing = body.vx === 0 ? lastFacing : body.vx > 0 ? 1 : -1;
    if (facing !== lastFacing) { player.setFacing(facing); lastFacing = facing; }
  },
});

buddy.walk(100);        // right, px/s; negative = left; walk(0) stops
buddy.jump(620);        // upward px/s, only while grounded; returns boolean
buddy.impulse(80, -50); // add velocity; cancels continuous walking
buddy.moveTo(60, 10);   // teleport, detach, reset velocity; gravity resumes
buddy.getState();      // independent snapshot, including grounded/surfaceId/dragging

environment.setGravity(1100);
environment.setSurfaces('.platform'); // or an iterable of existing HTML elements
// Moving, inserted, resized, hidden, or removed platforms are measured each frame.
// Existing riders follow the translation of their supporting platform.
environment.refresh();
environment.pause();
environment.step(1 / 60); // also available with { autoStart: false }
environment.start();     // idempotent; resumes with a fresh clock

// On route exit / component unmount:
buddy.destroy();        // optional individual detach, restores owned inline styles
environment.destroy(); // idempotent, cancels RAF, removes handlers, detaches all pets
player.destroy();      // renderer lifecycle is deliberately separate
```

For the UMD script, use `PixelPet.createEnvironment(...)` and `PixelPet.mount(...)`.
You may add multiple pets; each must have a unique ID. Pets are independent and
**do not collide with one another**. Callbacks receive snapshots, not mutable
engine internals. Keep per-frame callbacks cheap and avoid resetting animations
on every update (as the example demonstrates).

## Host / framework contract

- Give the container a nonzero laid-out width/height. It becomes `position:relative`
  only if originally static. Give it `overflow:hidden` if you want clipping.
- A pet anchor must be a **direct child** of that container. The adapter never
  reparents DOM nodes. Put your React component or `<pixel-pet>` inside that
  anchor, or pass `mount(...).element` as above. Attach in an effect after mount;
  call `environment.destroy()` in cleanup. The demo is a full React example.
- Width/height describe the pet collision box in local CSS pixels. Rendering and
  sprite padding are independent; use a wrapper or offsets to tune visible feet.
- The adapter owns the anchor's position, dimensions, transform, touch-action,
  and user-select until detach. Do not apply movement transitions or animated
  transforms to that same anchor; animate an inner sprite instead. Original
  inline styles are restored on destroy. It does not destroy your renderer.
- Pointer coordinates account for container borders, page scroll, local scroll,
  and positive axis-aligned scaling. Bounds are the container's **client box**,
  not the entire scrollable document. Use a positioned full-page wrapper if you
  want a whole-page world. Surface queries are scoped to that wrapper.
- Gravity, walking, jumps, and manual stepping work independently of sprite
  animation. Hosts should respect reduced-motion preferences for decorative
  animation and avoid auto-walking when appropriate. The demo auto-falls once;
  further movement is user-triggered.

## Physics semantics and limits

Surfaces are **one-way top edges**, not solid 3-D objects: a pet can jump through
from below, lands when falling across the top, and falls after walking off an
edge. Surface thickness is metadata, not a wall/ceiling collider. Opt in only
intended ledges. Platforms too close to the ceiling for the pet's collision box
are not landable. No slopes, arbitrary rotation, negative scale, solid side
collisions, stacking pets, iframe-crossing, or automatic autonomous pathfinding
are provided. Platform translation carries riders, but fast moving platforms
sweeping through airborne pets are not continuously swept.

The world provides side/top bounds and an optional bottom floor (`'@floor'`,
exported as `WORLD_FLOOR`). Gravity defaults to 1500, max fall speed to 1800,
restitution to 0, and grounded friction to 9. Units are CSS px and seconds.
Substeps are at most 1/120 second; swept downward top-edge collision prevents
fast falls through thin stationary platforms. Each `step()` caps catch-up at
0.25 seconds to avoid giant jumps after background tabs. Landing is emitted once
on contact, not every resting frame. Removing a support emits `leave` and gravity
resumes. Window scrolling needs no custom listeners; geometry is refreshed each
frame. After pausing, use `step(0)` to reconcile changed layout without time advance.

## Non-DOM hosts

```js
import { createPhysicsWorld } from '@legionir/pixel-pet';
const world = createPhysicsWorld({ width: 800, height: 600, gravity: 1500 });
world.setSurfaces([{ id: 'ledge', x: 100, y: 240, width: 260, height: 30 }]);
world.addBody({ id: 'pet', x: 140, y: 0, width: 72, height: 81 });
world.setBody('pet', { walkSpeed: 90 });
const events = world.step(1 / 60);
const body = world.getBody('pet'); // draw body.x/body.y in your renderer
// Also: setBounds, setGravity, getBodies, removeBody, clear.
```

`setBody` accepts `x/y/vx/vy/dragging/walkSpeed`. A null `walkSpeed` allows inertia
and friction; 0 holds horizontal motion still. Position/velocity inputs must be
finite; sizes positive; IDs unique. Importing the physics engine is safe without
a browser. Only calling `createEnvironment` requires actual DOM elements.
