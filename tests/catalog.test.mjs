import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import * as engine from '../lib/pixel-pet.js';

const readJSON = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const incoming = readJSON('../examples/new-pets-pack.json');
const packs = ['from-zips-pack', 'frog-pack', 'ten-new-pets-pack', 'new-pets-pack'].map((name) =>
  readJSON(`../examples/${name}.json`),
);
const pets = engine.listPets();
const actions = engine.listActions();
const species = engine.getCustomSpecies();
const nonEnglishScript = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff\u200e\u200f]/u;

function uniqueIds(items, label) {
  assert.equal(new Set(items.map((item) => item.id)).size, items.length, `${label}: duplicate IDs`);
}

test('all source pets are included once, with both archived example packs', () => {
  assert.equal(pets.length, 187);
  assert.equal(actions.length, 92);
  assert.equal(species.length, 112);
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
  // Raw intake files are preserved, never loaded or distributed.
  for (const folder of ['src/', 'examples/', 'lib/', 'docs/']) scan(new URL(`../${folder}`, import.meta.url));
  for (const path of ['../README.md', '../index.html'])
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
      for (let frame = 0; frame < action.frames.length; frame++) {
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
