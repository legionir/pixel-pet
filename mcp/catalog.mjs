import { mkdirSync, readFileSync, writeFileSync, renameSync, openSync, closeSync, unlinkSync, chmodSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import * as engine from '../lib/pixel-pet.js';

const kinds = ['pet', 'species', 'action'];
const field = { pet: 'pets', species: 'species', action: 'customActions' };
const idPattern = /^[a-z0-9_-]{2,48}$/;
export function safeData(value, maxBytes = 1_500_000) {
  const json = JSON.stringify(value);
  if (!json || Buffer.byteLength(json) > maxBytes) throw new Error(`Content exceeds ${maxBytes} byte limit`);
  const visit = (v, depth = 0) => {
    if (depth > 40) throw new Error('Content is nested too deeply');
    if (v && typeof v === 'object') for (const [key, item] of Object.entries(v)) {
      if (['__proto__', 'constructor', 'prototype'].includes(key)) throw new Error('Unsafe property name');
      visit(item, depth + 1);
    }
  };
  const copy = JSON.parse(json); visit(copy); return copy;
}
const merge = (target, patch) => {
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === 'object' && !Array.isArray(value) && target[key] && typeof target[key] === 'object' && !Array.isArray(target[key])) target[key] = merge({ ...target[key] }, value);
    else target[key] = value;
  }
  return target;
};
const COLOR = /^#[0-9a-f]{6}$/i;
function validPaint(value) {
  if(value===undefined)return true;
  if(!value || typeof value!=='object' || Array.isArray(value) || Object.keys(value).length>672)return false;
  return Object.entries(value).every(([key,color])=>{
    const match=/^(\d+),(-?\d+)$/.exec(key);
    return match && Number(match[1])<24 && Number(match[2])>=-4 && Number(match[2])<=23
      && typeof color==='string' && (color==='' || COLOR.test(color) || (color.length===1 && 'BDHLACOWSGgYyRrTPFNE'.includes(color)));
  });
}
export function createCatalogStore({ directory, allowWrite = false } = {}) {
  if (!directory) throw new Error('A catalog directory is required');
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const lock = join(directory, 'catalog.lock');
  let fd;
  try { fd = openSync(lock, 'wx', 0o600); writeFileSync(fd, String(process.pid)); }
  catch { throw new Error('Catalog already locked: stop the other server (remove a stale catalog.lock only after confirming its process is not running)'); }
  const file = join(directory, 'catalog.json');
  let state = { revision: 0, entries: {}, history: {} };
  try { state = safeData(JSON.parse(readFileSync(file, 'utf8')), 32_000_000); }
  catch (error) {
    if (error.code !== 'ENOENT') { closeSync(fd); unlinkSync(lock); throw new Error('Catalog file is invalid; restore a backup instead of overwriting it'); }
  }
  const validEntry=(entry)=>entry && kinds.includes(entry.kind) && idPattern.test(entry.id??'') && Number.isInteger(entry.revision) && entry.revision>=0 && (entry.value===null || (entry.value && typeof entry.value==='object' && !Array.isArray(entry.value) && entry.value.id===entry.id));
  if (!Number.isInteger(state.revision) || state.revision < 0 || !state.entries || typeof state.entries!=='object' || Array.isArray(state.entries)
    || !state.history || typeof state.history!=='object' || Array.isArray(state.history)
    || Object.entries(state.entries).some(([key,entry])=>!validEntry(entry)||key!==`${entry.kind}:${entry.id}`)
    || Object.entries(state.history).some(([key,entries])=>!Array.isArray(entries)||entries.length>20||entries.some(entry=>!validEntry(entry)||key!==`${entry.kind}:${entry.id}`))) {
    closeSync(fd); unlinkSync(lock); throw new Error('Invalid catalog state');
  }
  const drafts = new Map();
  const factory = {
    pet: new Map(engine.listPets().map((p) => [p.id, p])),
    species: new Map(engine.getCustomSpecies().map((p) => [p.id, p])),
    action: new Map(engine.listActions().map((p) => [p.id, p])),
  };
  const checkKind = (kind) => { if (!kinds.includes(kind)) throw new Error('kind must be pet, species or action'); };
  const keyOf = (kind, id) => { checkKind(kind); if (!idPattern.test(id ?? '')) throw new Error('Invalid asset ID'); return `${kind}:${id}`; };
  const all = (kind) => {
    checkKind(kind); const items = new Map(factory[kind]);
    for (const entry of Object.values(state.entries)) if (entry.kind === kind) {
      if (entry.value === null) items.delete(entry.id); else items.set(entry.id, entry.value);
    }
    return items;
  };
  const get = (kind, id) => {
    const key = keyOf(kind, id), entry = state.entries[key];
    const value = entry ? entry.value : factory[kind].get(id);
    if (!value) throw new Error('Asset not found');
    return { kind, id, revision: entry?.revision ?? 0, value: safeData(value) };
  };
  const validate = (kind, raw, companions = {}) => {
    checkKind(kind); const value = safeData(raw), errors = [];
    if (!value || typeof value !== 'object' || Array.isArray(value)) return ['Definition must be an object'];
    if (!idPattern.test(value.id ?? '')) errors.push('id must be 2–48 lowercase letters, digits, underscore or hyphen');
    const actions = new Set([...all('action').keys(), ...(companions.customActions ?? []).map((a) => a.id)]);
    const species = new Set([...engine.BUILTIN_SPECIES, ...all('species').keys(), ...(companions.species ?? []).map((s) => s.id)]);
    if (kind === 'species') errors.push(...engine.validateSpecies(value));
    if (kind === 'pet') {
      if (typeof value.name !== 'string' || !value.name.trim() || value.name.length > 24) errors.push('Pet name must be 1–24 characters');
      if (!species.has(value.species)) errors.push('Unknown species; save the species first or import together');
      if (!validPaint(value.pixelEdits)) errors.push('pixelEdits must use bounded x,y coordinates and engine tokens or #RRGGBB');
      if (!value.palette || !['body','belly','accent','cheek'].every((slot) => COLOR.test(value.palette[slot] ?? ''))) errors.push('Palette needs body/belly/accent/cheek #RRGGBB');
      if (!value.stats || !['energy','focus','chaos','charm'].every((stat) => Number.isFinite(value.stats[stat]) && value.stats[stat] >= 0 && value.stats[stat] <= 100)) errors.push('Stats must contain energy/focus/chaos/charm in 0–100');
      if (!engine.PERSONALITIES[value.personalityId]) errors.push('Unknown personalityId');
      if (!engine.ACCESSORY_LIST.some((a) => (typeof a === 'string' ? a : a.id) === value.accessory)) errors.push('Unknown accessory');
      for (const field of ['traits','quotes','petQuotes','feedQuotes']) if (!Array.isArray(value[field]) || !value[field].length || value[field].length > 50 || value[field].some((s) => typeof s !== 'string' || s.length > 240)) errors.push(`Invalid ${field}`);
      for (const id of [value.onPetAction, value.onFeedAction, ...Object.keys(value.actionQuotes ?? {})]) if (!actions.has(id)) errors.push(`Unknown action: ${id}`);
      if (value.actionQuotes && Object.values(value.actionQuotes).some((q) => !Array.isArray(q) || q.some((s) => typeof s !== 'string' || s.length > 240))) errors.push('Invalid actionQuotes');
      for (const key of ['title','bio']) if (value[key] !== undefined && (typeof value[key] !== 'string' || value[key].length > 4000)) errors.push(`Invalid ${key}`);
    }
    if (kind === 'action') {
      if (typeof value.name !== 'string' || !value.name.trim() || value.name.length > 80) errors.push('Action name required (1–80)');
      if (!Number.isFinite(value.fps) || value.fps < 1 || value.fps > 16 || typeof value.loop !== 'boolean') errors.push('Action needs fps 1–16 and boolean loop');
      if (!Number.isFinite(value.moveSpeed) || value.moveSpeed < 0 || value.moveSpeed > 36) errors.push('moveSpeed must be 0–36');
      if (!Array.isArray(value.frames) || !value.frames.length || value.frames.length > 64) errors.push('Action needs 1–64 frames');
      else {
        const enums = { eye:'normal wide happy closed sad heart wink focus', mouth:'smile cat open o sad flat yum beak', earMood:'normal up droop', leg:'stand left right tuck sit', armL:'down up out wave hold', armR:'down up out wave hold', prop:'none laptop hammer coffee onigiri book gamepad flower ball', emote:'none hearts tear zzz note spark sparkle code steam question' };
        const seen = new Set();
        for (const frame of value.frames) {
          if (!frame || typeof frame.id !== 'string' || !frame.id || seen.has(frame.id)) { errors.push('Frame IDs must be nonempty and unique'); continue; }
          seen.add(frame.id);
          if (!validPaint(frame.overrides)) errors.push('Frame overrides must use bounded x,y coordinates and engine tokens or #RRGGBB');
          for (const [key, values] of Object.entries(enums)) if (frame[key] !== undefined && !values.split(' ').includes(frame[key])) errors.push(`Invalid frame ${key}`);
          for (const key of ['dx','dy']) if (frame[key] !== undefined && (!Number.isFinite(frame[key]) || Math.abs(frame[key]) > 24)) errors.push(`Invalid ${key}`);
          if (frame.sprite) errors.push('For authored frame art, define a species pixelArt animation instead of raw action.sprite');
        }
      }
    }
    return [...new Set(errors)];
  };
  const write = () => { if (!allowWrite) throw new Error('Persistent writes disabled: restart server with --allow-write'); };
  const currentRevision = (kind, id) => state.entries[keyOf(kind, id)]?.revision ?? 0;
  const persist = (changes) => {
    const next = safeData(state, 32_000_000); next.revision++;
    for (const { kind, id, value } of changes) {
      const key = keyOf(kind, id);
      const old = state.entries[key] ?? { kind, id, revision: 0, value: factory[kind].get(id) ?? null };
      next.history[key] = [...(next.history[key] ?? []), old].slice(-20);
      next.entries[key] = { kind, id, value, revision: next.revision };
    }
    safeData(next, 32_000_000); // Bound the whole retained store before writing, including history.
    const tmp = `${file}.${randomUUID()}.tmp`;
    try { writeFileSync(tmp, JSON.stringify(next, null, 2), { mode: 0o600 }); renameSync(tmp, file); chmodSync(file, 0o600); }
    catch (error) { try { unlinkSync(tmp); } catch {} throw error; }
    state = next; return next.revision;
  };
  const draft = (id) => { const value = drafts.get(id); if (!value) throw new Error('Draft not found (drafts expire when the server exits)'); return value; };
  const packFor = (kind, value) => ({ app: 'bitbuddy', version: 2, [field[kind]]: [value] });
  const api = {
    list({ kind = 'pet', query = '', limit = 30, offset = 0 } = {}) {
      const items = [...all(kind).values()].filter((a) => `${a.id} ${a.name ?? a.label ?? ''}`.toLowerCase().includes(query.toLowerCase()));
      return { total: items.length, items: items.slice(offset, offset + Math.min(100, limit)).map((a) => ({ id: a.id, name: a.name ?? a.label, revision: currentRevision(kind,a.id) })) };
    },
    get,
    validate,
    create({ kind, id, templateId, definition = {} }) {
      checkKind(kind); keyOf(kind, id); if (drafts.size >= 128) throw new Error('Too many drafts; discard unused drafts');
      let value;
      if (templateId) value = { ...get(kind, templateId).value, id };
      else if (kind === 'pet') value = engine.createPet({ id });
      else if (kind === 'action') value = engine.createAction({ id, name: id, frames: [{ id: 'frame-1' }] });
      else value = { id, label: id, art: ['........BBBBBBBB........'], limbs: 'arms+legs' };
      value = merge(safeData(value), safeData(definition)); value.id = id;
      const entry = { draftId: randomUUID(), kind, id, baseRevision: currentRevision(kind,id), value };
      drafts.set(entry.draftId, entry); return safeData(entry);
    },
    update(draftId, patch) {
      const item = draft(draftId); const next = merge(safeData(item.value), safeData(patch));
      if (next.id !== item.id) throw new Error('Draft IDs cannot be changed');
      item.value = next; return safeData(item);
    },
    inspect(draftId) { return safeData(draft(draftId)); },
    discard(draftId) { return { discarded: drafts.delete(draftId) }; },
    validateDraft(draftId) { const d = draft(draftId); const errors = validate(d.kind,d.value); return { valid: !errors.length, errors }; },
    preview(draftId, petId = 'mochi') {
      const d = draft(draftId); const errors = validate(d.kind,d.value); if (errors.length) throw new Error(errors.join('; '));
      // Never overwrite the host's canonical definitions during a preview.
      const previewId = `preview_${d.draftId.replaceAll('-','').slice(0,16)}`;
      const value = { ...d.value, id: previewId };
      if(d.kind==='species' && value.nativeFacing===undefined && engine.SPECIES_META[d.id]) value.nativeFacing=engine.getSpriteGeometry(d.id).nativeFacing;
      let pack = packFor(d.kind, value), target = previewId, action = 'idle';
      if (d.kind === 'species') { pack.pets = [{ ...get('pet',petId).value, id: `${previewId}_pet`, species: previewId }]; target = pack.pets[0].id; }
      if (d.kind === 'action') { pack.pets = [{ ...get('pet',petId).value, id: `${previewId}_pet` }]; target = pack.pets[0].id; action = previewId; }
      // Include isolated dependencies too: preview must work before an explicit sync,
      // without replacing canonical host definitions that happen to use the same ID.
      const model = pack.pets[0];
      if (d.kind !== 'species' && all('species').has(model.species)) {
        const original = model.species;
        const species = get('species',original).value;
        const geometry = engine.SPECIES_META[original] ? engine.getSpriteGeometry(original) : {nativeFacing:1};
        const alias = `${previewId}_body`;
        pack.species = [{ ...species, id:alias, nativeFacing:species.nativeFacing??geometry.nativeFacing }];
        model.species=alias;
      }
      const actionAliases = new Map();
      for (const original of new Set([model.onPetAction,model.onFeedAction,...Object.keys(model.actionQuotes??{})])) {
        if (!all('action').has(original)) continue;
        const alias=`${previewId}_a${actionAliases.size}`;
        actionAliases.set(original,alias);
        (pack.customActions??=[]).push({...get('action',original).value,id:alias});
      }
      model.onPetAction=actionAliases.get(model.onPetAction)??model.onPetAction;
      model.onFeedAction=actionAliases.get(model.onFeedAction)??model.onFeedAction;
      if(model.actionQuotes) model.actionQuotes=Object.fromEntries(Object.entries(model.actionQuotes).map(([id,quotes])=>[actionAliases.get(id)??id,quotes]));
      return { pack, petId: target, action };
    },
    save(draftId, expectedRevision, replace = false) {
      write(); const d = draft(draftId), key = keyOf(d.kind,d.id);
      if (expectedRevision !== currentRevision(d.kind,d.id) || expectedRevision !== d.baseRevision) throw new Error('Revision conflict: recreate a draft from the latest definition');
      if ((state.entries[key]?.value || factory[d.kind].has(d.id)) && !replace) throw new Error('Existing asset: replace:true is required');
      const errors = validate(d.kind,d.value); if (errors.length) throw new Error(errors.join('; '));
      const revision = persist([{ kind:d.kind,id:d.id,value:d.value }]); drafts.delete(draftId);
      return { ...get(d.kind,d.id), revision };
    },
    history(kind,id) { const key = keyOf(kind,id); return { currentRevision:currentRevision(kind,id), revisions: (state.history[key] ?? []).map((v) => ({ revision:v.revision, deleted:v.value===null })) }; },
    revert(kind,id,revision,expectedRevision) {
      write(); const key=keyOf(kind,id); if (currentRevision(kind,id)!==expectedRevision) throw new Error('Revision conflict');
      const previous=(state.history[key] ?? []).find((v)=>v.revision===revision); if (!previous) throw new Error('Historical revision unavailable (last 20 retained)');
      if (previous.value) { const errors=validate(kind,previous.value); if(errors.length) throw new Error(errors.join('; ')); }
      if (!previous.value && kind!=='pet' && [...all('pet').values()].some((p)=>kind==='species'?p.species===id:[p.onPetAction,p.onFeedAction,...Object.keys(p.actionQuotes??{})].includes(id))) throw new Error('Historical deletion would break a pet reference');
      const next=persist([{kind,id,value:previous.value}]); return {revision:next};
    },
    delete(kind,id,expectedRevision) {
      write(); const item=get(kind,id); if(item.revision!==expectedRevision)throw new Error('Revision conflict');
      if(factory[kind].has(id))throw new Error('Factory assets cannot be deleted; override them using a versioned draft');
      if(kind!=='pet' && [...all('pet').values()].some((p)=>kind==='species'?p.species===id:[p.onPetAction,p.onFeedAction,...Object.keys(p.actionQuotes??{})].includes(id)))throw new Error('Asset is referenced by a pet');
      return {revision:persist([{kind,id,value:null}])};
    },
    exportPack() {
      const pack={app:'bitbuddy',version:2,species:[],pets:[],customActions:[]};
      for(const e of Object.values(state.entries))if(e.value)pack[field[e.kind]].push(safeData(e.value));
      return {revision:state.revision,pack};
    },
    importPack(raw, expectedRevision, replace=false) {
      write(); if(expectedRevision!==state.revision)throw new Error('Catalog revision conflict');
      const pack=safeData(raw); if(pack.app!=='bitbuddy'||pack.version!==2)throw new Error('Expected bitbuddy version 2 pack');
      const changes=[],seen=new Set();
      for(const kind of kinds){
        const rows=pack[field[kind]]??[]; if(!Array.isArray(rows)||rows.length>500)throw new Error('Invalid pack array');
        for(const value of rows){const key=keyOf(kind,value.id);if(seen.has(key))throw new Error('Duplicate ID in pack');seen.add(key);
          if(all(kind).has(value.id)&&!replace)throw new Error('Replacing assets requires replace:true');
          const errors=validate(kind,value,pack);if(errors.length)throw new Error(`${key}: ${errors.join('; ')}`);
          changes.push({kind,id:value.id,value});
        }
      }
      if(!changes.length)throw new Error('Pack is empty');
      return {revision:persist(changes),saved:changes.length};
    },
    close(){ if(fd!==undefined){closeSync(fd);fd=undefined;unlinkSync(lock);} },
  };
  return api;
}
