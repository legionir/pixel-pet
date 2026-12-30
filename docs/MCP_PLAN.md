# Agent-controlled pets: implementation plan

Status: complete. All eight stages implemented and verified. Persistent writes remain
opt-in; a local browser host must be paired explicitly. No remote relay is claimed.

1. Shared runtime: renderer-independent commands, snapshots, selection, atomic cues,
   semantic activities, expiry, bounded queue, cancellation, cleanup and movement targets.
2. Secure session bridge: local-only WebSocket listener, per-run pairing secret,
   explicit allowed browser origins, authenticated pairing, session selection,
   acknowledgements, timeouts and disconnect handling. No arbitrary JS/file access.
3. MCP server: official SDK, stdio transport, compact control tools, reference resources,
   permission tiers and explicit errors when no/ambiguous session is connected.
4. Environment control: walking, jump, stop, move-to and named targets, with renderer
   and physics clocks owned by the host rather than MCP.
5. Content workflow: catalog search/get, draft create/update/validate/preview, versioned
   save and revert, pack import/export, explicit write permission and atomic local storage.
6. Usable browser host: opt-in agent connection UI and standalone pet world; no automatic
   external connections, no embedded credentials, no need to modify generated app data.
7. Documentation: install/configure, security, methods/examples/resources, lifecycle,
   troubleshooting, actual supported limits and complete API-page discoverability.
8. Verification: runtime and content unit tests, MCP protocol tests with the SDK client,
   authenticated bridge checks, real-browser command/action/dialogue/movement lifecycle,
   existing regression suite, typecheck and distributable builds.

Non-goals: remote public relay, browser extension, arbitrary scripts, global filesystem
access, cross-iframe movement and automated artwork generation. Local MCP creates and
validates structured art/animation data supplied by an agent; hosts render it locally.


## Completion record

- [x] 1. `src/agent/runtime.ts`: atomic cues, semantic activities, bounded priority queue,
  cancellation/selection, deadlines (also reconciled on reads), movement leases and cleanup.
- [x] 2. `mcp/bridge.mjs` + `src/agent/connection.ts`: exact Origin/Host checks,
  per-run secret, loopback-only listener, session selection, acknowledgement/timeout,
  sequential browser dispatch and disconnect cleanup. Secrets stay out of URLs/resources.
- [x] 3. `mcp/server.mjs`: official SDK stdio server, scoped tools, resource templates,
  control/draft/write tiers, executable/npm script and private pairing instructions.
- [x] 4. Existing physics engine hosts timed walk/jump/stop, bounded placement and named
  targets. Targets are explicitly placement, not unimplemented pathfinding.
- [x] 5. `mcp/catalog.mjs`: templates, safe object patches, draft validation,
  isolated previews with namespaced dependencies, atomic persistence/import,
  optimistic revisions, history/revert, guarded delete and pack export/sync.
- [x] 6. App `#/agent`, public `mountAgentHost`, and `examples/agent.html`:
  user-approved pairing, text-only bubbles, scoped platforms, keyboard controls,
  reduced-motion sprite handling, responsive layout, independent lifecycles.
- [x] 7. `docs/MCP.md`, API section 10, README and Guide entry points:
  install, MCP-client config, local vs remote-browser constraints, every tool,
  resource, runtime method, schema/authoring examples, security and troubleshooting.
- [x] 8. Validation: 57 automated tests (9 new MCP/runtime/content tests), full
  typecheck, app/ESM/UMD/declaration builds, package dry-run and zero audit findings.
  Real Chromium + official SDK client exercised pairing, action/dialogue atomicity,
  activity expiry, named-target/jump/walk, draft preview/save/sync, pet edits,
  species preview, disconnect/reload, standalone host and widths 320–1440.

Actual limits: draft previews are namespaced memory-only definitions until host reload;
server catalog and browser/app localStorage are separate; sync is explicit and does not
remove tombstones from a running browser registry. Stale process locks require human
PID verification after a crash. No arbitrary JS, shell or general filesystem tools.


## Follow-up completeness review

- Unified tool error recovery now includes SDK schema/unknown-tool errors, stable codes,
  corrective next steps, illustrative examples and a discoverable `pet://recovery` resource.
- Recovery never retries commands, escalates permissions or ignores revision conflicts;
  timeouts are explicitly uncertain outcomes. Invalid draft inspections include guidance.
- The demo Agent page embeds the current MCP handbook directly, and Character Guide
  links distinguish structured pack authoring from live MCP control.

- Follow-up verification: 58 automated tests pass, TypeScript and all builds pass,
  package dry-run includes `mcp/recovery.mjs`, and npm audit reports zero findings.
  Real Chromium verified the embedded handbook opens without changing route,
  documentation links resolve to served assets, and expanded content fits 320–1440px;
  the full paired SDK/browser workflow still passes with no browser errors.
