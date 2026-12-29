# Pet environments

The complete, current reference now lives on one dedicated page:

- In the app: **API** tab (`#/api`).
- Source / offline reference: [Complete API reference](API.md).
- Interactive demo: **Playground** tab (`#/playground`), separate from Habitat.
- Framework-free example: [environment.html](../examples/environment.html), served over HTTP.

The reference covers ready-to-run HTML, JavaScript and React integrations;
all `createEnvironment`, pet-handle and `createPhysicsWorld` methods;
runtime physics settings, measured mouse/touch flick-to-throw, collision modes,
center support, ground alignment, source-facing metadata, lifecycle cleanup,
events, units, error handling and limits. It also documents the rest of the public
library (players, SVG/canvas rendering, web components, catalog registration,
color/animation/needs helpers) with individual examples.

The playground defaults to solid DIVs and rebound. The core API still defaults
to one-way platforms; set `collision: 'solid'` to collide on every side. Flicking
is enabled by default; use `throwing: { enabled: false }` for drop-only behavior.
