import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createServer } from 'vite';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const pack = read('../src/pets/critterPack.json');
const legacy = read('../src/pets/legacyCritterAnimations.json');
const oldStats = { energy: 65, focus: 55, chaos: 45, charm: 85 };

test('old saves gain improved factory motion and personalities without losing edits or custom bodies', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { migrateCatalogSave, CATALOG_REVISION } = await server.ssrLoadModule('/src/pets/catalogMigration.ts');
    const bubbles = structuredClone(pack.pets.find((p) => p.id === 'char_bubbles'));
    const cactus = structuredClone(pack.species.find((s) => s.id === 'critter-cactus'));
    const modifiedWalk = structuredClone(legacy['critter-cactus'].walk);
    modifiedWalk.frames[0][0] = 'B.......................';
    cactus.pixelArt.animations.idle = structuredClone(legacy['critter-cactus'].idle);
    cactus.pixelArt.animations.walk = modifiedWalk;
    cactus.pixelArt.palette.B = '#123456';
    const user = { id: 'my-pet', species: 'my-body', stats: oldStats, personalityId: 'sweetheart' };
    const customBody = { id: 'my-body', label: 'Mine', art: ['BB'] };
    const old = { pets: [
      { ...bubbles, personalityId: 'sweetheart', stats: oldStats },
      { ...pack.pets[1], personalityId: 'sassy', stats: { ...oldStats, energy: 13 },
        name: 'My Rusty', palette: { ...pack.pets[1].palette, body: '#654321' } }, user,
    ], species: [cactus, customBody] };
    const before = structuredClone(old);
    const updated = migrateCatalogSave(old, pack.pets, pack.species);
    assert.equal(updated.catalogRevision, CATALOG_REVISION);
    assert.equal(updated.pets[0].personalityId, bubbles.personalityId);
    assert.deepEqual(updated.pets[0].stats, bubbles.stats);
    assert.equal(updated.pets[1].stats.energy, 13);
    assert.equal(updated.pets[1].personalityId, 'sassy');
    assert.equal(updated.pets[1].name, 'My Rusty');
    assert.equal(updated.pets[1].palette.body, '#654321');
    assert.deepEqual(updated.pets[2], user);
    assert.equal(updated.species[0].pixelArt.palette.B, '#123456');
    assert.deepEqual(updated.species[0].pixelArt.animations.idle,
      pack.species.find((s) => s.id === 'critter-cactus').pixelArt.animations.idle);
    assert.deepEqual(updated.species[0].pixelArt.animations.walk, modifiedWalk, 'hand-painted animation must not be replaced');
    assert.deepEqual(updated.species[1], customBody);
    assert.deepEqual(old, before, 'migration cannot mutate the supplied save');
    assert.equal(migrateCatalogSave(updated, pack.pets, pack.species), updated);
    updated.pets[0].stats = oldStats;
    updated.pets[0].personalityId = 'sweetheart';
    assert.deepEqual(migrateCatalogSave(updated, pack.pets, pack.species).pets[0].stats, oldStats,
      'after migration, deliberate edits to the former default remain edits');
    assert.doesNotThrow(() => migrateCatalogSave({ pets: [null], species: [null] }, pack.pets, pack.species));
  } finally { await server.close(); }
});
