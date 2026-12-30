import { useEffect, useRef, useState } from 'react';
import { ApiReference } from './ApiReference';
import mcpGuide from '../../docs/MCP.md?raw';
import { mountAgentHost } from '../lib/index';

export function AgentPage() {
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<ReturnType<typeof mountAgentHost> | null>(null);
  const [url,setUrl]=useState('ws://127.0.0.1:4318');
  const [token,setToken]=useState('');
  const [status,setStatus]=useState('Not connected');
  useEffect(()=>{
    if (!stage.current) return;
    const instance=mountAgentHost(stage.current,{pet:'byte',onConnectionStatus:setStatus});host.current=instance;
    return ()=>{instance.destroy();host.current=null;};
  },[]);
  return <section className="pixel-card min-w-0 p-4 sm:p-6" aria-label="Agent companion">
    <h2 className="font-pixel text-2xl font-bold">Agent companion</h2>
    <p className="mt-2 text-sm leading-relaxed text-ink-soft">Pair this world with your local PixelPet MCP server. The agent can send actions and dialogue together, move the pet, and preview drafts. Nothing connects until you approve it here. Leave this page to disconnect.</p>
    <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(event)=>{
      event.preventDefault();
      try{host.current?.connect(url,token,'Pixel Meadow agent world');setToken('');}catch(error){setStatus(error instanceof Error?error.message:'Connection failed');}
    }}>
      <label className="text-xs font-bold">Local bridge URL<input aria-label="Local bridge URL" className="mt-1 block w-full min-w-0 rounded border p-2" value={url} onChange={(e)=>setUrl(e.target.value)}/></label>
      <label className="text-xs font-bold">Pairing token<input aria-label="Pairing token" type="password" autoComplete="off" className="mt-1 block w-full min-w-0 rounded border p-2" value={token} onChange={(e)=>setToken(e.target.value)}/></label>
      <div className="flex flex-wrap gap-2"><button type="submit" className="pixel-btn bg-minty px-3 py-2 text-xs">Connect agent</button><button type="button" className="pixel-btn bg-white px-3 py-2 text-xs" onClick={()=>host.current?.disconnect()}>Disconnect</button></div>
      <p className="break-words text-sm font-bold" role="status">{status}</p>
    </form>
    <div ref={stage} className="relative mt-5 h-[420px] overflow-hidden rounded-xl border-2 border-ink bg-[#FFF6E5]">
      <div data-pet-surface data-pet-target="desk" className="absolute left-[8%] top-[210px] flex h-[65px] w-[40%] items-center justify-center rounded-xl border-2 border-ink bg-white text-sm font-bold">Desk</div>
      <div data-pet-surface data-pet-target="snack" className="absolute right-[6%] top-[300px] flex h-[65px] w-[35%] items-center justify-center rounded-xl border-2 border-ink bg-butter text-sm font-bold">Snack</div>
    </div>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" className="pixel-btn bg-white px-3 py-1 text-xs" onClick={()=>host.current?.runtime.cue({action:'happy',dialogue:'Ready to help!',durationMs:3000})}>Test action + dialogue</button>
      <button type="button" className="pixel-btn bg-white px-3 py-1 text-xs" onClick={()=>host.current?.runtime.cancel()}>Cancel commands</button>
      <a className="px-2 py-1 text-xs font-bold underline" href="#/api">Runtime API</a>
      <button type="button" className="px-2 py-1 text-xs font-bold underline" onClick={()=>{const guide=document.getElementById('agent-mcp-guide') as HTMLDetailsElement | null;if(guide){guide.open=true;guide.scrollIntoView({block:'start'});}}}>MCP setup and agent handbook</button>
    </div>
    <p className="mt-3 text-xs leading-relaxed text-ink-soft">Start the MCP server from an MCP client (stdio). Pairing details are written to its private data directory, not sent to the agent. Allow this exact browser origin in the server configuration. Local-network and secure-context browser policies may block WebSocket connections; a locally served HTTP host is the recommended baseline. No public relay is included.</p>
    <details id="agent-mcp-guide" className="mt-5 min-w-0">
      <summary className="cursor-pointer font-bold">MCP setup, commands and error recovery</summary>
      <div className="mt-3"><ApiReference markdown={mcpGuide} /></div>
    </details>
  </section>;
}
