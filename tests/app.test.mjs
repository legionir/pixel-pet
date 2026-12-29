import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { act } from 'react';

const STORAGE_KEY = 'bitbuddy-pet-lab-v1';
const nonEnglishScript = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/u;

test('new pets work in the web component without a manual pack import', () => {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only' });
  try {
    dom.window.structuredClone = structuredClone;
    dom.window.eval(readFileSync(new URL('../lib/pixel-pet.umd.js', import.meta.url), 'utf8'));
    const element = dom.window.document.createElement('pixel-pet');
    element.setAttribute('static', '');
    element.setAttribute('pet', 'boba-lulu');
    element.setAttribute('action', 'boing');
    dom.window.document.body.appendChild(element);
    assert.ok(element.shadowRoot.querySelector('svg path'));
    assert.doesNotMatch(element.shadowRoot.textContent, /Unknown pet/);
    element.setAttribute('pet', 'mimi-moss');
    element.setAttribute('action', 'mushroom-waltz');
    assert.ok(element.shadowRoot.querySelector('svg path'));
  } finally {
    dom.window.close();
  }
});

test('Pixel Meadow preserves the complete pet lab and saved data', async (t) => {
  const dom = new JSDOM('<!doctype html><body><div id="root"></div></body>', {
    url: 'https://pixel-pet.example/',
    pretendToBeVisual: true,
  });
  const globals = [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'SVGElement',
    'localStorage',
    'ResizeObserver',
    'IS_REACT_ACT_ENVIRONMENT',
  ];
  const previous = new Map(globals.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const key of globals.slice(0, 6)) {
    Object.defineProperty(globalThis, key, { configurable: true, value: dom.window[key] });
  }
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  dom.window.scrollTo = () => {};
  dom.window.HTMLElement.prototype.scrollTo = () => {};
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
  // The simulation is not under test; keep animation timers from scheduling outside act().
  dom.window.setInterval = () => 1;
  dom.window.clearInterval = () => {};

  let prefersReducedMotion = false;
  const mediaListeners = new Set();
  dom.window.matchMedia = () => ({
    matches: prefersReducedMotion,
    addEventListener: (_name, callback) => mediaListeners.add(callback),
    removeEventListener: (_name, callback) => mediaListeners.delete(callback),
  });
  const { createRoot } = await import('react-dom/client');
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  const container = dom.window.document.getElementById('root');
  let root;
  const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY));
  const button = (label) => {
    const found = [...container.querySelectorAll('button')].find(
      (item) => item.getAttribute('aria-label') === label || item.textContent.trim() === label,
    );
    assert.ok(found, `Missing button: ${label}`);
    return found;
  };
  const click = async (element) => {
    await act(async () => element.click());
  };
  const setSearch = async (value) => {
    const input = container.querySelector('input[type="search"]');
    await act(async () => {
      Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set.call(input, value);
      input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
  };
  const mount = async (App) => {
    root = createRoot(container);
    await act(async () => root.render(App()));
  };
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.tsx');
    const { createElement } = await import('react');
    const renderApp = () => createElement(App);
    await mount(renderApp);
    assert.equal(saved().pets.length, 237);
    assert.equal(saved().customActions.length, 78);
    assert.equal(saved().species.length, 162);
    assert.deepEqual(JSON.parse(localStorage.getItem('bitbuddy-habitat-ids-v1')), []);
    await t.test(
      'English meadow is the home page, with search, filters and progressive browsing',
      async () => {
        assert.match(container.querySelector('h1').textContent, /Pixel Meadow/);
        assert.equal(button('Pets').getAttribute('aria-current'), 'page');
        assert.equal(container.querySelectorAll('.meadow-pet-card').length, 30);
        await click(button('Show everyone'));
        assert.equal(container.querySelectorAll('.meadow-pet-card').length, 237);
        await click(button('Classic species'));
        const { BUILTIN_SPECIES } = await server.ssrLoadModule('/src/pets/sprites.ts');
        const visible = () =>
          [...container.querySelectorAll('.meadow-pet-card')].map((card) =>
            saved().pets.find((pet) => pet.id === card.dataset.petId),
          );
        assert.ok(visible().every((pet) => BUILTIN_SPECIES.includes(pet.species)));
        await click(button('Custom species'));
        assert.ok(visible().every((pet) => !BUILTIN_SPECIES.includes(pet.species)));
        await click(button('All pets'));
        await setSearch('boba-lulu');
        assert.equal(container.querySelectorAll('.meadow-pet-card').length, 1);
        assert.ok(container.querySelector('[aria-label="View Lulu details"]'));
        await setSearch('definitely-no-pet-here');
        assert.equal(container.querySelectorAll('.meadow-pet-card').length, 0);
        assert.match(container.textContent, /No little friends found here/);
        await click(button('Show all pets'));
        assert.equal(container.querySelectorAll('.meadow-pet-card').length, 30);
        const select = container.querySelector('[aria-label="Action for all pets"]');
        await act(async () => {
          select.value = 'boing';
          select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
        });
        assert.equal(select.value, 'boing');
        await click(button('Pause pet animations'));
        assert.equal(button('Play pet animations').getAttribute('aria-pressed'), 'true');
      },
    );

    await t.test('per-pet actions, stats and personality reset remain available on gallery cards', async () => {
      const lulu = container.querySelector('[aria-label="Action for Lulu"]');
      const other = container.querySelector('[aria-label="Action for Thistle"]') ??
        [...container.querySelectorAll('.tile-action-picker select')].find((select) => select !== lulu);
      assert.ok(lulu && other);
      assert.equal(lulu.value, 'boing');
      assert.equal(other.value, 'boing');
      await act(async () => {
        lulu.value = 'sleep';
        lulu.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      });
      assert.equal(lulu.value, 'sleep');
      assert.equal(other.value, 'boing', 'per-pet override must not affect everyone');
      assert.match(lulu.closest('details').textContent, /Energy.*Focus.*Chaos.*Charm/);
      await click(button('Personality default'));
      assert.equal(container.querySelector('[aria-label="Action for all pets"]').value, 'personality');
      assert.notEqual(lulu.value, 'sleep', 'reset clears individual action overrides too');
      assert.ok(container.querySelector('.gallery-code-guide').textContent.includes('Make it yours'));
      assert.ok(container.querySelector('.gallery-code-guide').textContent.includes('Tune the needs'));
    });

    await t.test('PNG and Codex exports preserve the shared visible baseline and world-facing directions', async () => {
      const { buildCodexAtlas } = await server.ssrLoadModule('/src/utils/codexExport.ts');
      const { exportSpriteSheetPNG } = await server.ssrLoadModule('/src/utils/export.ts');
      const sprites = await server.ssrLoadModule('/src/pets/sprites.ts');
      const { buildTokenMap, resolveColor } = await server.ssrLoadModule('/src/pets/color.ts');
      const { BUILTIN_ACTIONS } = await server.ssrLoadModule('/src/pets/actions.ts');
      const prototype = dom.window.HTMLCanvasElement.prototype;
      const oldContext = prototype.getContext, oldBlob = prototype.toBlob;
      let drawn = [];
      const context = { fillStyle: '', fillRect(x,y,w,h) { drawn.push([x,y,w,h,this.fillStyle]); } };
      prototype.getContext = () => context;
      prototype.toBlob = (callback, type) => callback(new Blob(['image'], { type }));
      const normalize = (pixels) => pixels.map((p) => JSON.stringify(p)).sort();
      const expected = (pet, actionId, facing, scale, ox, oy) => {
        const selectedId = actionId === 'run' ? ['run','walk'].find((id) => sprites.getSpeciesActionInfo(pet.species, BUILTIN_ACTIONS.find((a) => a.id === id)).kind === 'authored') ?? 'run' : actionId;
        const action = sprites.resolveSpeciesAction(pet.species, BUILTIN_ACTIONS.find((a) => a.id === selectedId));
        const matrix = sprites.renderPetMatrix(pet.species, pet.accessory, pet.pixelEdits, action.frames[0], 0, 0, {blink:false});
        const presentation = sprites.spritePresentation(pet.species, facing), colors = buildTokenMap(pet.palette);
        return matrix.flatMap((row,y) => row.flatMap((token,x) => {
          const color = resolveColor(token,colors), ty=y+presentation.groundOffsetY;
          return color && ty>=0 && ty<27 ? [[ox+(presentation.flip?23-x:x)*scale,oy+ty*scale,scale,scale,color]] : [];
        }));
      };
      try {
        for (const id of ['byte','pip','char_skipper']) {
          const pet = saved().pets.find((p) => p.id === id);
          drawn=[]; await buildCodexAtlas(pet, BUILTIN_ACTIONS);
          for (const [row,action,facing] of [[0,'idle',1],[1,'run',1],[2,'run',-1]]) {
            const cell = drawn.filter(([x,y])=>x<192 && y>=row*208 && y<(row+1)*208);
            assert.deepEqual(normalize(cell),normalize(expected(pet,action,facing,7,12,row*208+19)),`${id} atlas row ${row}`);
          }
          drawn=[]; prototype.toBlob=()=>{};
          exportSpriteSheetPNG(pet,BUILTIN_ACTIONS.find((a)=>a.id==='idle'),1);
          assert.deepEqual(normalize(drawn.filter(([x,y])=>x<24 && y>=0 && y<27)),normalize(expected(pet,'idle',1,1,0,0)));
          prototype.toBlob=(callback,type)=>callback(new Blob(['image'],{type}));
        }
      } finally { prototype.getContext=oldContext; prototype.toBlob=oldBlob; }
    });

    await t.test('favorites are local, filterable, and safe to remove from an open profile', async () => {
      await click(button('Add Lulu to favorites'));
      assert.deepEqual(JSON.parse(localStorage.getItem('bitbuddy-favorite-ids-v1')), ['boba-lulu']);
      await click(button('Favorites'));
      assert.equal(container.querySelectorAll('.meadow-pet-card').length, 1);
      await click(button('View Lulu details'));
      assert.ok(container.querySelector('[role="dialog"]'));
      await click(button('Favorited'));
      assert.equal(container.querySelector('[role="dialog"]'), null);
      assert.match(container.textContent, /A little room for your favorites/);
      await click(button('All pets'));
      assert.equal(
        container.querySelector('[role="dialog"]'),
        null,
        'changing filters must not reopen a removed favorite',
      );
      await click(button('Add Lulu to favorites'));
    });

    await t.test(
      'full-pack and single-pet JSON are self-contained and clipboard errors are visible',
      async () => {
        let clipboard = '';
        Object.defineProperty(dom.window.navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText: async (text) => {
              clipboard = text;
            },
          },
        });
        await click(button('Copy full pack'));
        const pack = JSON.parse(clipboard);
        assert.equal(pack.pets.length, 237);
        assert.equal(pack.species.length, 162);
        assert.equal(pack.customActions.length, 78);
        assert.doesNotMatch(clipboard, nonEnglishScript);
        const { petPackFor } = await server.ssrLoadModule('/src/utils/export.ts');
        const { CATALOG_PETS, CATALOG_ACTIONS } = await server.ssrLoadModule('/src/pets/catalog.ts');
        const { BUILTIN_ACTIONS } = await server.ssrLoadModule('/src/pets/actions.ts');
        const cactus = CATALOG_PETS.find((pet) => pet.id === 'cacto-tighi');
        const single = petPackFor(cactus, [...BUILTIN_ACTIONS, ...CATALOG_ACTIONS]);
        assert.deepEqual(
          single.pets.map((pet) => pet.id),
          ['cacto-tighi'],
        );
        assert.deepEqual(
          single.species.map((species) => species.id),
          ['cactling'],
        );
        assert.ok(single.customActions.some((action) => action.id === 'bouquet'));
        const used = new Set([cactus.onPetAction, cactus.onFeedAction, ...Object.keys(cactus.actionQuotes)]);
        assert.ok(single.customActions.every((action) => used.has(action.id)));
        dom.window.navigator.clipboard.writeText = async () => {
          throw new Error('Clipboard blocked');
        };
        await click(button('Copy full pack'));
        assert.match(container.textContent, /Clipboard unavailable/);
        dom.window.navigator.clipboard.writeText = async (text) => {
          clipboard = text;
        };
      },
    );

    await t.test('parade can pause and reduced-motion preferences are respected', async () => {
      await click(button('Pause parade'));
      assert.ok(container.querySelector('.meadow-parade.is-paused'));
      await click(button('Play parade'));
      await act(async () => {
        prefersReducedMotion = true;
        for (const notify of mediaListeners) notify();
      });
      assert.equal(button('Reduced motion').disabled, true);
      await act(async () => {
        prefersReducedMotion = false;
        for (const notify of mediaListeners) notify();
      });
      assert.equal(button('Pause parade').disabled, false);
    });
    await t.test('all body types show a 24×24 art grid and honest animation groups', async () => {
      for (const [id, search, nativeCount] of [['mochi', 'mochi', 0], ['boba-lulu', 'boba-lulu', 0],
        ['char_bubbles', 'char_bubbles', 4], ['char_skipper', 'char_skipper', 7]]) {
        await setSearch(search);
        const card = container.querySelector(`[data-pet-id="${id}"] .meadow-tile`);
        assert.ok(card);
        await click(card);
        const dialog = container.querySelector('[role="dialog"]');
        const cells = [...dialog.querySelectorAll('[aria-label="Character art"] .aspect-square')];
        assert.equal(cells.length, 576, `${id}: incomplete art grid`);
        assert.ok(cells.some((cell) => cell.style.backgroundColor !== 'transparent'));
        assert.doesNotMatch(dialog.textContent, /Species art — the raw|Custom actions — this pet/);
        const native = dialog.querySelector('[aria-label="Character animations"]');
        assert.equal(native?.querySelectorAll('button').length ?? 0, nativeCount);
        assert.ok(dialog.querySelector('[aria-label="Extra moves"]'));
        if (nativeCount) {
          assert.equal(dialog.querySelector('div[data-animation-kind]').dataset.animationKind, 'authored');
          assert.ok(dialog.querySelector('[aria-label="Adapted actions"]'));
          assert.ok([...native.querySelectorAll('button')].every((button) => button.dataset.animationKind === 'authored'));
        } else assert.ok(dialog.querySelector('[aria-label="Standard actions"]'));
        if (id === 'char_bubbles') {
          const love = [...dialog.querySelectorAll('[aria-label="Adapted actions"] button')].find((item) => item.textContent.trim() === 'Love');
          await click(love);
          assert.equal(dialog.querySelector('div[data-animation-kind]').dataset.animationKind, 'adapted');
          assert.match(dialog.textContent, /Adapted from Happy/);
        }
        if (id === 'char_skipper') {
          assert.equal([...dialog.querySelectorAll('button')].filter((item) => item.textContent.trim() === 'Jump').length, 1);
          assert.ok([...native.querySelectorAll('button')].some((item) => item.textContent.trim() === 'Jump'));
        }
        await click(button('Close'));
      }
    });
    await t.test('animated profiles expose every frame, and the repaired JSON imports without duplication', async () => {
      await setSearch('char_skipper');
      await click(button('View Skipper details'));
      const dialog = () => container.querySelector('[role="dialog"]');
      const idle = [...dialog().querySelectorAll('button')].find((item) => item.textContent.trim() === 'Idle');
      await click(idle);
      assert.match(dialog().textContent, /3fps · 4f/);
      assert.equal(dialog().querySelectorAll('[title^="idle-"]').length, 4);
      await click(button('Close'));
      await click(button('Code / Export'));
      const source = readFileSync(new URL('../src/pets/critterPack.json', import.meta.url), 'utf8');
      for (let index = 0; index < 2; index++) {
        const textarea = container.querySelector('textarea');
        await act(async () => {
          Object.getOwnPropertyDescriptor(dom.window.HTMLTextAreaElement.prototype, 'value').set.call(textarea, source);
          textarea.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
        });
        await click(button('Import pasted JSON'));
        assert.match(container.textContent, /Imported 50 species, 50 pet\(s\) and 1 custom action\(s\)!/);
        assert.equal(saved().pets.length, 237);
        assert.equal(saved().species.length, 162);
        assert.equal(saved().customActions.length, 78);
      }
      await click(button('Close modal'));
    });

    await t.test('Guide and room picker contain no source-archive links or badges', async () => {
      await click(button('Guide'));
      assert.doesNotMatch(container.textContent, /Ten new pets pack|New pets pack \(|From-zips|uploaded zip|zip-pack|ZIP [1-6]/i);
      for (const anchor of container.querySelectorAll('a'))
        assert.doesNotMatch(anchor.href, /(?:ten-new-pets|new-pets|from-zips)-pack/);
      assert.match(container.textContent, /Make it yours/);
      assert.match(container.textContent, /Tune the needs/);
      const builtins = [...container.querySelectorAll('section')].find((section) => section.querySelector('h3')?.textContent.includes('Built-in species'));
      assert.equal(builtins.querySelectorAll('span[title]').length, 10);
      await click(button('Habitat'));
      assert.doesNotMatch(container.textContent, /ZIP [1-6]|uploaded zip/i);
      assert.ok(container.textContent.includes('All characters'));
      assert.equal(container.querySelector('#pet-playground'), null, 'physics demo has its own page');
      await click(button('Playground'));
      assert.equal(dom.window.location.hash, '#/playground');
      const playground = container.querySelector('#pet-playground');
      assert.ok(playground, 'playground works without room members');
      assert.equal(playground.querySelectorAll('[data-pet-zone]').length, 5);
      assert.ok(playground.querySelector('[data-pet-drag][tabindex="0"]'));
      assert.match(playground.textContent, /Physics settings/);
      assert.equal(playground.querySelectorAll('#drag-demo-pet option').length, 237);
      await click(button('API'));
      assert.equal(dom.window.location.hash, '#/api');
      assert.ok(container.querySelector('[aria-label="Complete API reference"]'));
      for (const text of ['estimateReleaseVelocity', 'setThrowing', 'wallRestitution', 'getSpriteGeometry', 'loadPack', 'destroy()', 'renderToCanvas']) assert.ok(container.textContent.includes(text));
      assert.ok(container.querySelectorAll('pre code').length > 20, 'API examples are readable code blocks');
      await click(button('Pets'));
    });
    await act(async () => root.unmount());

    // An old save contains a customized original pet and a user-created pet/action/body.
    const original = saved().pets.find((pet) => pet.id === 'mochi');
    const factoryLulu = saved().pets.find((pet) => pet.id === 'boba-lulu');
    const factoryBubbles = saved().pets.find((pet) => pet.id === 'char_bubbles');
    const factoryCactus = saved().species.find((sp) => sp.id === 'critter-cactus');
    const legacy = JSON.parse(readFileSync(new URL('../src/pets/legacyCritterAnimations.json', import.meta.url), 'utf8'));
    const oldCactus = structuredClone(factoryCactus);
    oldCactus.pixelArt.animations.idle = legacy['critter-cactus'].idle;
    oldCactus.pixelArt.animations.walk = legacy['critter-cactus'].walk;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        pets: [
          { ...original, name: 'My Mochi', palette: { ...original.palette, body: '#123456' } },
          {
            ...factoryLulu,
            bio: 'My custom biography.',
            palette: { ...factoryLulu.palette, body: '#654321' },
          },
          { ...original, id: 'my-friend', name: 'My Friend', species: 'my-species' },
          { ...factoryBubbles, personalityId: 'sweetheart', stats: { energy: 65, focus: 55, chaos: 45, charm: 85 } },
        ],
        species: [{ id: 'my-species', label: 'My Species', art: ['..........BBBB..........'] }, oldCactus],
        customActions: [
          { id: 'my-move', name: 'My Move', fps: 5, frames: Array.from({ length: 16 }, (_, i) => ({ id: `my-frame-${i}`, eye: 'happy' })) },
        ],
        scene: 'meadow',
        bond: { mochi: 42 },
      }),
    );
    localStorage.setItem('bitbuddy-habitat-ids-v1', JSON.stringify(['mochi', 'my-friend']));
    await mount(renderApp);
    assert.deepEqual(JSON.parse(localStorage.getItem('bitbuddy-favorite-ids-v1')), ['boba-lulu']);
    assert.equal(saved().pets.length, 238);
    assert.equal(saved().catalogRevision, 1);
    assert.deepEqual(saved().pets.find((pet) => pet.id === 'char_bubbles'), factoryBubbles);
    assert.deepEqual(saved().species.find((sp) => sp.id === 'critter-cactus'), factoryCactus);
    assert.equal(saved().customActions.length, 79);
    assert.equal(saved().customActions.find((a) => a.id === 'my-move').frames.length, 16);
    assert.equal(saved().pets.find((pet) => pet.id === 'mochi').name, 'My Mochi');
    assert.equal(saved().pets.find((pet) => pet.id === 'mochi').palette.body, '#123456');
    assert.equal(saved().scene, 'meadow');
    assert.equal(saved().bond.mochi, 42);
    assert.deepEqual(JSON.parse(localStorage.getItem('bitbuddy-habitat-ids-v1')), ['mochi', 'my-friend']);

    await t.test('Habitat speech and pet share one motion anchor, independent of pop animation', async () => {
      await click(button('Habitat'));
      const speech = container.querySelector('[data-pet-speech="mochi"]');
      assert.ok(speech, 'first pet speaks on room entry');
      const anchor = speech.closest('[data-habitat-pet]');
      assert.equal(anchor.dataset.habitatPet, 'mochi');
      assert.ok(anchor.querySelector('svg[aria-label="My Mochi"]'));
      const floors = [...container.querySelectorAll('[data-habitat-pet]')].map((el) => el.style.bottom);
      assert.equal(new Set(floors).size, 1, 'depth lanes do not make standing pets float at different heights');
      assert.match(anchor.style.transition, /left 120ms linear/);
      assert.equal(speech.classList.contains('animate-pop'), false, 'pop cannot override the positioning transform');
      assert.ok(speech.querySelector('.animate-pop'));
      assert.ok(speech.querySelector('[data-speech-tail]'));
      const keyErrors = [];
      const onError = (event) => keyErrors.push(event.message);
      dom.window.addEventListener('error', onError);
      await act(async () => dom.window.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowRight' })));
      dom.window.removeEventListener('error', onError);
      assert.deepEqual(keyErrors, [], 'keyboard shortcuts tolerate non-element event targets');
    });

    await click(button('Pets'));
    assert.match(container.textContent, /238 pets/);
    const card = [...container.querySelectorAll('[title]')].find(
      (item) => item.title === 'View Lulu — spotlight, actions & frames',
    );
    assert.ok(card, 'localized pet is in the gallery');
    await click(card);
    assert.match(container.textContent, /The Tea Pearl Lady/);
    assert.doesNotMatch(container.textContent, nonEnglishScript);
    const invite = container.querySelector('[title="Invite Lulu into the room"]');
    assert.ok(invite);
    await click(invite);
    assert.ok(JSON.parse(localStorage.getItem('bitbuddy-habitat-ids-v1')).includes('boba-lulu'));
    await act(async () =>
      dom.window.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape' })),
    );

    const customize = [...card.parentElement.querySelectorAll('button')].find(
      (item) => item.textContent.trim() === 'Customize',
    );
    await click(customize);
    const resetLulu = button('Reset Lulu to Default');
    assert.equal(resetLulu.disabled, false, 'pack pets can be restored after editing');
    await click(resetLulu);
    assert.deepEqual(
      saved().pets.find((pet) => pet.id === 'boba-lulu'),
      factoryLulu,
    );

    await click(button('Code / Export'));
    await click(button('Reset Data'));
    await click(button('Yes, reset all'));
    assert.equal(saved().pets.length, 237);
    assert.equal(saved().customActions.length, 78);
    assert.equal(saved().species.length, 162);
    assert.equal(saved().pets.find((pet) => pet.id === 'mochi').name, 'Mochi');
    assert.deepEqual(JSON.parse(localStorage.getItem('bitbuddy-favorite-ids-v1')), []);
    assert.equal(
      saved().pets.some((pet) => pet.id === 'my-friend'),
      false,
    );
    assert.equal(
      saved().species.some((species) => species.id === 'my-species'),
      false,
    );
    assert.deepEqual(JSON.parse(localStorage.getItem('bitbuddy-habitat-ids-v1')), []);
    assert.doesNotMatch(JSON.stringify(saved()), nonEnglishScript);

    await act(async () => root.unmount());
    root = null;
    await mount(renderApp);
    assert.equal(saved().pets.length, 237, 'catalog remains complete after reset and reload');
    assert.equal(saved().customActions.length, 78);
    assert.equal(saved().species.length, 162);
    await t.test(
      'Studio pets save into the full roster and appear before paginated factory pets',
      async () => {
        await click(button('Studio'));
        await click(button('Save pet to Gallery'));
        assert.equal(saved().pets.length, 238);
        const created = saved().pets.find((pet) => pet.id === 'buddy');
        assert.ok(created);
        assert.ok(saved().species.some((species) => species.id === created.species));
        assert.equal(container.querySelector('.meadow-pet-card').dataset.petId, 'buddy');
        await click(button('View Buddy details'));
        assert.ok(container.querySelector('[role="dialog"]'));
        await act(async () =>
          dom.window.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape' })),
        );
      },
    );
    await t.test('authored animation remixes retain every frame and timing after save/reload', async () => {
      await click(button('Action Lab'));
      const selector = container.querySelector('[aria-label="Preview model pet"]');
      await act(async () => {
        selector.value = 'char_skipper';
        selector.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      });
      const heading = [...container.querySelectorAll('h3')].find((item) => item.textContent === 'Idle');
      const remix = [...heading.parentElement.querySelectorAll('button')].find((item) => item.textContent.trim() === 'Remix');
      await click(remix);
      await click(button('Save & Add to Habitat'));
      const action = saved().customActions.find((item) => item.name === 'Idle Remix');
      assert.ok(action);
      assert.equal(action.fps, 3);
      assert.equal(action.frames.length, 4);
      assert.ok(action.frames.every((frame) => frame.sprite?.rows.length === 21));
      await act(async () => root.unmount());
      root = null;
      await mount(renderApp);
      const restored = saved().customActions.find((item) => item.id === action.id);
      assert.equal(restored.fps, 3);
      assert.deepEqual(restored.frames.map((frame) => frame.sprite), action.frames.map((frame) => frame.sprite));
    });
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close();
    dom.window.close();
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
