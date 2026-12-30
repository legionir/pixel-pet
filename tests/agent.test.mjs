import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { WebSocket } from 'ws';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import * as engine from '../lib/pixel-pet.js';
import { createCatalogStore } from '../mcp/catalog.mjs';
import { createSessionBridge } from '../mcp/bridge.mjs';
import { createPetMcp } from '../mcp/server.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r,ms));
const temporary = () => mkdtempSync(join(tmpdir(),'pixel-pet-mcp-'));
function runtime() {
  const shown=[], moved=[];
  const instance=engine.createAgentRuntime({getPets:engine.listPets,getActions:engine.listActions,defaultPetId:'byte',present:(v)=>shown.push(v),move:(v)=>moved.push(v),getTargets:()=>({desk:{x:80,y:100}})});
  return {instance,shown,moved};
}

test('agent cues are atomic, bounded, expire, queue by priority, select and cancel cleanly',async()=>{
  const {instance:r,shown,moved}=runtime();
  try{
    const first=r.cue({action:'working',dialogue:'Testing!',durationMs:100,priority:5});
    assert.equal(shown.at(-1).action,'working');assert.equal(shown.at(-1).dialogue,'Testing!');
    const queued=r.cue({action:'happy',durationMs:100,priority:2});assert.equal(queued.status,'queued');
    r.cue({action:'sleep',durationMs:100,priority:3,interrupt:false});
    await sleep(125);assert.equal(r.getState().action,'sleep');
    assert.equal(r.cancel(queued.commandId).cancelled,true);
    await sleep(125);assert.equal(r.getState().action,'idle');
    assert.equal(r.getState().dialogue,null);
    r.setActivity({activity:'testing',dialogue:'Running tests',durationMs:100});
    assert.equal(r.getState().activity,'testing');await sleep(125);assert.equal(r.getState().activity,null);
    r.cue({action:'happy'});r.select('pip');assert.equal(r.getState().petId,'pip');assert.equal(r.getState().commandId,null);
    r.move({kind:'walk',speed:-90,durationMs:100});assert.equal(shown.at(-1).facing,-1);
    await sleep(125);assert.equal(moved.at(-1).kind,'stop');
    r.move({kind:'target',target:'desk'});assert.deepEqual(moved.at(-1),{kind:'moveTo',target:'desk',x:80,y:100});
    assert.throws(()=>r.move({kind:'target',target:'missing'}));
    assert.throws(()=>r.move({kind:'walk',speed:NaN}));
    assert.throws(()=>r.cue({dialogue:'x'.repeat(241)}));
    assert.throws(()=>r.cue({action:'unknown'}));
    assert.throws(()=>r.cue({}));assert.throws(()=>r.select('missing'));
    r.cue({action:'idle',priority:10});for(let i=0;i<16;i++)r.cue({action:'happy',interrupt:false});
    assert.throws(()=>r.cue({action:'happy',interrupt:false}),/queue is full/);
    r.cancel();assert.equal(r.getState().queue.length,0);
    assert.ok(first.commandId);
    assert.equal(r.getState().resolved.kind,'procedural');
  }finally{r.destroy();r.destroy();}
  assert.throws(()=>r.getState(),/destroyed/);
});

test('agent runtime reports authored fallback and never dispatches arbitrary methods',async()=>{
  const {instance:r}=runtime();
  try{
    r.select('char_bubbles');r.cue({action:'run',dialogue:'Hi'});
    assert.equal(r.getState().resolved.kind,'adapted');assert.equal(r.getState().resolved.actionId,'walk');
    await assert.rejects(r.dispatch('constructor'),/Unsupported/);
    await assert.rejects(r.dispatch('loadPack',{pack:{}}),/cannot load/);
  }finally{r.destroy();}
});

test('draft validation, version conflicts, history/revert, import/export and safe disk persistence',()=>{
  const dir=temporary();let s=createCatalogStore({directory:dir,allowWrite:true});
  try{
    assert.throws(()=>createCatalogStore({directory:dir}),/locked/);
    const d=s.create({kind:'pet',id:'my-buddy',templateId:'byte',definition:{name:'My Buddy'}});
    assert.equal(s.validateDraft(d.draftId).valid,true);
    const preview=s.preview(d.draftId);assert.match(preview.petId,/^preview_/);assert.equal(preview.pack.pets[0].name,'My Buddy');
    assert.throws(()=>s.get('pet','my-buddy'),/not found/);
    s.update(d.draftId,{palette:{body:'#123456'}});
    assert.equal(s.inspect(d.draftId).value.palette.belly,engine.getPet('byte').palette.belly);
    assert.throws(()=>s.update(d.draftId,{id:'other'}),/cannot be changed/);
    assert.throws(()=>s.update(d.draftId,JSON.parse('{"__proto__":{"polluted":true}}')),/Unsafe/);
    const saved=s.save(d.draftId,0);assert.equal(saved.revision,1);assert.equal(s.get('pet','my-buddy').value.palette.body,'#123456');
    const a=s.create({kind:'pet',id:'my-buddy',templateId:'my-buddy'}),b=s.create({kind:'pet',id:'my-buddy',templateId:'my-buddy'});
    assert.throws(()=>s.save(a.draftId,1),/replace/);
    s.update(a.draftId,{name:'Edited Buddy'});s.save(a.draftId,1,true);
    assert.throws(()=>s.save(b.draftId,1,true),/Revision conflict/);
    assert.ok(s.history('pet','my-buddy').revisions.some((v)=>v.revision===1));
    s.revert('pet','my-buddy',1,2);assert.equal(s.get('pet','my-buddy').value.name,'My Buddy');
    const before=s.exportPack();
    assert.throws(()=>s.importPack({app:'bitbuddy',version:2,pets:[{id:'bad'}]},before.revision),/name/);
    assert.deepEqual(s.exportPack(),before,'invalid import must be atomic');
    assert.throws(()=>s.importPack(before.pack,0),/revision conflict/);
    const body={id:'new-body',label:'New Body',art:['........BBBBBBBB........']};
    const buddy={...engine.createPet({id:'new-pet'}),species:'new-body'};
    s.importPack({app:'bitbuddy',version:2,species:[body],pets:[buddy]},3);
    assert.throws(()=>s.delete('species','new-body',4),/referenced/);
    assert.throws(()=>s.delete('pet','byte',0),/Factory/);
    assert.ok(s.delete('pet','new-pet',4).revision);
    s.close();s=createCatalogStore({directory:dir,allowWrite:false});
    assert.equal(s.get('pet','my-buddy').value.name,'My Buddy');
    const noWrite=s.create({kind:'action',id:'new-action'});assert.equal(s.validateDraft(noWrite.draftId).valid,true);
    assert.throws(()=>s.save(noWrite.draftId,0),/writes disabled/);
    assert.throws(()=>s.importPack(before.pack,0),/writes disabled/);
    assert.equal({}.polluted,undefined);
    assert.ok(JSON.parse(readFileSync(join(dir,'catalog.json'),'utf8')).revision>0);
  }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});

async function connect(bridge,label='Host',token=bridge.token,origin='http://localhost:5173'){
  const ws=new WebSocket(`ws://127.0.0.1:${bridge.port}`,{origin});
  await new Promise((resolve,reject)=>{ws.once('open',resolve);ws.once('error',reject);});
  const paired=new Promise((resolve,reject)=>{ws.once('message',(data)=>resolve(JSON.parse(String(data))));ws.once('close',()=>reject(new Error('closed')));});
  ws.send(JSON.stringify({type:'hello',token,label}));await paired;return ws;
}

test('bridge checks origin/token, selects explicit sessions, acknowledges and times out/disconnects',async()=>{
  const bridge=await createSessionBridge({port:0,origins:['http://localhost:5173'],timeoutMs:100});
  const sockets=[];
  try{
    await assert.rejects(connect(bridge,'Bad',bridge.token,'https://evil.example'),/403/);
    await assert.rejects(connect(bridge,'Bad','incorrect'),/closed/);
    const a=await connect(bridge,'First');sockets.push(a);
    a.on('message',(raw)=>{const m=JSON.parse(String(raw));if(m.method==='state')a.send(JSON.stringify({type:'result',id:m.id,result:{petId:'byte'}}));});
    assert.equal((await bridge.request('state')).petId,'byte');
    const b=await connect(bridge,'Second');sockets.push(b);
    assert.throws(()=>bridge.request('state'),/Multiple/);
    const session=bridge.list().find((s)=>s.label==='First');bridge.select(session.id);
    assert.equal((await bridge.request('state')).petId,'byte');
    await assert.rejects(bridge.request('unanswered'),/timed out/);
    const pending=bridge.request('unanswered');const rejection=assert.rejects(pending,/disconnected/);a.close();await rejection;
  }finally{for(const socket of sockets)socket.terminate();await bridge.close();}
});

test('official MCP client discovers permission-scoped tools/resources and controls a paired runtime end to end',async()=>{
  const directory=temporary(),store=createCatalogStore({directory,allowWrite:true});
  const bridge=await createSessionBridge({port:0,origins:['http://localhost:5173']});
  const server=await createPetMcp({bridge,store,allowWrite:true});
  const client=new Client({name:'test-agent',version:'1'});
  const [a,b]=InMemoryTransport.createLinkedPair();const {instance:r}=runtime();let socket;
  try{
    await server.connect(b);await client.connect(a);
    const names=(await client.listTools()).tools.map((t)=>t.name);assert.ok(names.includes('pet_cue'));assert.ok(names.includes('draft_save'));
    assert.ok((await client.listResources()).resources.some((r)=>r.uri==='pet://schemas'));
    assert.ok((await client.readResource({uri:'pet://guide'})).contents[0].text.includes('workflow'));
    const disconnected=await client.callTool({name:'pet_get_state',arguments:{}});assert.equal(disconnected.isError,true);
    socket=await connect(bridge);socket.on('message',async(raw)=>{
      const m=JSON.parse(String(raw));if(m.type!=='command')return;
      try{socket.send(JSON.stringify({type:'result',id:m.id,result:await r.dispatch(m.method,m.args)}));}
      catch(error){socket.send(JSON.stringify({type:'result',id:m.id,error:error.message}));}
    });
    const cue=await client.callTool({name:'pet_cue',arguments:{action:'happy',dialogue:'Tests passed',durationMs:100}});
    assert.equal(cue.isError,undefined);assert.equal(r.getState().dialogue,'Tests passed');
    const state=await client.callTool({name:'pet_get_state',arguments:{}});assert.equal(state.structuredContent.action,'happy');
    const d=await client.callTool({name:'draft_create',arguments:{kind:'pet',id:'mcp-buddy',templateId:'byte',definition:{name:'MCP Buddy'}}});
    const draftId=d.structuredContent.draftId;
    assert.equal((await client.callTool({name:'draft_validate',arguments:{draftId}})).structuredContent.valid,true);
    assert.equal((await client.callTool({name:'draft_save',arguments:{draftId,expectedRevision:0}})).structuredContent.id,'mcp-buddy');
    const bad=await client.callTool({name:'pet_cue',arguments:{dialogue:'x'.repeat(241)}});assert.equal(bad.isError,true);
    const tools=(await client.listTools()).tools;assert.equal(tools.find((t)=>t.name==='draft_save').annotations.destructiveHint,true);
  }finally{socket?.terminate();r.destroy();await client.close();await server.close();await bridge.close();store.close();rmSync(directory,{recursive:true,force:true});}
});

test('stdio server is usable by an unmodified MCP client and cleans private pairing files',async()=>{
  const directory=temporary();
  const transport=new StdioClientTransport({command:process.execPath,args:['mcp/server.mjs','--port','0','--data-dir',directory],cwd:process.cwd(),stderr:'pipe'});
  transport.stderr?.on('data',()=>{});
  const client=new Client({name:'stdio-smoke',version:'1'});
  try{
    await client.connect(transport);
    const tools=(await client.listTools()).tools.map((t)=>t.name);
    assert.ok(tools.includes('pet_cue'));assert.ok(!tools.includes('draft_create'));assert.ok(!tools.includes('draft_save'));
    const list=await client.callTool({name:'catalog_list',arguments:{query:'byte'}});assert.ok(list.structuredContent.items.some((p)=>p.id==='byte'));
    const pairing=JSON.parse(readFileSync(join(directory,'pairing.json'),'utf8'));assert.ok(pairing.token.length>=32);assert.match(pairing.url,/127\.0\.0\.1/);
    const exported=await client.callTool({name:'pack_export',arguments:{}});assert.equal(exported.structuredContent.revision,0);
  }finally{await client.close();await sleep(150);assert.equal(existsSync(join(directory,'pairing.json')),false,'clean stdio close removes pairing secret');assert.equal(existsSync(join(directory,'catalog.lock')),false,'clean stdio close unlocks store');rmSync(directory,{recursive:true,force:true});}
});


test('draft-only MCP permissions expose authoring without persistence or destructive tools',async()=>{
  const directory=temporary(),store=createCatalogStore({directory});
  const bridge=await createSessionBridge({port:0,origins:['http://localhost:5173']});
  const server=await createPetMcp({bridge,store,allowDrafts:true});
  const client=new Client({name:'draft-tier',version:'1'});const[a,b]=InMemoryTransport.createLinkedPair();
  try{
    await server.connect(b);await client.connect(a);
    const names=(await client.listTools()).tools.map(t=>t.name);
    assert.ok(names.includes('draft_preview'));assert.ok(names.includes('draft_create'));
    for(const name of ['draft_save','catalog_delete','catalog_revert','pack_import'])assert.ok(!names.includes(name));
    const template=await client.readResource({uri:'pet://catalog/species'});assert.ok(JSON.parse(template.contents[0].text).items.length>0);
    const guide=await client.readResource({uri:'pet://authoring-guide'});assert.ok(guide.contents[0].text.includes('Permission model'));
  }finally{await client.close();await server.close();await bridge.close();store.close();rmSync(directory,{recursive:true,force:true});}
});

test('previews isolate dependencies and validation rejects malformed schemas without modifying catalog',()=>{
  const directory=temporary(),s=createCatalogStore({directory,allowWrite:true});
  try{
    const action=s.create({kind:'action',id:'mine-wave',definition:{frames:[{id:'a',eye:'not-an-eye'}]}});
    assert.equal(s.validateDraft(action.draftId).valid,false);
    s.update(action.draftId,{frames:[{id:'safe',overrides:{'1,1':'red\" onload=\"alert(1)'}}]});
    assert.equal(s.validateDraft(action.draftId).valid,false,'paint cannot introduce CSS/HTML attributes');
    s.update(action.draftId,{frames:[{id:'a',eye:'not-an-eye'}]});
    assert.throws(()=>s.save(action.draftId,0),/Invalid frame/);
    const body=s.create({kind:'species',id:'mine-body',definition:{art:['..INVALID..']}});
    assert.equal(s.validateDraft(body.draftId).valid,false);
    const snapshot=s.exportPack();
    const invalid=s.create({kind:'pet',id:'bad-pet',definition:{stats:{energy:NaN},palette:{body:'red'}}});
    assert.equal(s.validateDraft(invalid.draftId).valid,false);assert.deepEqual(s.exportPack(),snapshot);
    const species={id:'private-body',label:'Private Body',art:['........BBBBBBBB........']};
    const pet={...engine.createPet({id:'private-pet'}),species:'private-body'};
    s.importPack({app:'bitbuddy',version:2,species:[species],pets:[pet]},0);
    const draft=s.create({kind:'pet',id:'private-pet',templateId:'private-pet'});
    const preview=s.preview(draft.draftId);
    assert.ok(preview.pack.species[0].id.startsWith('preview_'));
    assert.equal(preview.pack.pets[0].species,preview.pack.species[0].id);
    assert.equal(preview.pack.species[0].nativeFacing,1);
    assert.ok(preview.pack.customActions.every(a=>a.id.startsWith('preview_')));
    assert.equal(s.get('pet','private-pet').value.species,'private-body');
  }finally{s.close();rmSync(directory,{recursive:true,force:true});}
});

test('declared MCP tools and runtime exports all have documentation and packaged launchers',async()=>{
  const directory=temporary(),store=createCatalogStore({directory,allowWrite:true});
  const bridge=await createSessionBridge({port:0,origins:['http://localhost:5173']});
  const server=await createPetMcp({bridge,store,allowWrite:true});const client=new Client({name:'docs-check',version:'1'});const[a,b]=InMemoryTransport.createLinkedPair();
  try{
    await server.connect(b);await client.connect(a);
    const docs=readFileSync(new URL('../docs/MCP.md',import.meta.url),'utf8');
    for(const tool of(await client.listTools()).tools)assert.ok(docs.includes(tool.name),tool.name);
    const packageJson=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
    assert.equal(packageJson.bin['pixel-pet-mcp'],'mcp/server.mjs');
    assert.ok(packageJson.files.includes('mcp'));assert.ok(packageJson.files.includes('docs/MCP.md'));
  }finally{await client.close();await server.close();await bridge.close();store.close();rmSync(directory,{recursive:true,force:true});}
});

test('MCP recovery covers SDK validation, unknown tools, revisions and uncertain outcomes without executing invalid commands',async()=>{
  const {recoveryError,examples}=await import('../mcp/recovery.mjs');
  const directory=temporary(),store=createCatalogStore({directory,allowWrite:true});
  const bridge=await createSessionBridge({port:0,origins:['http://localhost:5173']});
  const server=await createPetMcp({bridge,store,allowWrite:true});
  const client=new Client({name:'recovery-test',version:'1'});const[a,b]=InMemoryTransport.createLinkedPair();
  try{
    await server.connect(b);await client.connect(a);
    assert.ok(client.getInstructions().includes('pet://recovery'));
    const guide=JSON.parse((await client.readResource({uri:'pet://recovery'})).contents[0].text);
    const tools=(await client.listTools()).tools;
    for(const tool of tools)assert.ok(guide.examples[tool.name],tool.name);
    const check=async(name,args,code)=>{
      const result=await client.callTool({name,arguments:args});
      assert.equal(result.isError,true);assert.equal(result.structuredContent.error.code,code);
      assert.deepEqual(JSON.parse(result.content[0].text),result.structuredContent);
      assert.ok(result.structuredContent.error.nextSteps.length);assert.equal(result.structuredContent.error.guide,'pet://recovery');
      return result;
    };
    const bad=await check('draft_create',{kind:'invalid-private-value',id:'bad'},'INVALID_ARGUMENTS');
    assert.equal(bad.structuredContent.error.tool,'draft_create');
    assert.ok(!JSON.stringify(bad).includes('invalid-private-value'),'schema recovery does not echo submitted values');
    await check('not_a_tool',{},'TOOL_UNAVAILABLE');
    await check('pet_get_state',{},'SESSION_UNAVAILABLE');
    await check('session_select',{sessionId:'missing'},'SESSION_SELECTION_REQUIRED');
    await check('draft_get',{draftId:'missing'},'DRAFT_NOT_FOUND');
    const created=await client.callTool({name:'draft_create',arguments:examples.draft_create});
    const draftId=created.structuredContent.draftId;
    const before=store.exportPack();
    await check('draft_save',{draftId,expectedRevision:999},'REVISION_CONFLICT');
    assert.deepEqual(store.exportPack(),before,'failed writes leave persistent state unchanged');
    await client.callTool({name:'draft_update',arguments:{draftId,patch:{palette:{body:'red'}}}});
    const validation=await client.callTool({name:'draft_validate',arguments:{draftId}});
    assert.equal(validation.structuredContent.valid,false);assert.equal(validation.structuredContent.recovery.guide,'pet://recovery');
    const timeout=recoveryError('Pet command timed out','pet_cue');
    assert.equal(timeout.structuredContent.error.code,'OUTCOME_UNKNOWN');
    assert.match(timeout.structuredContent.error.nextSteps[0],/Do not blindly retry/);
    const imported=store.importPack(examples.pack_import.pack,0);
    assert.ok(imported);
  }finally{await client.close();await server.close();await bridge.close();store.close();rmSync(directory,{recursive:true,force:true});}
});
