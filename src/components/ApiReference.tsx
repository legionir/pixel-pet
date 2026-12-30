import { useState, type ReactNode } from 'react';
import reference from '../../docs/API.md?raw';

function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/g).map((part, index) => {
    if (part.startsWith('`')) return <code key={index} className="rounded bg-ink/5 px-1 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) return <a key={index} href={/^[A-Z_]+\.md$/.test(link[2]) ? `./docs/${link[2]}` : link[2]} className="underline">{link[1]}</a>;
    return part;
  });
}
function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);
  return <div className="min-w-0 overflow-hidden rounded-xl border border-ink/20 bg-[#252331] text-white">
    <div className="flex items-center justify-between border-b border-white/15 px-4 py-2 text-xs">
      <span>{language || 'Example'}</span><button type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(code); setCopied(true); } catch { setCopied(false); }
      }}>{copied ? 'Copied' : 'Copy code'}</button>
    </div>
    <pre className="max-w-full overflow-x-auto p-4 text-xs leading-relaxed" tabIndex={0}><code>{code}</code></pre>
  </div>;
}
/** Safe, deliberately small Markdown renderer: text and React elements, never raw HTML. */
export function ApiReference({ markdown = reference }: { markdown?: string } = {}) {
  const lines = markdown.split('\n');
  const content: ReactNode[] = [];
  const toc: { title: string; id: string }[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (line.startsWith('```')) {
      const language = line.slice(3); const code: string[] = [];
      while (++i < lines.length && !lines[i].startsWith('```')) code.push(lines[i]);
      content.push(<CodeBlock key={i} code={code.join('\n')} language={language} />); continue;
    }
    const heading = /^(#{1,3}) (.*)$/.exec(line);
    if (heading) {
      const id = `api-${heading[2].toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      const level = heading[1].length;
      if (level === 2) toc.push({ title: heading[2], id });
      content.push(level === 1 ? <h1 key={i} className="font-pixel text-3xl font-bold">{heading[2]}</h1>
        : level === 2 ? <h2 key={i} id={id} className="scroll-mt-24 border-t border-ink/15 pt-7 font-pixel text-2xl font-bold">{heading[2]}</h2>
        : <h3 key={i} id={id} className="scroll-mt-24 pt-3 font-mono text-base font-bold">{inline(heading[2])}</h3>); continue;
    }
    if (line.startsWith('|')) {
      const rows: string[] = [line];
      while (i + 1 < lines.length && lines[i + 1].startsWith('|')) rows.push(lines[++i]);
      const cells = (row: string) => row.split('|').slice(1, -1).map((cell) => cell.trim());
      content.push(<div key={i} className="max-w-full overflow-x-auto"><table className="w-full border-collapse text-left text-xs">
        <thead><tr>{cells(rows[0]).map((cell, n) => <th key={n} className="border border-ink/20 bg-paper p-2">{inline(cell)}</th>)}</tr></thead>
        <tbody>{rows.slice(2).map((row, n) => <tr key={n}>{cells(row).map((cell, k) => <td key={k} className="border border-ink/20 p-2 align-top">{inline(cell)}</td>)}</tr>)}</tbody>
      </table></div>); continue;
    }
    if (line.startsWith('- ')) {
      const items = [line.slice(2)];
      while (i + 1 < lines.length && lines[i + 1].startsWith('- ')) items.push(lines[++i].slice(2));
      content.push(<ul key={i} className="list-disc space-y-2 pl-5 text-sm leading-relaxed">{items.map((item, n) => <li key={n}>{inline(item)}</li>)}</ul>); continue;
    }
    const paragraph = [line];
    while (i + 1 < lines.length && lines[i + 1].trim() && !/^(#|```|\||- )/.test(lines[i + 1])) paragraph.push(lines[++i]);
    content.push(<p key={i} className="text-sm leading-relaxed text-ink-soft">{inline(paragraph.join(' '))}</p>);
  }
  return <article className="pixel-card min-w-0 p-4 sm:p-7" aria-label="Complete API reference">
    <nav aria-label="API contents" className="mb-6 flex flex-wrap gap-2 rounded-xl border border-ink/20 bg-paper p-3">
      {toc.map((item) => <button type="button" key={item.id} className="rounded border border-ink/20 bg-white px-2 py-1 text-xs font-bold" onClick={() => document.getElementById(item.id)?.scrollIntoView({ block: 'start' })}>{item.title}</button>)}
    </nav>
    <div className="min-w-0 space-y-4 break-words">{content}</div>
  </article>;
}
