import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import * as engine from '../lib/pixel-pet.js';

const readJSON = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const incoming = readJSON('../examples/new-pets-pack.json');
const critters = readJSON('../new/need_fix.json');
const legacyAnimations = readJSON('../src/pets/legacyCritterAnimations.json');
const artFixture = readJSON('./fixtures/critter-art.json');
const packs = ['from-zips-pack', 'frog-pack', 'ten-new-pets-pack', 'new-pets-pack'].map((name) =>
  readJSON(`../examples/${name}.json`),
).concat(critters);
const pets = engine.listPets();
const actions = engine.listActions();
const species = engine.getCustomSpecies();
const nonEnglishScript = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff\u200e\u200f]/u;

function uniqueIds(items, label) {
  assert.equal(new Set(items.map((item) => item.id)).size, items.length, `${label}: duplicate IDs`);
}

test('every factory pet and action is included exactly once', () => {
  assert.equal(pets.length, 237);
  assert.equal(actions.length, 93);
  assert.equal(species.length, 162);
  assert.equal(incoming.pets.length, 105);
  assert.equal(incoming.species.length, 41);
  assert.equal(incoming.customActions.length, 18);
  uniqueIds(pets, 'pets');
  uniqueIds(actions, 'actions');
  uniqueIds(species, 'species');
  for (const pack of packs) {
    for (const pet of pack.pets) assert.ok(engine.getPet(pet.id), pet.id);
    for (const action of pack.customActions) assert.ok(engine.getAction(action.id), action.id);
  }
  for (const file of ['little-wonders-pixelpet-pack.json', 'pixelpet-50-pack.json', 'pets.json']) {
    const text = readFileSync(new URL(`../new/${file}`, import.meta.url), 'utf8');
    const source = JSON.parse(text.slice(text.indexOf('{')));
    for (const pet of source.pets) {
      const imported = engine.getPet(pet.id);
      assert.ok(imported, `${file}: ${pet.id}`);
      for (const key of [
        'palette',
        'stats',
        'accessory',
        'personalityId',
        'pixelEdits',
        'onPetAction',
        'onFeedAction',
      ]) {
        if (pet[key] !== undefined) assert.deepEqual(imported[key], pet[key], `${pet.id}.${key}`);
      }
    }
    for (const original of source.species ?? []) {
      const id =
        file === 'pixelpet-50-pack.json' && original.id === 'mushling' ? 'pack50-mushling' : original.id;
      assert.deepEqual(
        species.find((item) => item.id === id),
        { ...original, id },
      );
    }
    for (const original of source.customActions) {
      const imported = engine.getAction(original.id);
      for (const [index, frame] of original.frames.entries()) {
        for (const [key, value] of Object.entries(frame))
          assert.deepEqual(imported.frames[index][key], value);
      }
    }
  }
});

test('factory data and shipped text are English-only', () => {
  assert.doesNotMatch(JSON.stringify({ pets, actions, species }), nonEnglishScript);
  function scan(path) {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const next = new URL(entry.name + (entry.isDirectory() ? '/' : ''), path);
      if (entry.isDirectory()) scan(next);
      else if (/\.(tsx?|json|md|m?js|html|css)$/.test(entry.name)) {
        assert.doesNotMatch(readFileSync(next, 'utf8'), nonEnglishScript, next.pathname);
      }
    }
  }
  // Check shipped code, data and public documentation.
  for (const folder of ['src/', 'examples/', 'lib/', 'docs/']) scan(new URL(`../${folder}`, import.meta.url));
  for (const path of ['../README.md', '../index.html', '../new/need_fix.json'])
    assert.doesNotMatch(readFileSync(new URL(path, import.meta.url), 'utf8'), nonEnglishScript);
});

test('all species validate, all pets are complete, and action references resolve', () => {
  for (const definition of species) assert.deepEqual(engine.validateSpecies(definition), [], definition.id);
  for (const pet of pets) {
    assert.match(pet.id, /^[a-z0-9_-]+$/);
    assert.ok(pet.name.length > 0 && pet.name.length <= 24, pet.id);
    assert.ok(engine.SPECIES_META[pet.species], `${pet.id}: unknown species`);
    assert.ok(engine.PERSONALITIES[pet.personalityId], `${pet.id}: unknown personality`);
    for (const color of Object.values(pet.palette)) assert.match(color, /^#[0-9a-f]{6}$/i, pet.id);
    for (const stat of Object.values(pet.stats))
      assert.ok(Number.isFinite(stat) && stat >= 0 && stat <= 100, pet.id);
    for (const key of ['traits', 'quotes', 'petQuotes', 'feedQuotes']) {
      assert.ok(Array.isArray(pet[key]) && pet[key].length > 0, `${pet.id}.${key}`);
      assert.ok(
        pet[key].every((value) => typeof value === 'string' && value.trim()),
        `${pet.id}.${key}`,
      );
    }
    for (const id of [pet.onPetAction, pet.onFeedAction, ...Object.keys(pet.actionQuotes ?? {})]) {
      assert.ok(engine.getAction(id), `${pet.id}: unknown action ${id}`);
    }
  }
  assert.notDeepEqual(
    species.find((item) => item.id === 'mushling').art,
    species.find((item) => item.id === 'pack50-mushling').art,
    'both conflicting mushroom body designs must be preserved',
  );
});

test('all action frames use the engine schema and valid animation settings', () => {
  const values = {
    eye: 'normal wide happy closed sad heart wink focus',
    mouth: 'smile cat open o sad flat yum beak',
    earMood: 'normal up droop',
    armL: 'down up out wave hold',
    armR: 'down up out wave hold',
    leg: 'stand left right tuck sit',
    prop: 'none laptop hammer coffee onigiri book gamepad flower ball',
    emote: 'none hearts tear zzz note spark sparkle code steam question',
  };
  for (const action of actions) {
    assert.ok(Number.isFinite(action.fps) && action.fps >= 1 && action.fps <= 16, action.id);
    assert.ok(
      Number.isFinite(action.moveSpeed) && action.moveSpeed >= 0 && action.moveSpeed <= 36,
      action.id,
    );
    assert.equal(typeof action.loop, 'boolean', action.id);
    assert.ok(action.frames.length > 0, action.id);
    uniqueIds(action.frames, `${action.id} frames`);
    for (const frame of action.frames) {
      assert.ok(typeof frame.id === 'string' && frame.id.length > 0, action.id);
      for (const [key, allowed] of Object.entries(values)) {
        if (frame[key] !== undefined)
          assert.ok(allowed.split(' ').includes(frame[key]), `${action.id}.${key}: ${frame[key]}`);
      }
    }
  }
});

test('every pet renders every frame of every action without fallback or invalid SVG', () => {
  let rendered = 0;
  for (const pet of pets) {
    for (const action of actions) {
      const resolved = engine.resolveSpeciesAction(pet.species, action);
      for (let frame = 0; frame < resolved.frames.length; frame++) {
        const svg = engine.renderSVG(pet.id, action.id, frame, { shadow: false });
        assert.ok(svg.includes('<path '), `${pet.id}/${action.id}/${frame}: empty sprite`);
        assert.doesNotMatch(svg, /NaN|undefined|null/, `${pet.id}/${action.id}/${frame}`);
        rendered++;
      }
    }
  }
  assert.ok(rendered > 50000);
});

test('UMD and ESM expose the same auto-loaded catalog', () => {
  const sandbox = vm.createContext({ structuredClone });
  vm.runInContext(readFileSync(new URL('../lib/pixel-pet.umd.js', import.meta.url), 'utf8'), sandbox);
  assert.equal(sandbox.PixelPet.listPets().length, pets.length);
  assert.equal(sandbox.PixelPet.listActions().length, actions.length);
  assert.equal(sandbox.PixelPet.getCustomSpecies().length, species.length);
  assert.ok(sandbox.PixelPet.renderSVG('boba-lulu', 'boing').includes('<path '));
});

test('the English pack remains independently importable and repeat loads do not duplicate IDs', () => {
  const availableSpecies = new Set([...engine.BUILTIN_SPECIES, ...incoming.species.map((item) => item.id)]);
  for (const pet of incoming.pets)
    assert.ok(availableSpecies.has(pet.species), `${pet.id}: pack depends on external species`);
  for (const item of incoming.species) engine.removeSpecies(item.id);
  const first = engine.loadPack(incoming);
  assert.deepEqual(first, { species: 41, pets: 105, actions: 18, errors: [] });
  assert.deepEqual(engine.loadPack(incoming), first);
  assert.equal(engine.listPets().length, pets.length);
  assert.equal(engine.listActions().length, actions.length);
  const original = engine.getPet('boba-lulu');
  engine.definePet({ ...original, name: 'Custom Lulu' });
  assert.equal(engine.getPet('boba-lulu').name, 'Custom Lulu');
  assert.equal(engine.listPets().filter((pet) => pet.id === 'boba-lulu').length, 1);
  engine.definePet(original);
});


test('50 animated bodies preserve original keyframes, palettes and profiles, with six new secondary-motion frames', () => {
  assert.equal(critters.app, 'bitbuddy');
  assert.equal(critters.pets.length, 50);
  assert.equal(critters.species.length, 50);
  assert.equal(critters.customActions.length, 1);
  let frames = 0;
  const layouts = {};
  for (const definition of critters.species) {
    assert.match(definition.id, /^critter-/);
    const { palette, animations } = definition.pixelArt;
    const originalAnimations = structuredClone(animations);
    for (const [id, legacy] of Object.entries(legacyAnimations[definition.id] ?? {})) {
      assert.deepEqual(animations[id].frames[0], legacy.frames[0]);
      assert.deepEqual(animations[id].frames[2], legacy.frames[1]);
      originalAnimations[id].frames = [animations[id].frames[0], animations[id].frames[2]];
    }
    const digest = createHash('sha256').update(JSON.stringify({ palette, animations: originalAnimations })).digest('hex');
    assert.equal(digest, artFixture.art[definition.id], definition.id);
    layouts[Object.keys(animations).length] = (layouts[Object.keys(animations).length] ?? 0) + 1;
    const pet = engine.getPet(critters.pets.find((pet) => pet.species === definition.id).id);
    const map = engine.buildTokenMap(pet.palette);
    for (const [id, animation] of Object.entries(animations)) {
      assert.ok(engine.getAction(id), `${definition.id}/${id}: animation is not selectable`);
      const action = engine.resolveSpeciesAction(definition.id, engine.getAction(id));
      assert.equal(action.fps, animation.fps);
      assert.equal(action.loop, animation.loop);
      assert.equal(action.frames.length, animation.frames.length);
      for (const [index, frame] of action.frames.entries()) {
        assert.deepEqual(frame.sprite.rows, animation.frames[index]);
        const matrix = engine.renderPetMatrix(pet.species, 'none', undefined, frame, index, index);
        for (let y = -4; y <= 22; y++) for (let x = 0; x < 24; x++) {
          const token = animation.frames[index][y]?.[x];
          const expected = !token || token === '.' ? null : palette[token].toUpperCase();
          assert.equal(engine.resolveColor(matrix[y + 4][x], map)?.toUpperCase() ?? null, expected,
            `${definition.id}/${id}/${index} at ${x},${y}`);
        }
        assert.ok(engine.renderSVG(pet, id, index, { shadow: false }).includes('<path '));
        frames++;
      }
    }
  }
  assert.equal(frames, 806);
  assert.deepEqual(layouts, { 4: 30, 7: 20 });
  for (const [id, expected] of Object.entries(artFixture.profiles)) {
    const pet = engine.getPet(id);
    assert.equal(pet.name, expected.name);
    assert.ok(pet.bio.startsWith(expected.personality), id);
    assert.ok(pet.bio.includes(`Favorite food: ${expected.favoriteFood}.`), id);
    assert.ok(pet.bio.includes(`Favorite toy: ${expected.favoriteToy}.`), id);
  }
});

test('authored bodies still support palette changes, paint, accessories and remixed frames', () => {
  const pet = engine.getPet('char_bubbles');
  const base = engine.getAction('idle');
  const resolved = engine.resolveSpeciesAction(pet.species, base);
  assert.equal(engine.resolveSpeciesAction(pet.species, resolved), resolved);
  assert.equal(engine.resolveSpeciesAction('mochi', base), base);
  const recolored = { ...pet, palette: { ...pet.palette, body: '#123456' } };
  assert.ok(engine.renderSVG(recolored, 'idle').includes('#123456'));
  const painted = { ...recolored, pixelEdits: { '0,0': '#abcdef' } };
  assert.ok(engine.renderSVG(painted, 'idle').includes('#ABCDEF'));
  assert.notEqual(engine.renderSVG(pet, 'idle'), engine.renderSVG({ ...pet, accessory: 'flower' }, 'idle'));
  const remix = engine.createAction({ ...resolved, id: 'authored-remix' });
  assert.deepEqual(remix.frames.map((f) => f.sprite), resolved.frames.map((f) => f.sprite));
  assert.notEqual(remix.frames[0].sprite, resolved.frames[0].sprite, 'editing a remix cannot mutate factory artwork');
  assert.equal(engine.renderSVG(pet, remix, 1), engine.renderSVG(pet, resolved, 1));
  const once = { ...resolved, loop: false };
  assert.equal(engine.renderSVG(pet, once, 99, { shadow: false }),
    engine.renderSVG(pet, once, once.frames.length - 1, { shadow: false }));
});

test('animated-body validation rejects malformed palettes, rows, frames and timings without throwing', () => {
  const original = critters.species[0];
  for (const mutate of [
    (s) => { s.pixelArt = null; },
    (s) => { s.pixelArt.palette.B = 'not-a-color'; },
    (s) => { s.pixelArt.paletteSlots.B = 'unknown'; },
    (s) => { s.pixelArt.animations = []; },
    (s) => { delete s.pixelArt.animations.idle; },
    (s) => { s.pixelArt.animations.idle = null; },
    (s) => { s.pixelArt.animations.idle.fps = 0; },
    (s) => { s.pixelArt.animations.idle.loop = 'yes'; },
    (s) => { s.pixelArt.animations.idle.frames = []; },
    (s) => { s.pixelArt.animations.idle.frames[0] = null; },
    (s) => { s.pixelArt.animations.idle.frames[0][0] = '?'; },
    (s) => { s.pixelArt.animations.idle.frames[0][0] = 'B'.repeat(25); },
  ]) {
    const broken = structuredClone(original);
    mutate(broken);
    assert.ok(engine.validateSpecies(broken).length);
    assert.throws(() => engine.defineSpecies(broken), /Invalid species/);
  }
});

test('the corrected animated catalog is portable and repeat imports do not duplicate characters', () => {
  for (const item of critters.species) engine.removeSpecies(item.id);
  const expected = { species: 50, pets: 50, actions: 1, errors: [] };
  assert.deepEqual(engine.loadPack(critters), expected);
  assert.deepEqual(engine.loadPack(JSON.parse(JSON.stringify(critters))), expected);
  assert.equal(engine.listPets().length, pets.length);
  assert.equal(engine.listActions().length, actions.length);
  assert.equal(engine.getCustomSpecies().length, species.length);
  assert.ok(engine.renderSVG('char_hazel', 'jump', 3).includes('<path '));
});

test('every authored body has real motion and native personality previews', () => {
  const personalities = new Set();
  const statSets = new Set();
  for (const pet of critters.pets) {
    personalities.add(pet.personalityId);
    statSets.add(JSON.stringify(pet.stats));
    const preview = engine.getRosterIdleAction(pet);
    assert.ok(engine.getSpeciesAnimationIds(pet.species).includes(preview), `${pet.id}/${preview}`);
    assert.equal(engine.getSpeciesActionInfo(pet.species, engine.getAction(preview)).kind, 'authored');
    const spec = critters.species.find((s) => s.id === pet.species);
    for (const [id, animation] of Object.entries(spec.pixelArt.animations)) {
      assert.ok(new Set(animation.frames.map((rows) => rows.join('\n'))).size > 1,
        `${pet.name}/${id} is a still image`);
    }
  }
  assert.equal(personalities.size, 6);
  assert.ok(statSets.size > 40);
  assert.equal(engine.getRosterIdleAction(engine.getPet('mochi')), 'love', 'classic defaults stay unchanged');
});

test('adapted moves retain semantic animated bodies, effects, props, speed and action identity', () => {
  const species = 'critter-axolotl';
  for (const [id, source] of Object.entries({ run: 'walk', love: 'happy', wave: 'happy', dance: 'happy',
    sad: 'sleep', typing: 'idle', working: 'idle', eat: 'idle', play: 'happy' })) {
    const original = engine.getAction(id);
    const before = structuredClone(original);
    const resolved = engine.resolveSpeciesAction(species, original);
    const animation = critters.species.find((s) => s.id === species).pixelArt.animations[source];
    assert.equal(resolved.id, id);
    assert.equal(resolved.name, original.name);
    assert.equal(resolved.moveSpeed, original.moveSpeed);
    assert.equal(resolved.loop, original.loop);
    assert.deepEqual(resolved.animationSource, { kind: 'adapted', actionId: source });
    for (const [i, frame] of resolved.frames.entries()) {
      assert.deepEqual(frame.sprite.rows, animation.frames[i % animation.frames.length]);
      for (const key of ['prop', 'emote', 'overrides', 'dx', 'dy'])
        assert.deepEqual(frame[key], original.frames[i % original.frames.length][key]);
    }
    assert.deepEqual(original, before);
    assert.equal(engine.resolveSpeciesAction(species, resolved), resolved, 'resolution is idempotent');
  }
  assert.equal(engine.resolveSpeciesAction(species, engine.getAction('run')).fps,
    engine.resolveSpeciesAction(species, engine.getAction('walk')).fps * 1.5);
  assert.notEqual(engine.renderSVG('char_bubbles', 'love', 0), engine.renderSVG('char_bubbles', 'love', 1));
  assert.equal(engine.getSpeciesActionInfo('mochi', engine.getAction('love')).kind, 'procedural');
});

test('adapting custom moves keeps every body/effect phase and explicit frame-art remixes win', () => {
  const custom = engine.createAction({ id: 'three-phases', fps: 5, loop: false,
    frames: [
      { id: 'a', prop: 'ball', overrides: { '0,0': '#123456' } },
      { id: 'b', prop: 'flower' }, { id: 'c', emote: 'hearts' },
    ] });
  const resolved = engine.resolveSpeciesAction('critter-otter', custom);
  assert.equal(resolved.frames.length, 12, 'four body frames and three effect frames need a 12-frame cycle');
  assert.equal(resolved.loop, false);
  for (let i = 0; i < 12; i++) {
    assert.equal(resolved.frames[i].prop, custom.frames[i % 3].prop);
    assert.deepEqual(resolved.frames[i].overrides, custom.frames[i % 3].overrides);
  }
  const remix = engine.createAction({ ...resolved, id: 'remix' });
  assert.equal(engine.resolveSpeciesAction('critter-cactus', remix), remix);
  assert.equal(engine.getSpeciesActionInfo('critter-cactus', remix).kind, 'custom');
  assert.ok(engine.renderSVG('char_skipper', resolved, 0).includes('#123456'));
});

test('repaired cycles change local body parts, never replacing motion with a whole-sprite translation', () => {
  const shape = (rows) => rows.flatMap((row, y) => [...row].flatMap((c, x) => c === '.' ? [] : [`${x},${y}:${c}`])).sort();
  const shifted = (rows, dx, dy) => rows.flatMap((row, y) => [...row].flatMap((c, x) => c === '.' ? [] : [`${x + dx},${y + dy}:${c}`])).sort();
  for (const [id, names] of [['critter-cactus', ['idle', 'walk']], ['critter-pufferfish', ['walk']]]) {
    const s = critters.species.find((s) => s.id === id);
    for (const name of names) {
      const frames = s.pixelArt.animations[name].frames;
      assert.equal(frames.length, 4);
      assert.equal(new Set(frames.map((rows) => rows.join('\n'))).size, 3);
      for (const next of [frames[1], frames[3]]) {
        for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++)
          assert.notDeepEqual(shape(next), shifted(frames[0], dx, dy), `${id}/${name} is only translating`);
        assert.ok(next.slice(0, 5).every((row, y) => row === frames[0][y]), 'canvas padding stays intact');
      }
    }
  }
});
