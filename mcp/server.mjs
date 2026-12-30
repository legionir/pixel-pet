#!/usr/bin/env node
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { mkdirSync, writeFileSync, unlinkSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createSessionBridge } from './bridge.mjs';
import { createCatalogStore } from './catalog.mjs';
import { recoveryError, recoveryGuide } from './recovery.mjs';

// The SDK routes input-validation and unknown-tool errors through this hook too.
class GuidedMcpServer extends McpServer {
  createToolError(message) { return recoveryError(message); }
}
import { PERSONALITIES, ACCESSORY_LIST, BUILTIN_SPECIES, FIXED_TOKENS } from '../lib/pixel-pet.js';

const id = z.string().min(1).max(100), session = { sessionId: id.optional() };
const kind = z.enum(['pet','species','action']);
const record = z.record(z.string(),z.unknown());
const cue = { petId:id.optional(),action:id.optional(),dialogue:z.string().max(240).optional(),durationMs:z.number().int().min(100).max(300000).optional(),interrupt:z.boolean().optional(),priority:z.number().int().min(0).max(10).optional() };
export async function createPetMcp({ bridge, store, allowDrafts = false, allowWrite = false } = {}) {
  const server = new GuidedMcpServer({name:'pixel-pet',version:'1.0.0'},{instructions:'Read pet://guide first and pet://recovery after errors. Use tools/list for exact schemas. Never blindly retry a timeout or write; inspect current state/revisions first. Use pet_cue for one atomic action + dialogue command. Activities expire automatically. Never claim a command reached a pet unless the tool succeeded. Select a session explicitly when multiple are connected. Content previews are temporary; saving requires write permission and matching revision.'});
  const register = (name,description,inputSchema,fn,{readOnly=false,destructive=false}={}) => server.registerTool(name,{
    description,inputSchema,annotations:{readOnlyHint:readOnly,destructiveHint:destructive,idempotentHint:readOnly,openWorldHint:false},
  },async(args)=>{
    try {const result=await fn(args);return{content:[{type:'text',text:JSON.stringify(result)}],structuredContent:result};}
    catch(error){return recoveryError(error instanceof Error?error.message:'Command failed',name);}
  });
  const send=(method,args)=>{const {sessionId,...params}=args;return bridge.request(method,params,sessionId);};
  register('session_list','List paired browser hosts; no implicit choice if multiple are connected.',{},()=>({sessions:bridge.list()}),{readOnly:true});
  register('session_select','Select a paired host for later commands.',{sessionId:id},({sessionId})=>bridge.select(sessionId));
  register('pet_get_state','Read active pet, cue/activity/expiry, position and named movement targets.',session,(a)=>send('state',a),{readOnly:true});
  register('pet_cue','Lightweight atomic action and/or dialogue. Default 4 seconds; falls back to Idle after expiry. interrupt:false queues; higher priorities run first.',{...session,...cue},(a)=>send('cue',a));
  register('pet_set_activity','Show semantic agent activity (default TTL 60 seconds; renew for long tasks).',{...session,activity:z.enum(['thinking','working','testing','waiting','success','error','idle']),petId:id.optional(),dialogue:z.string().max(240).optional(),durationMs:z.number().int().min(100).max(300000).optional()},(a)=>send('activity',a));
  register('pet_select','Choose the active pet and cancel previous cues/movement.',{...session,petId:id},(a)=>send('select',a));
  register('pet_cancel','Cancel one queued command, or active/all commands and movement; return to Idle.',{...session,commandId:id.optional()},(a)=>send('cancel',a));
  register('pet_move','Host-owned physics movement: walk, jump, stop, moveTo, or named target. Walking automatically stops (default 3s, maximum 30s). Targets are safe teleports above ledges, not pathfinding.',{...session,kind:z.enum(['walk','jump','stop','moveTo','target']),speed:z.number().min(-600).max(1500).optional(),x:z.number().min(0).max(20000).optional(),y:z.number().min(0).max(20000).optional(),target:id.optional(),durationMs:z.number().int().min(100).max(30000).optional()},(a)=>send('move',a));
  register('catalog_list','Search available catalog by kind, with bounded pagination.',{kind:kind.default('pet'),query:z.string().max(100).default(''),limit:z.number().int().min(1).max(100).default(30),offset:z.number().int().min(0).default(0)},(a)=>store.list(a),{readOnly:true});
  register('catalog_get','Read complete definition plus current asset revision.',{kind,id},({kind,id})=>store.get(kind,id),{readOnly:true});
  register('pack_export','Export user-saved assets and global catalog revision (does not include whole factory catalog).',{},()=>store.exportPack(),{readOnly:true});
  register('catalog_history','List retained previous revisions (last 20 per asset).',{kind,id},({kind,id})=>store.history(kind,id),{readOnly:true});
  register('catalog_sync','Load saved user assets into a selected host. Does not save browser localStorage. Use after save/import/revert; user edits are never automatically broadcast.',session,async(a)=>{
    const exported=store.exportPack();await bridge.request('loadPack',{pack:exported.pack},a.sessionId);return{synced:true,revision:exported.revision};
  });
  if(allowDrafts||allowWrite){
    register('draft_create','Create an ephemeral draft using a template or defaults. Existing IDs require explicit replace at save.',{kind,id,templateId:id.optional(),definition:record.optional()},(a)=>store.create(a));
    register('draft_update','Deep-merge an object patch; arrays replace in full. ID immutable; no files or executable code.',{draftId:id,patch:record},({draftId,patch})=>store.update(draftId,patch));
    register('draft_get','Inspect an ephemeral draft and its base revision.',{draftId:id},({draftId})=>store.inspect(draftId),{readOnly:true});
    register('draft_discard','Discard an ephemeral draft.',{draftId:id},({draftId})=>store.discard(draftId));
    register('draft_validate','Validate references, schema, palette, stats and animation settings without saving.',{draftId:id},({draftId})=>{const result=store.validateDraft(draftId);return result.valid?result:{...result,recovery:{nextSteps:['Use draft_update to correct the reported fields; read pet://schemas and validate again before preview/save.'],guide:'pet://recovery'}};},{readOnly:true});
    register('draft_preview','Validate and load a namespaced temporary preview into a host, then cue it. No persistent catalog changes. Preview definitions stay in browser memory until reload.',{...session,draftId:id,petId:id.optional(),durationMs:z.number().int().min(100).max(30000).default(5000)},async({draftId,petId,durationMs,sessionId})=>{
      const preview=store.preview(draftId,petId);await bridge.request('loadPack',{pack:preview.pack},sessionId);
      return bridge.request('cue',{petId:preview.petId,action:preview.action,dialogue:'Draft preview',durationMs},sessionId);
    });
  }
  if(allowWrite){
    register('draft_save','Persist a valid draft with optimistic concurrency. Requires exact baseRevision; replace:true for existing assets. Does not automatically change live host.',{draftId:id,expectedRevision:z.number().int().min(0),replace:z.boolean().default(false)},({draftId,expectedRevision,replace})=>store.save(draftId,expectedRevision,replace),{destructive:true});
    register('catalog_revert','Restore a retained revision as a new version; requires expected current asset revision.',{kind,id,revision:z.number().int().min(0),expectedRevision:z.number().int().min(0)},({kind,id,revision,expectedRevision})=>store.revert(kind,id,revision,expectedRevision),{destructive:true});
    register('catalog_delete','Delete an unreferenced user asset, not a factory asset. Version history retained. Does not delete files outside the catalog.',{kind,id,expectedRevision:z.number().int().min(0)},({kind,id,expectedRevision})=>store.delete(kind,id,expectedRevision),{destructive:true});
    register('pack_import','Atomically validate and save a v2 pack. expectedRevision is the global revision from pack_export. replace:true required for existing IDs.',{pack:record,expectedRevision:z.number().int().min(0),replace:z.boolean().default(false)},({pack,expectedRevision,replace})=>store.importPack(pack,expectedRevision,replace),{destructive:true});
  }
  const resource=(name,uri,description,get)=>server.registerResource(name,uri,{description,mimeType:'application/json'},async()=>({contents:[{uri,mimeType:'application/json',text:JSON.stringify(await get())}]}));
  resource('recovery','pet://recovery','Error codes, safe recovery workflow and tool examples.',()=>recoveryGuide);
  resource('quick-start','pet://guide','Minimal control examples and pairing information (no secrets).',()=>({
    workflow:['Pair the standalone agent host using the local pairing file','session_list, then session_select when multiple hosts exist','pet_cue {action:"working",dialogue:"Running tests…"}','pet_set_activity {activity:"testing",durationMs:60000}','pet_cancel after tasks or rely on TTL'],
    recovery:'Read pet://recovery on errors; never blindly retry uncertain commands or writes.',
    permissions:{control:true,drafts:allowDrafts||allowWrite,write:allowWrite},
    limits:{cueMs:300000,dialogueChars:240,queue:16,walkMs:30000,preview:'memory only until reload'},
  }));
  resource('authoring-guide','pet://authoring-guide','Detailed authoring constraints and examples.',()=>({markdown:readFileSync(new URL('../docs/MCP.md',import.meta.url),'utf8')}));
  resource('sessions','pet://sessions','Connected host sessions, no authentication secrets.',()=>({sessions:bridge.list()}));
  resource('presets','pet://presets','Semantic activities and authoring template discovery.',()=>({activities:['thinking','working','testing','waiting','success','error','idle'],templates:'Use catalog_list kind:action or species, then draft_create templateId.',petExample:{kind:'pet',id:'my-buddy',templateId:'byte',definition:{name:'My Buddy'}}}));
  resource('schemas','pet://schemas','Structured authoring schema and engine constraints.',()=>({
    pack:{app:'bitbuddy',version:2,species:'CustomSpeciesDef[]',pets:'PetSpec[]',customActions:'ActionDef[]'},
    pet:{required:['id','name','species','palette','stats','personalityId','accessory','traits','quotes','petQuotes','feedQuotes','onPetAction','onFeedAction'],defaults:'draft_create fills defaults; patch only changed fields',palette:'body/belly/accent/cheek #RRGGBB',stats:'energy/focus/chaos/charm 0..100'},
    species:{required:['id','label','art'],art:'1..24 rows, 24 columns max, engine tokens',pixelArt:'palette + animations.idle, 1..64 frames, 1..16 fps',nativeFacing:'1 or -1'},
    references:{personalities:Object.keys(PERSONALITIES),accessories:ACCESSORY_LIST,builtinSpecies:BUILTIN_SPECIES,tokens:FIXED_TOKENS},
    frameEnums:{eye:'normal wide happy closed sad heart wink focus',mouth:'smile cat open o sad flat yum beak',earMood:'normal up droop',leg:'stand left right tuck sit',arms:'down up out wave hold',prop:'none laptop hammer coffee onigiri book gamepad flower ball',emote:'none hearts tear zzz note spark sparkle code steam question'},
    action:{required:['id','name','fps','loop','moveSpeed','frames'],frames:'1..64 unique frame IDs; eye/mouth/arms/legs/prop/emote/dx/dy/overrides',fps:'1..16',moveSpeed:'0..36 (animation hint; physics walking is separate)',paint:'pixelEdits/frame overrides: x,y coordinates x 0..23, y -4..23; empty, engine token or #RRGGBB; no CSS/HTML',authoredArt:'Use species.pixelArt; explicit action.sprite not accepted by authoring tools'},
  }));
  server.registerResource('catalog',new ResourceTemplate('pet://catalog/{kind}',{list:undefined}),{description:'Catalog summaries by pet/species/action',mimeType:'application/json'},async(uri,{kind})=>({contents:[{uri:uri.href,mimeType:'application/json',text:JSON.stringify(store.list({kind:String(kind),limit:100}))}]}));
  return server;
}
export async function main(argv=process.argv.slice(2)){
  const flags=new Set(['--allow-drafts','--allow-write']);const known=new Set(['--port','--origins','--data-dir']);const args={};
  for(let i=0;i<argv.length;i++){
    const flag=argv[i];if(flags.has(flag)){args[flag]=true;continue;}
    if(!known.has(flag)||!argv[i+1]||argv[i+1].startsWith('--'))throw new Error(`Unknown or incomplete option: ${flag}`);
    args[flag]=argv[++i];
  }
  const directory=args['--data-dir']??join(homedir(),'.local','share','pixel-pet','mcp');
  const origins=(args['--origins']??'http://localhost:5173,http://localhost:4173,http://127.0.0.1:5173,http://127.0.0.1:4173').split(',');
  const port=Number(args['--port']??4318);if(!Number.isInteger(port)||port<0||port>65535)throw new Error('Invalid port');
  const allowWrite=Boolean(args['--allow-write']);
  const store=createCatalogStore({directory,allowWrite});
  let bridge,server;
  const pairing=join(directory,'pairing.json');
  try{
    bridge=await createSessionBridge({port,origins});
    mkdirSync(dirname(pairing),{recursive:true,mode:0o700});
    writeFileSync(pairing,JSON.stringify({url:`ws://127.0.0.1:${bridge.port}`,token:bridge.token,origins},null,2),{mode:0o600});
    process.stderr.write(`PixelPet bridge ready on 127.0.0.1:${bridge.port}. Pairing details: ${pairing}\n`);
    server=await createPetMcp({bridge,store,allowDrafts:Boolean(args['--allow-drafts']),allowWrite});
    let cleanupPromise;
    const cleanup=()=>{
      if(!cleanupPromise){
        // Release private files synchronously, before transport teardown can exit Node.
        try{unlinkSync(pairing);}catch{}
        store.close();
        cleanupPromise=bridge.close();
      }
      return cleanupPromise;
    };
    server.server.onclose=()=>{void cleanup();};
    for(const signal of ['SIGINT','SIGTERM'])process.once(signal,async()=>{await server.close();await cleanup();process.exit(0);});
    await server.connect(new StdioServerTransport());
    return {server,bridge,store,cleanup};
  }catch(error){try{await bridge?.close();}finally{store.close();}throw error;}
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])main().catch((error)=>{process.stderr.write(`PixelPet MCP: ${error.message}\n`);process.exitCode=1;});
