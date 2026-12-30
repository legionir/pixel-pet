// Recovery is advice only: never retry commands or change permissions automatically.
export const examples = {
  session_list: {}, session_select: {sessionId:'<id from session_list>'},
  pet_get_state: {}, pet_cue: {dialogue:'Ready to help',durationMs:4000},
  pet_set_activity: {activity:'testing',durationMs:60000}, pet_select: {petId:'byte'},
  pet_cancel: {}, pet_move: {kind:'walk',speed:100,durationMs:3000},
  catalog_list: {kind:'pet',limit:30}, catalog_get: {kind:'pet',id:'byte'},
  catalog_history: {kind:'pet',id:'<saved asset id>'}, catalog_sync: {}, pack_export: {},
  draft_create: {kind:'pet',id:'my-buddy',templateId:'byte',definition:{name:'My Buddy'}},
  draft_get: {draftId:'<id from draft_create>'}, draft_discard: {draftId:'<id from draft_create>'},
  draft_update: {draftId:'<id from draft_create>',patch:{name:'My Buddy'}},
  draft_validate: {draftId:'<id from draft_create>'}, draft_preview: {draftId:'<id from draft_create>',durationMs:5000},
  draft_save: {draftId:'<id from draft_create>',expectedRevision:0,replace:false},
  catalog_revert: {kind:'pet',id:'<saved asset id>',revision:1,expectedRevision:2},
  catalog_delete: {kind:'pet',id:'<unreferenced user asset id>',expectedRevision:1},
  pack_import: {pack:{app:'bitbuddy',version:2,pets:[],species:[{id:'my-body',label:'My Body',art:['........BBBBBBBB........']}],customActions:[]},expectedRevision:0,replace:false},
};
export const recoveryGuide = {
  workflow:['Read pet://guide before control and pet://authoring-guide before authoring.',
    'Use tools/list for available tools and exact input schemas; unavailable tools require user-approved permissions, not bypasses.',
    'Pair a local browser manually, then session_list; select a session explicitly if multiple exist.',
    'Discover IDs with catalog_list/catalog_get; use pet_get_state for host state and named targets.',
    'Create, update, validate and preview drafts before requesting an authorized save; sync explicitly afterward.'],
  policy:['Errors return isError:true with structuredContent.error and matching JSON text.',
    'Read code, nextSteps, example and guide; examples with angle brackets are placeholders, not executable IDs.',
    'Never blindly retry timeouts/disconnects: a command may already have run. Inspect state/catalog first.',
    'Never increment revisions blindly, enable writes automatically, or set replace:true without authorization.',
    'Pack import requires at least one valid asset. Revision numbers in examples are illustrative; fetch current revisions.',
    'Do not send pairing tokens in tool arguments, dialogue or URLs. Never claim success from an error.'],
  examples,
};
export function recoveryError(message, tool) {
  const schema = /Input validation error|Invalid arguments for tool/.test(message);
  tool ??= /(?:arguments for tool|Tool) ([\w]+)/.exec(message)?.[1];
  let code='COMMAND_FAILED',nextSteps=['Read pet://guide and pet://authoring-guide; inspect the tool schema with tools/list before correcting the request.'];
  if(schema){code='INVALID_ARGUMENTS';nextSteps=['Read this tool in tools/list for required fields, enum values and numeric/text limits. Correct arguments before submitting again.'];}
  else if(/not found|disabled/.test(message) && /Tool /.test(message)){code='TOOL_UNAVAILABLE';nextSteps=['Call tools/list. Draft tools require --allow-drafts or --allow-write; persistent tools require user-approved --allow-write. Do not change permissions automatically.'];}
  else if(/No pet session|not connected|disconnected|Bridge closed|runtime is destroyed/i.test(message)){code='SESSION_UNAVAILABLE';nextSteps=['Ask the user to open the local Agent page and pair it manually; call session_list, then session_select if needed. Inspect pet_get_state before repeating commands.'];}
  else if(/Multiple pet sessions|Unknown session/.test(message)){code='SESSION_SELECTION_REQUIRED';nextSteps=['Call session_list; use an actual returned ID with session_select or sessionId.'];}
  else if(/timed out/i.test(message)){code='OUTCOME_UNKNOWN';nextSteps=['Do not blindly retry: the command may have executed. Check session_list and pet_get_state, or catalog_get/pack_export for saved data, before deciding what to do.'];}
  else if(/revision conflict/i.test(message)){code='REVISION_CONFLICT';nextSteps=['Read catalog_get for the current asset revision (pack_export for global import revision). Recreate stale drafts from the latest definition and reapply intended edits; validate/preview again. Obtain authorization before saving.'];}
  else if(/replace:true/.test(message)){code='REPLACE_CONFIRMATION_REQUIRED';nextSteps=['Inspect the existing asset with catalog_get. Use a new ID, or obtain authorization before replace:true with the correct current revision.'];}
  else if(/writes disabled/i.test(message)){code='WRITE_PERMISSION_REQUIRED';nextSteps=['Ask the user whether persistent writes are intended. Only the user should restart the server with --allow-write; do not bypass permissions.'];}
  else if(/Unknown pet|Unknown action|Asset not found/.test(message)){code='ASSET_NOT_FOUND';nextSteps=['Use catalog_list/catalog_get to discover actual IDs. If saved assets are missing in the host, explicitly catalog_sync, then pet_get_state.'];}
  else if(/Draft not found/.test(message)){code='DRAFT_NOT_FOUND';nextSteps=['Drafts are ephemeral. Create a new draft with draft_create; use its returned draftId and baseRevision.'];}
  else if(/Unknown named target/.test(message)){code='TARGET_NOT_FOUND';nextSteps=['Read pet_get_state for host-provided target names; use an exact name. Do not invent target IDs.'];}
  else if(/queue is full|outstanding commands|Too many drafts/i.test(message)){code='CAPACITY_LIMIT';nextSteps=['Wait for outstanding work, cancel intended cues with pet_cancel, or discard unused drafts with draft_discard. Do not flood retries.'];}
  else if(/referenced|Factory assets|Historical/.test(message)){code='CATALOG_CONSTRAINT';nextSteps=['Inspect catalog_get/catalog_history and dependent pets. Factory assets cannot be deleted; retain valid references and request authorization for changes.'];}
  else if(/does not support|cannot load/.test(message)){code='HOST_CAPABILITY_REQUIRED';nextSteps=['Use session_list to select a compatible host, such as the app Agent page. Do not assume every custom runtime supports movement or content loading.'];}
  const error={code,tool:tool??null,message:schema?'Arguments do not match the tool input schema.':message.slice(0,1200),nextSteps,
    example:tool && examples[tool] ? {tool,arguments:examples[tool],note:'Illustrative only: resolve placeholders and current revisions first; authorization still required.'}:{tool:'session_list',arguments:{}},
    guide:'pet://recovery',retryPolicy:'No automatic retry; inspect state after uncertain outcomes.'};
  return {isError:true,content:[{type:'text',text:JSON.stringify({error})}],structuredContent:{error}};
}
