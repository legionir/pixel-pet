import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { createPhysicsWorld, WORLD_FLOOR } from '../lib/pixel-pet.js';
const platform = { id: 'card', x: 40, y: 150, width: 140, height: 50 };
const setup = (opts = {}) => {
  const world = createPhysicsWorld({ width: 400, height: 400, ...opts });
  world.setSurfaces([platform]);
  world.addBody({ id: 'pet', x: 75, y: 0, width: 40, height: 40 });
  return world;
};
const advance = (world, n = 120) => { const events = []; for (let i = 0; i < n; i++) events.push(...world.step(1 / 120)); return events; };

test('gravity lands once on DIV top geometry, stays stable, then falls off edges', () => {
  const world = setup();
  const events = advance(world);
  assert.equal(world.getBody('pet').y, 110);
  assert.equal(world.getBody('pet').surfaceId, 'card');
  assert.equal(events.filter((e) => e.type === 'land').length, 1);
  world.setBody('pet', { walkSpeed: 150 });
  const walking = advance(world, 260);
  assert.ok(walking.some((e) => e.type === 'leave' && e.surfaceId === 'card'));
  assert.ok(walking.some((e) => e.type === 'land' && e.surfaceId === WORLD_FLOOR));
  assert.equal(world.getBody('pet').x, 360);
  assert.equal(world.getBody('pet').y, 360);
  assert.equal(world.getBody('pet').walkSpeed, null);
});

test('swept falls cannot tunnel, and platforms are one-way when jumping', () => {
  const world = setup({ gravity: 0, maxFallSpeed: 10000 });
  world.setSurfaces([{ ...platform, height: 1 }]);
  world.setBody('pet', { vy: 9000 });
  world.step(0.25);
  assert.equal(world.getBody('pet').y, 110);
  world.setBody('pet', { y: 230, vy: -700 });
  world.step(0.2);
  assert.ok(world.getBody('pet').y < platform.y - 40, 'upward motion passes through platform');
  assert.equal(world.getBody('pet').grounded, false);
  world.setGravity(1500);
  advance(world, 220);
  assert.equal(world.getBody('pet').surfaceId, 'card');
});

test('moving/removed surfaces, resized bounds, dragging and events remain coherent', () => {
  const world = setup(); advance(world);
  world.setSurfaces([{ ...platform, x: 65, y: 170 }]); world.step(0);
  assert.equal(world.getBody('pet').x, 100);
  assert.equal(world.getBody('pet').y, 130);
  world.setBody('pet', { dragging: true });
  assert.ok(world.step(0).some((e) => e.type === 'leave'));
  world.setBody('pet', { x: -100, y: 900 }); world.step(0.2);
  assert.equal(world.getBody('pet').x, 0);
  assert.equal(world.getBody('pet').y, 360);
  world.setBody('pet', { dragging: false }); advance(world);
  world.setBounds(100, 200); world.step(0);
  assert.equal(world.getBody('pet').y, 160);
  world.setBody('pet', { x: 50, y: 0 }); advance(world);
  world.setSurfaces([]);
  assert.ok(world.step(0.1).some((e) => e.type === 'leave'));
});

test('physics validates inputs, returns snapshots, supports restitution and capped catch-up', () => {
  assert.throws(() => createPhysicsWorld({ width: 0, height: 100 }));
  const world = setup({ restitution: 0.5 });
  assert.throws(() => world.step(NaN));
  assert.throws(() => world.setGravity(-1));
  assert.throws(() => world.addBody({ id: 'pet', x: 0, y: 0, width: 20, height: 20 }));
  assert.throws(() => world.setSurfaces([{ ...platform, id: WORLD_FLOOR }]));
  const snapshot = world.getBody('pet'); snapshot.x = 999;
  assert.equal(world.getBody('pet').x, 75);
  world.step(999); assert.ok(world.getBody('pet').y < 110, 'background-tab catch-up capped');
  let bounced = false;
  for (let i = 0; i < 240; i++) { world.step(1 / 120); if (world.getBody('pet').vy < 0) bounced = true; }
  assert.ok(bounced);
  world.clear(); assert.deepEqual(world.getBodies(), []);
});

function fixture() {
  const dom = new JSDOM('<div id="stage"><div data-pet-surface="card"></div><div id="pet" style="color:red"></div><div id="second"></div></div>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const win = dom.window;
  win.structuredClone = structuredClone;
  win.eval(readFileSync(new URL('../lib/pixel-pet.umd.js', import.meta.url), 'utf8'));
  const stage = win.document.querySelector('#stage');
  const surface = stage.firstElementChild;
  const el = win.document.querySelector('#pet');
  let size = { width: 400, height: 400 };
  for (const key of ['clientWidth', 'offsetWidth']) Object.defineProperty(stage, key, { get: () => size.width });
  for (const key of ['clientHeight', 'offsetHeight']) Object.defineProperty(stage, key, { get: () => size.height });
  stage.getBoundingClientRect = () => ({ left: 20, top: 30, width: size.width * 2, height: size.height * 2 });
  let rect = { left: 100, top: 330, width: 280, height: 100 };
  surface.getBoundingClientRect = () => rect;
  const pointer = (type, x, y, id = 1) => {
    const event = new win.Event(type, { bubbles: true, cancelable: true });
    Object.assign(event, { clientX: x, clientY: y, pointerId: id, button: 0, isPrimary: true });
    el.dispatchEvent(event);
  };
  return { dom, win, stage, surface, el, pointer, resize: (w, h) => { size = { width: w, height: h }; }, moveSurface: (x, y) => { rect = { ...rect, left: x, top: y }; } };
}

test('DOM environment composes with mount, scopes surfaces, handles scaled pointer drag/cancel and cleanup', () => {
  const f = fixture();
  try {
    const events = [];
    const env = f.win.PixelPet.createEnvironment(f.stage, { autoStart: false, onEvent: (e) => events.push(e) });
    const player = f.win.PixelPet.mount(f.el, { pet: 'mochi', size: 40 });
    const pet = env.addPet(player.element, { width: 40, height: 45, x: 75 });
    for (let i = 0; i < 90; i++) env.step(1 / 120);
    assert.equal(pet.getState().y, 105);
    assert.equal(events.find((e) => e.type === 'land').surface, f.surface);
    assert.match(f.el.style.transform, /75px, 105px/);
    f.pointer('pointerdown', 190, 250);
    assert.equal(pet.getState().dragging, true);
    f.pointer('pointermove', 250, 170, 2);
    assert.equal(pet.getState().x, 75, 'other pointers ignored');
    f.pointer('pointermove', 250, 170);
    assert.equal(pet.getState().x, 105);
    assert.equal(pet.getState().y, 65);
    f.pointer('pointercancel', 250, 170);
    assert.equal(pet.getState().dragging, false);
    for (let i = 0; i < 90; i++) env.step(1 / 120);
    assert.equal(pet.getState().y, 105, 'cancel releases into gravity, not teleport');
    assert.equal(pet.jump(500), true);
    assert.equal(pet.jump(500), false, 'cannot jump in midair');
    env.setSurfaces([]);
    pet.moveTo(350, 300); env.step(0);
    f.resize(200, 200); env.step(0);
    assert.equal(pet.getState().x, 160);
    assert.equal(pet.getState().y, 155);
    env.destroy(); env.destroy(); pet.destroy();
    assert.equal(f.el.style.transform, '');
    assert.equal(f.el.style.color, 'red');
    assert.equal(f.stage.style.position, '');
    assert.throws(() => env.step(0));
    assert.throws(() => pet.walk(10));
    assert.ok(f.el.querySelector('svg'), 'environment does not destroy the independent player');
    player.destroy();
  } finally { f.dom.window.close(); }
});

test('DOM environment follows moving and removed DIVs and rejects accidental reparenting', () => {
  const f = fixture();
  try {
    const env = f.win.PixelPet.createEnvironment(f.stage, { autoStart: false });
    const pet = env.addPet(f.el, { width: 40, height: 40, x: 75 });
    for (let i = 0; i < 90; i++) env.step(1 / 120);
    f.moveSurface(120, 370); env.step(0);
    assert.equal(pet.getState().x, 85); assert.equal(pet.getState().y, 130);
    f.surface.remove(); env.step(0.1);
    assert.equal(pet.getState().grounded, false); assert.ok(pet.getState().y > 130);
    assert.throws(() => env.addPet(f.el, { width: 40, height: 40 }));
    assert.throws(() => env.addPet(f.win.document.createElement('div'), { width: 40, height: 40 }));
    const second = env.addPet(f.stage.querySelector('#second'), { width: 30, height: 30 });
    second.impulse(100, 50); env.step(0.1); assert.ok(second.getState().x > 0);
    pet.destroy(); assert.throws(() => pet.getState());
    env.destroy();
  } finally { f.dom.window.close(); }
});

test('environment RAF lifecycle has one loop, pause/reset and deterministic manual stepping', () => {
  const f = fixture();
  try {
    let next = 0; const callbacks = new Map();
    f.win.requestAnimationFrame = (fn) => { callbacks.set(++next, fn); return next; };
    f.win.cancelAnimationFrame = (id) => callbacks.delete(id);
    const env = f.win.PixelPet.createEnvironment(f.stage);
    env.start(); assert.equal(callbacks.size, 1);
    const pet = env.addPet(f.el, { width: 40, height: 40 });
    const tick = (time) => { const [id, fn] = [...callbacks][0]; callbacks.delete(id); fn(time); };
    tick(100); tick(200); assert.ok(pet.getState().y > 0);
    env.pause(); assert.equal(callbacks.size, 0);
    env.start(); const before = pet.getState().y;
    tick(100000); assert.equal(pet.getState().y, before);
    env.destroy(); assert.equal(callbacks.size, 0);
  } finally { f.dom.window.close(); }
});

test('platforms cannot carry pets outside the ceiling/floor, optional floor allows free fall', () => {
  const world = setup(); advance(world);
  world.setSurfaces([{ ...platform, y: 15 }]);
  const leave = world.step(0);
  assert.equal(world.getBody('pet').grounded, false);
  assert.ok(leave.some((e) => e.type === 'leave'));
  world.setSurfaces([{ ...platform, y: 600 }]); advance(world);
  assert.equal(world.getBody('pet').surfaceId, WORLD_FLOOR);
  assert.equal(world.getBody('pet').y, 360);
  const falling = setup({ floor: false }); falling.setSurfaces([]);
  advance(falling, 240);
  assert.ok(falling.getBody('pet').y > 400);
  assert.equal(falling.getBody('pet').grounded, false);
  assert.throws(() => world.setBody('pet', { x: null }));
});

test('surface discovery refreshes additions/visibility; coordinates include borders and local scroll', () => {
  const f = fixture();
  try {
    Object.defineProperty(f.stage, 'clientLeft', { value: 2 });
    Object.defineProperty(f.stage, 'clientTop', { value: 3 });
    f.stage.scrollLeft = 10; f.stage.scrollTop = 20;
    const env = f.win.PixelPet.createEnvironment(f.stage, { autoStart: false });
    const pet = env.addPet(f.el, { width: 40, height: 40, x: 75 });
    for (let i = 0; i < 90; i++) env.step(1 / 120);
    assert.equal(pet.getState().y, 127, 'local top = (330 - 30 - 3*2)/2 + 20');
    f.surface.style.visibility = 'hidden';
    assert.ok(env.step(0.1).some((e) => e.type === 'leave'));
    assert.equal(pet.getState().grounded, false);
    f.surface.style.visibility = 'visible';
    const added = f.surface.cloneNode(); added.textContent = 'New shelf';
    added.getBoundingClientRect = () => ({ left: 100, top: 530, width: 280, height: 30 });
    f.stage.appendChild(added);
    for (let i = 0; i < 90; i++) env.step(1 / 120);
    assert.equal(env.getSurface(pet.getState().surfaceId), added);
    // Grab at the body's top-left in client pixels, preserving border/scroll offsets.
    const before = pet.getState();
    const cx = 20 + 4 + (before.x - 10) * 2;
    const cy = 30 + 6 + (before.y - 20) * 2;
    f.pointer('pointerdown', cx, cy); f.pointer('pointermove', cx + 40, cy - 60);
    assert.equal(pet.getState().x, before.x + 20);
    assert.equal(pet.getState().y, before.y - 30);
    env.destroy();
  } finally { f.dom.window.close(); }
});
