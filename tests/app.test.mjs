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
    assert.equal(saved().pets.length, 187);
    assert.equal(saved().customActions.length, 77);
    assert.equal(saved().species.length, 112);
    assert.deepEqual(JSON.parse(localStorage.getItem('bitbuddy-habitat-ids-v1')), []);
    await t.test(
      'English meadow is the home page, with search, filters and progressive browsing',
      async () => {
        assert.match(container.querySelector('h1').textContent, /Pixel Meadow/);
        assert.equal(button('Pets').getAttribute('aria-current'), 'page');
        assert.equal(container.querySelectorAll('.meadow-pet-card').length, 30);
        await click(button('Show everyone'));
        assert.equal(container.querySelectorAll('.meadow-pet-card').length, 187);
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
        assert.equal(pack.pets.length, 187);
        assert.equal(pack.species.length, 112);
        assert.equal(pack.customActions.length, 77);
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
    await act(async () => root.unmount());

    // An old save contains a customized original pet and a user-created pet/action/body.
    const original = saved().pets.find((pet) => pet.id === 'mochi');
    const factoryLulu = saved().pets.find((pet) => pet.id === 'boba-lulu');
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
        ],
        species: [{ id: 'my-species', label: 'My Species', art: ['..........BBBB..........'] }],
        customActions: [
          { id: 'my-move', name: 'My Move', fps: 5, frames: [{ id: 'my-frame', eye: 'happy' }] },
        ],
        scene: 'meadow',
        bond: { mochi: 42 },
      }),
    );
    localStorage.setItem('bitbuddy-habitat-ids-v1', JSON.stringify(['mochi', 'my-friend']));
    await mount(renderApp);
    assert.deepEqual(JSON.parse(localStorage.getItem('bitbuddy-favorite-ids-v1')), ['boba-lulu']);
    assert.equal(saved().pets.length, 188);
    assert.equal(saved().customActions.length, 78);
    assert.equal(saved().pets.find((pet) => pet.id === 'mochi').name, 'My Mochi');
    assert.equal(saved().pets.find((pet) => pet.id === 'mochi').palette.body, '#123456');
    assert.equal(saved().scene, 'meadow');
    assert.equal(saved().bond.mochi, 42);
    assert.deepEqual(JSON.parse(localStorage.getItem('bitbuddy-habitat-ids-v1')), ['mochi', 'my-friend']);

    await click(button('Pets'));
    assert.match(container.textContent, /188 pets/);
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
    assert.equal(saved().pets.length, 187);
    assert.equal(saved().customActions.length, 77);
    assert.equal(saved().species.length, 112);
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
    assert.equal(saved().pets.length, 187, 'catalog remains complete after reset and reload');
    assert.equal(saved().customActions.length, 77);
    assert.equal(saved().species.length, 112);
    await t.test(
      'Studio pets save into the full roster and appear before paginated factory pets',
      async () => {
        await click(button('Studio'));
        await click(button('Save pet to Gallery'));
        assert.equal(saved().pets.length, 188);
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
