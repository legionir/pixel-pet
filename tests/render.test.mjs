import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import * as engine from '../lib/pixel-pet.js';

test('canvas and SVG integrations use every authored frame, palette edits and loop setting', () => {
  const pet = engine.getPet('char_skipper');
  const action = engine.resolveSpeciesAction(pet.species, engine.getAction('idle'));
  assert.equal(action.frames.length, 4);
  const map = engine.buildTokenMap(pet.palette);
  for (let frame = 0; frame < 4; frame++) {
    const drawn = [];
    const ctx = { fillStyle: '', fillRect(x, y, w, h) { drawn.push([x, y, w, h, this.fillStyle]); } };
    engine.renderToCanvas(ctx, pet, 'idle', frame, { scale: 1 });
    const matrix = engine.renderPetMatrix(pet.species, pet.accessory, pet.pixelEdits, action.frames[frame], frame, frame);
    const expected = matrix.flatMap((row, y) => row.flatMap((token, x) => {
      const color = engine.resolveColor(token, map);
      const geometry = engine.spritePresentation(pet.species, 1);
      return color ? [[geometry.flip ? 23 - x : x, y + geometry.groundOffsetY, 1, 1, color]] : [];
    }));
    assert.deepEqual(drawn, expected);
  }
  const canvases = [];
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { configurable: true, value: {
    createElement(tag) {
      assert.equal(tag, 'canvas');
      const canvas = { width: 0, height: 0, getContext: () => ({ fillRect() {} }), toDataURL: () => 'data:image/png;base64,' };
      canvases.push(canvas);
      return canvas;
    },
  } });
  try {
    engine.spriteSheetDataURL(pet, 'idle', 8);
    assert.equal(canvases[0].width, 4 * 24 * 8, 'sheet includes all four idle frames, not the two generic frames');
    assert.equal(canvases[0].height, 27 * 8);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else delete globalThis.document;
  }
});

test('library players and web components switch authored timing and frames with the pet', () => {
  const dom = new JSDOM('<!doctype html><body><div id="pet"></div></body>', { runScripts: 'outside-only' });
  try {
    dom.window.structuredClone = structuredClone;
    let delay;
    let intervalCalls = 0;
    let callback;
    dom.window.setInterval = (fn, ms) => { delay = ms; callback = fn; return ++intervalCalls; };
    dom.window.clearInterval = () => {};
    dom.window.eval(readFileSync(new URL('../lib/pixel-pet.umd.js', import.meta.url), 'utf8'));
    const api = dom.window.PixelPet;
    const normalizedSVG = (...args) => {
      const container = dom.window.document.createElement('div');
      container.innerHTML = api.renderSVG(...args);
      return container.innerHTML;
    };
    const player = api.mount('#pet', { pet: 'char_skipper', action: 'idle', shadow: false });
    assert.equal(delay, Math.round(1000 / 3));
    callback();
    assert.equal(player.element.innerHTML, normalizedSVG('char_skipper', 'idle', 1, { shadow: false, blink: false }));
    player.setPet('char_bubbles');
    assert.equal(delay, 500, 'changing species updates the timer even if action ID is unchanged');
    player.setAction('walk');
    assert.equal(delay, 250);
    player.pause();
    const before = intervalCalls;
    player.setPet('char_skipper');
    assert.equal(intervalCalls, before, 'changing a paused player cannot resume it');
    player.play();
    assert.equal(delay, Math.round(1000 / 6));
    player.destroy();
    assert.equal(player.element.innerHTML, '');
    const element = dom.window.document.createElement('pixel-pet');
    element.setAttribute('static', '');
    element.setAttribute('shadow', 'false');
    element.setAttribute('pet', 'char_skipper');
    element.setAttribute('action', 'idle');
    element.setAttribute('frame', '3');
    dom.window.document.body.appendChild(element);
    assert.equal(element.shadowRoot.querySelector('svg').outerHTML, normalizedSVG('char_skipper', 'idle', 3, { shadow: false }));
  } finally {
    dom.window.close();
  }
});

test('all catalog bodies have a stable standing baseline and source-aware world facing', () => {
  for (const species of new Set(engine.listPets().map((p) => p.species))) {
    const geometry = engine.getSpriteGeometry(species);
    assert.equal(geometry.groundRow + geometry.groundOffsetY, 21, species);
    if (!engine.SPECIES_META[species].floating) {
      const idle = engine.resolveSpeciesAction(species, engine.getAction('idle'));
      const neutral = { ...idle.frames[0], dx: 0, dy: 0, emote: 'none', prop: 'none' };
      const matrix = engine.renderPetMatrix(species, 'none', undefined, neutral, 0, 0);
      const renderedFoot = matrix.findLastIndex((row) => row.some(Boolean)) - 4;
      assert.equal(renderedFoot + geometry.groundOffsetY, 21, `${species} visible pixels touch the common ground`);
    }
    assert.equal(engine.spritePresentation(species, 1).flip, geometry.nativeFacing === -1);
    assert.equal(engine.spritePresentation(species, -1).flip, geometry.nativeFacing === 1);
  }
  for (const species of ['neko', 'mochi', 'kitty', 'tabby', 'critter-snail', 'critter-kiwi', 'critter-seahorse']) {
    assert.equal(engine.spritePresentation(species, 1).flip, true, `${species} faces left in source art`);
  }
  for (const species of ['critter-hedgehog', 'critter-toucan', 'critter-flamingo']) {
    assert.equal(engine.spritePresentation(species, 1).flip, false, `${species} faces right in source art`);
  }
  const byte = engine.renderSVG('byte', 'walk', 0, { facing: 1 });
  assert.match(byte, /scale\(-1,1\)/, 'right-moving Byte mirrors its left-authored source');
  assert.doesNotMatch(engine.renderSVG('byte', 'walk', 0, { facing: -1 }), /scale\(-1,1\)/);
  engine.defineSpecies({ id: 'geometry-check', label: 'Geometry Check', art: ['.....BB.................'], limbs: 'none', autoOutline: false, face: false, nativeFacing: -1 });
  assert.equal(engine.getSpriteGeometry('geometry-check').groundOffsetY, 21);
  engine.defineSpecies({ id: 'geometry-check', label: 'Geometry Check', art: ['.....BB.................'], limbs: 'none', autoOutline: false, face: false, nativeFacing: 1, groundRow: 5 });
  assert.equal(engine.getSpriteGeometry('geometry-check').groundOffsetY, 16, 'redefinition invalidates geometry cache');
  assert.equal(engine.spritePresentation('geometry-check', 1).flip, false);
  engine.removeSpecies('geometry-check');
  assert.ok(engine.validateSpecies({ id: 'bad-facing', nativeFacing: 0 }).some((e) => e.includes('nativeFacing')));
  assert.ok(engine.validateSpecies({ id: 'bad-ground', groundRow: NaN }).some((e) => e.includes('groundRow')));
  assert.deepEqual(engine.validateSpecies(null), ['species must be an object']);
});

test('the dedicated API page documents every runtime export and individual environment methods', () => {
  const reference = readFileSync(new URL('../docs/API.md', import.meta.url), 'utf8');
  for (const name of Object.keys(engine)) assert.ok(reference.includes(name), `${name} is documented`);
  const world = engine.createPhysicsWorld({ width: 100, height: 100 });
  for (const name of Object.keys(world)) assert.ok(reference.includes(name), `world.${name} is documented`);
});
