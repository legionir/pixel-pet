# PixelPet MCP server and agent companion

## What is implemented

An official-SDK MCP server using stdio; a loopback WebSocket session bridge; a
renderer-independent command runtime; an opt-in browser host in the app's **Agent**
page (`#/agent`) and `examples/agent.html`; and a permission-scoped, versioned local
content store. The agent does not animate individual frames or run arbitrary scripts.
Rendering, collision and timers stay in the browser. No public relay or extension is
included. A browser host must stay open and paired for control tools to work.

## 1. Install and run

Use Node 20.19+ (or supported Node 22+) and a compatible MCP client. From a checkout:

```sh
npm install
npm run build:all
npm run build:types
```

Configure your MCP client with an absolute checkout path. The following is a generic
`mcpServers` configuration; the surrounding settings location depends on the client.
No token belongs in the client configuration.

```json
{
  "mcpServers": {
    "pixel-pet": {
      "command": "node",
      "args": [
        "/absolute/path/pixel-pet/mcp/server.mjs",
        "--origins", "http://localhost:5173",
        "--allow-drafts"
      ]
    }
  }
}
```

Once published, the package also exposes the `pixel-pet-mcp` executable. The package
must include the newly built library; older published versions do not have these APIs.
`npm run mcp -- ...` starts the server for manual diagnostics, but an interactive
terminal is not an MCP client: use a client which speaks the MCP stdio protocol.
Only protocol messages go to stdout; operational notices go to stderr.

Start the website separately with `npm run dev -- --host 0.0.0.0` or serve `dist`
after `build:all`. Open `http://localhost:5173/#/agent`, or the standalone
`http://localhost:5173/examples/agent.html`. In the Agent page, enter the bridge URL
and pairing token from the server's private `pairing.json` file and click Connect.
The password input is cleared after connection and the token is not persisted.
The displayed status must become `connected` before issuing commands.

Default private data directory:

```text
~/.local/share/pixel-pet/mcp/
  pairing.json   # local URL, current random token, allowed origins; secret
  catalog.json   # versioned saved user definitions; only created on write
  catalog.lock   # prevents two servers from modifying one store
```

The client may expose stderr, which prints the pairing file path, not the token.
Read that file locally; do not post it to chat or put its token in a URL. Pairing
uses a fresh secret on each server start. Files are created with owner-only modes
where supported. On clean shutdown the pairing file and lock are removed. After a
crash, confirm the old PID in the lock is no longer running before removing the lock.
Back up `catalog.json` before manually repairing data. Invalid data is never silently
overwritten. Run one server per data directory and bridge port.

### Server options

| Option | Default | Meaning |
| --- | --- | --- |
| `--port 4318` | 4318 | Loopback WebSocket port; 0 requests a free port |
| `--origins a,b` | localhost / 127.0.0.1 HTTP ports 5173 and 4173 | Exact allowed browser origins, comma-separated, no wildcards |
| `--data-dir /absolute/path` | directory above | Explicit local storage scope, never agent-chosen paths |
| `--allow-drafts` | off | Expose draft editing/validation/preview tools |
| `--allow-write` | off | Expose draft tools plus save/import/revert/delete |

For a custom website origin, include its exact scheme, hostname and port. Origins
are browser origins, not paths: `https://example.test`, not `https://example.test/agent`.
The bridge still binds only to `127.0.0.1`, not your LAN. It checks Origin, Host, token,
message size and command timeout. Wrong/missing origins or secrets are rejected.

The browser and MCP server must be on the same machine for a loopback URL to work.
A browser showing a remote sandbox is not running in that sandbox. You cannot reach
a sandbox's loopback listener from your laptop browser through `localhost`. For
remote development, run the MCP server alongside the local browser or set up your
own explicitly trusted transport outside this implementation. HTTPS-to-local-WS
mixed content/private-network policies can also block access. A locally served HTTP
host is the supported baseline; there is no automatic insecure fallback, TLS
termination, public relay or authentication bypass.

## 2. Permission model

Three tiers are selected by the human when starting the server:

- Default: control, catalog reads, history, export and explicit sync of already saved
  assets to a selected host. No draft authoring or persistent changes.
- `--allow-drafts`: add ephemeral draft creation, patching, validation and preview.
  No disk persistence. Drafts disappear when the process exits.
- `--allow-write`: add versioned save, import, revert and delete. This implies drafts.
  Replacing existing assets requires `replace:true`; optimistic revisions prevent
  stale overwrites. Marked destructive tools can also be subject to client approval.

There are no shell, arbitrary JavaScript, generic filesystem, network fetch, upload
or execution tools. A connected host can be controlled only through a fixed command
whitelist. Pairing approves control by that MCP client. An allowed origin alone is
not sufficient; it also needs the secret. Do not pair untrusted pages or give write
permission to an untrusted agent. For separate simultaneous MCP clients use separate
stores/ports, rather than assuming a shared daemon with per-user authorization.

## 3. Daily control: one small tool call

`pet_cue` is the main lightweight path. Action and dialogue are applied in one host
update. You do not need to select a pet or session when there is exactly one host
and its default pet is suitable.

```json
{"action":"working","dialogue":"Running the tests…","durationMs":12000}
```

```json
{"action":"happy","dialogue":"All tests passed!","durationMs":4000}
```

Input fields: optional `sessionId`, `petId`, `action`, `dialogue`, `durationMs`,
`interrupt`, `priority`. Provide at least action or dialogue. Dialogue is plain text,
maximum 240 characters, no HTML. Duration defaults 4000ms, minimum 100, maximum
300000. Empty dialogue clears the bubble. Action IDs must exist; unsupported body
cycles use the engine's authored/adapted/procedural fallback, reported in `resolved`.
Unknown actions fail rather than silently pretending success.

The tool returns a compact command ID and `started`/`queued` status. This is an
acknowledgement from the browser runtime, not merely acceptance by the server.
If the host is absent, ambiguous, disconnected or times out, the tool returns an error.
Do not tell the user that a pet acted when the tool returned an error.

By default a new cue replaces the active cue. `interrupt:false`, or a lower priority
than the active cue, queues it. Priority ranges 0–10; the queue is bounded at 16 and
runs highest priority first (insertion order for ties). Queued durations start when
the command starts, not when it is enqueued. Replacing an active cue does not clear
previously queued cues. The runtime returns to selected-pet Idle with no bubble
when the final cue expires. It does not resume a separate ambient AI brain.

### Semantic activities

Use `pet_set_activity` when the agent wants to describe its work without choosing
an animation. Supported values: thinking, working, testing, waiting, success, error,
idle. Activity defaults to a 60-second lease; renew with another call for a long task.
The maximum lease is 5 minutes. It replaces the current cue/activity; expiry prevents
a pet being stuck forever if an agent disappears.

```json
{"activity":"testing","dialogue":"Checking the build…","durationMs":60000}
```

## 4. Control tools

| Tool | Fields | Behavior / example |
| --- | --- | --- |
| `session_list` | none | List ID, label, connection time and selected flag |
| `session_select` | sessionId | Choose a host; `{ "sessionId":"returned-id" }` |
| `pet_get_state` | sessionId? | Pet/action/dialogue, resolved body cycle, activity/expiry, queue, position and named targets |
| `pet_cue` | fields above | Atomic action/dialogue |
| `pet_set_activity` | activity, petId?, dialogue?, durationMs?, sessionId? | Semantic work status |
| `pet_select` | petId, sessionId? | Select pet, cancel queued/active commands and movement; e.g. `{ "petId":"pip" }` |
| `pet_cancel` | commandId?, sessionId? | Cancel one queued command; without ID, or with active ID, cancel all and stop movement |
| `pet_move` | kind, speed?, x?, y?, target?, durationMs?, sessionId? | Host-owned physical movement |

Session selection is explicit when multiple hosts are open. Session IDs are ephemeral;
get them from session_list, never invent one. A disconnected selection is cleared.
Pairing creates a new session after reconnect; there is no silent reconnection loop.
Leaving the app Agent page destroys its runtime and disconnects. Disconnect resets
commands and stops walking. Temporary definitions remain in browser memory until
reload but are not saved to app localStorage by this host.

### Movement examples

```json
{"kind":"walk","speed":100,"durationMs":2000}
```

```json
{"kind":"jump","speed":620}
```

```json
{"kind":"stop"}
```

```json
{"kind":"moveTo","x":80,"y":20}
```

```json
{"kind":"target","target":"desk"}
```

Walking is capped at ±600 px/s and defaults to 3 seconds (100–30000ms), then
stops automatically. Jump speed is 0–1500; jump is accepted only while grounded.
Coordinates are local CSS pixels, y down, finite 0–20000 and clamped to the host
world. The ready-made host marks `desk` and `snack` as safe named targets. `target`
is a placement/teleport above that target, not pathfinding. Inspect targets and
position with `pet_get_state` first. Hosts may omit movement; the tool then errors.
Physics and rendering do not require per-frame MCP calls. Manual dragging/flicking
remains usable locally, alongside keyboard arrows/Space on the focused pet.

## 5. Catalog and draft workflow

Server catalog definitions include factory pets/actions/bodies plus this server's
saved overrides. The MCP store is separate from the website's localStorage. It does
not automatically read browser customizations; use export/import explicitly when
moving definitions. A browser can also have temporary preview definitions not in
the server catalog. `catalog_sync` explicitly loads the server's saved pack into one
host, not every open page, and does not write website localStorage.

| Tool | Fields | Result |
| --- | --- | --- |
| `catalog_list` | kind=pet, query='', limit=30, offset=0 | Summaries and total; kind pet/species/action, limit ≤100 |
| `catalog_get` | kind, id | Full definition and asset revision |
| `catalog_history` | kind, id | Current and retained previous revisions |
| `pack_export` | none | Global revision and saved-user-assets v2 pack (not the complete factory catalog) |
| `catalog_sync` | sessionId? | Explicitly load the saved pack into a connected host |
| `draft_create` | kind, id, templateId?, definition? | Ephemeral draft with baseRevision |
| `draft_get` | draftId | Current draft snapshot |
| `draft_update` | draftId, patch | Deep object merge; arrays replace as a whole; ID immutable |
| `draft_validate` | draftId | valid flag and actionable errors; does not persist |
| `draft_preview` | draftId, petId?, durationMs=5000, sessionId? | Namespaced temporary live preview, up to 30 seconds |
| `draft_discard` | draftId | Remove unused draft |
| `draft_save` | draftId, expectedRevision, replace=false | Save valid definition as a new asset revision |
| `catalog_revert` | kind, id, revision, expectedRevision | Restore retained version as a new revision |
| `catalog_delete` | kind, id, expectedRevision | Delete unreferenced user-created asset; factory deletion refused |
| `pack_import` | pack, expectedRevision, replace=false | Atomic whole-pack validation and save; expectedRevision is global |

### Add or edit a pet

Create from a template so the agent does not have to reproduce every schema field:

```json
{"kind":"pet","id":"my-buddy","templateId":"byte","definition":{"name":"My Buddy"}}
```

Use the returned `draftId` (placeholder below means that actual returned value):

```json
{"draftId":"returned-draft-id","patch":{"palette":{"body":"#123456"},"quotes":["Ready to help!"]}}
```

Then call draft_validate, draft_preview, and finally:

```json
{"draftId":"returned-draft-id","expectedRevision":0}
```

To edit an existing asset, use its same ID and templateId, read the returned
baseRevision, then save with that expectedRevision and `replace:true`. If another
operation saved a newer version, the old draft cannot overwrite it: recreate from
the latest definition and reapply the intended patch.

### Add an action

```json
{
  "kind":"action","id":"tiny-wave",
  "definition":{
    "name":"Tiny Wave","fps":4,"loop":true,"moveSpeed":0,
    "frames":[
      {"id":"wave-1","eye":"happy","armR":"wave"},
      {"id":"wave-2","eye":"wink","armL":"up"}
    ]
  }
}
```

For preview, choose petId if needed. The server creates a namespaced temporary
pet/action so the original host definition is not overwritten; after the preview
expires the selected pet returns. Preview assets remain only in browser memory
until reload. After save, call catalog_sync and then pet_cue with the saved action ID.
Reusing a procedural action on an authored body invokes the existing adaptation rules.
For hand-painted action frames, author `species.pixelArt.animations` rather than
supplying raw action.sprite through the MCP authoring tools.

### Add a body/species

```json
{
  "kind":"species","id":"tiny-body",
  "definition":{
    "label":"Tiny Body",
    "art":["........BBBBBBBB........",".......BBBBBBBBBB......."],
    "limbs":"arms+legs","nativeFacing":1
  }
}
```

The ten built-in procedural bodies are engine implementations, not editable JSON species templates. To change their art, create a custom body and point a cloned pet at it; this server does not edit engine source code. Existing pets themselves can be cloned or overridden normally.

Species validation uses the same engine rules as normal imports: up to 24×24 art,
valid tokens, safe palettes, authored idle cycles, fps 1–16, 1–64 frames. Optional
nativeFacing -1 corrects left-authored bodies; groundRow controls resting contact.
For full examples see [Character Guide](AGENT_GUIDE.md) and [API reference](API.md).

Pet defaults are generated automatically. When supplying explicit values, palette
must contain body/belly/accent/cheek #RRGGBB; stats contain energy/focus/chaos/charm
0–100; names are 1–24 characters; traits/quotes/petQuotes/feedQuotes are nonempty
arrays; referenced species, personalities, accessories and actions must exist.
Action moveSpeed is an animation hint bounded at 0–36; physical walk commands are separate. Pixel edits and frame overrides accept only bounded x,y coordinates (x 0–23, y -4–23) and engine color tokens, empty pixels or #RRGGBB, never CSS/HTML.
Frame values are the normal engine enums; duration, numbers and IDs are bounded.
For a multi-asset pack with cross-references, pack_import validates all companions
before persisting any of them. Import expects `{app:'bitbuddy',version:2,...}` and
an exact global revision from pack_export. Each pack array is limited to 500 assets;
the entire input to one content operation is limited to 1.5 MB. The retained store, including version history, is capped at 32 MB; writes exceeding that cap fail before persistence. Large catalogs can
be split into packs; future references must be saved/imported before use.

### Versions and persistence

The store maintains a monotonic global revision and current revision per asset.
Factory assets start at asset revision 0. Saving an existing ID requires explicit
replace:true. Last 20 previous versions per asset are retained. Revert creates a new
revision rather than rewriting history. Deleting custom assets refuses known pet
references. Drafts are in memory, bounded at 128; discard unused ones. Writes use a
same-directory temporary file then atomic rename and an exclusive process lock.
The store is private application data, not arbitrary paths supplied by an agent.

Sync loads additions/overrides, not tombstone deletions. A deleted temporary/live
host definition is removed by reloading the host and syncing the current pack.
The server deliberately does not attempt to remove global browser registry entries
which other app views may still reference. A sync/preview is a live-session operation
and can fail independently after a successful disk save; retry sync after pairing.

## 6. MCP resources

| URI | Contents |
| --- | --- |
| `pet://recovery` | Error codes, safe recovery steps and tool input examples |
| `pet://guide` | Short workflow, permission tier and limits |
| `pet://sessions` | Connected session summaries without secrets |
| `pet://schemas` | Required fields, engine enums, personalities, accessories and authoring constraints |
| `pet://presets` | Semantic activities and template discovery |
| `pet://authoring-guide` | This detailed MCP setup/authoring guide |
| `pet://catalog/pet` | Up to 100 pet summaries |
| `pet://catalog/species` | Up to 100 body summaries |
| `pet://catalog/action` | Up to 100 action summaries |

Use catalog_list pagination for the complete catalog. The official SDK advertises
tool input JSON schemas; invalid tool input returns a tool error. No resource
contains the pairing token. Agent prompts can recommend reading pet://guide once,
then using pet_cue for routine work to minimize context and tool overhead.

## 7. Browser runtime API

The public library exports `createAgentRuntime`, `connectAgentSession` and
`mountAgentHost`. They are also documented on the app's API page.

```js
import { mountAgentHost } from './lib/pixel-pet.js';
const host=mountAgentHost(document.querySelector('#world'),{
  pet:'byte',size:72,onConnectionStatus:console.log,
});
// Call only after explicit human pairing; keep the token out of URLs/storage.
host.connect('ws://127.0.0.1:4318', token, 'My pet world');
host.runtime.cue({action:'happy',dialogue:'Ready!',durationMs:4000});
// On unmount:
host.destroy();
```

The container must have nonzero dimensions. Add scoped `[data-pet-surface]` DIVs
and optional `[data-pet-target="desk"]` names. The ready-made host owns only its
appended anchor and restores its physics-owned container styles on destroy. It
respects reduced motion for sprite animation, exposes keyboard equivalents and
keeps dialogue in textContent. It does not take over the surrounding DOM.

For a custom renderer:

```js
const runtime=createAgentRuntime({
  getPets:()=>pets,getActions:()=>actions,defaultPetId:'byte',
  present:({petId,action,dialogue,facing})=>drawTogether({petId,action,dialogue,facing}),
  move:command=>applyMovement(command),
  getPosition:()=>positionSnapshot(),
  getTargets:()=>({desk:{x:80,y:100}}),
  loadPack:pack=>loadIntoHostRegistry(pack),
});
const connection=connectAgentSession({url:'ws://127.0.0.1:4318',token,runtime,
  label:'Custom renderer',onStatus:console.log});
// Cleanup:
connection.disconnect();runtime.destroy();
```

Only getPets/getActions/present are required; movement, targets and pack loading
are optional capabilities. Runtime methods: getState, cue, setActivity, select,
cancel, move, loadPack, dispatch (fixed whitelist), destroy. No method performs
network requests itself except connectAgentSession. There is no automatic motion
planning or background subprocess. Activity/cue TTL and walk-stop timers are cleaned
up by destroy. disconnect cancels current commands; reconnect is explicit.

## 8. Testing and troubleshooting

```sh
npm run typecheck
npm test
npm run build:all
npm run build:types
```

Tests cover command expiry/queue/priority/cancellation/fallback; catalog schema,
atomic imports, write restrictions, revisions, lock and rollback; Origin/token
rejection; session ambiguity/disconnect/timeout; official SDK MCP client discovery,
resources and tool execution; actual stdio startup and control-only tools.

Common errors:

- No session: open Agent and pair; the server alone cannot display a pet.
- Multiple sessions: session_list then session_select (or supply sessionId).
- Pairing rejected: token is per-run; reread the private file, check allowed Origin.
- WebSocket network error: ensure browser and MCP are on the same machine; check
  private-network/mixed-content policy. The listener is not exposed to the network.
- Writes unavailable: restart with --allow-write; the agent cannot enable it itself.
- Revision conflict: reread and recreate the draft; never guess revision numbers.
- Unknown action/body: save/import dependencies first, then sync; server and browser
  are separate registries until explicitly synchronized.
- Body jumps through nothing: the host owns physics; inspect grounded state/targets,
  do not repeatedly issue jump or per-frame coordinate commands.
- Lock exists: stop the other process; after a crash verify the recorded PID before
  removing stale lock. Do not delete catalog.json as a quick workaround.


## 10. Agent error recovery contract

Read `pet://guide` at startup and `pet://recovery` after a failed command. The demo's
Agent page embeds this complete handbook under **MCP setup, commands and error recovery**,
so it is usable without fetching documentation from another deployment.

Tool failures return `isError: true`; `structuredContent.error` and the JSON text content
contain the same `code`, `tool` (when known), `message`, `nextSteps`, `example`, `guide`
and `retryPolicy`. This also covers SDK input-schema failures and unavailable tools.
Schema failures intentionally do not echo submitted values; read `tools/list` for exact
field requirements. Unknown transport/protocol requests are still handled by MCP itself,
not this tool-result contract. Reading guidance is the client's responsibility.

| Code | Correct next action |
| --- | --- |
| INVALID_ARGUMENTS | Read the tool's inputSchema in tools/list, correct required fields/enums/limits, then resubmit. |
| TOOL_UNAVAILABLE / WRITE_PERMISSION_REQUIRED | Inspect tools/list; ask the user about permissions. Never enable writes or bypass permissions automatically. |
| SESSION_UNAVAILABLE | Ask the user to pair a local host, list/select sessions, then inspect state. |
| SESSION_SELECTION_REQUIRED | Use an actual session_list ID with session_select or sessionId. |
| OUTCOME_UNKNOWN | A timeout is not proof of failure. Inspect host state before deciding whether to repeat a command. |
| ASSET_NOT_FOUND / TARGET_NOT_FOUND | Discover catalog IDs or host targets; do not invent them. Sync saved assets explicitly if needed. |
| DRAFT_NOT_FOUND | Create a new draft; drafts do not survive server restart. |
| REVISION_CONFLICT | Read current revisions, recreate stale drafts and reapply intended edits. Never blindly increment a revision. |
| REPLACE_CONFIRMATION_REQUIRED | Inspect the existing asset; obtain authorization before replace:true. |
| CAPACITY_LIMIT | Wait, cancel intended cues or discard unused drafts; do not flood retries. |
| CATALOG_CONSTRAINT / HOST_CAPABILITY_REQUIRED | Inspect dependencies/history or choose a compatible host. |
| COMMAND_FAILED | Inspect the message, schemas and authoring guide; do not blindly retry. |

Examples are illustrative: angle-bracket IDs must be replaced with IDs actually returned
by tools. Example revisions are not guarantees. Mutation examples require authorization;
pack imports require at least one valid asset. No command is retried automatically.
For example, a minimal valid control call is `pet_cue` with
`{"dialogue":"Ready to help","durationMs":4000}` after pairing. Sending only `{}` is invalid.

`draft_validate` is a successful inspection even when `valid:false`: it returns field
errors plus recovery guidance. Correct the draft with `draft_update`, validate again,
and preview before saving. Errors during a multi-step preview do not guarantee that no
preview definitions were loaded; they remain ephemeral until host reload. Never claim
an operation succeeded merely because its request was sent.
