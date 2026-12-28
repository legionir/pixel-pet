import { useEffect, useMemo, useRef, useState } from 'react';
import { Brush, Eraser, PaintBucket, Pipette, FlipHorizontal, Undo2, Redo2, Grid3X3, RotateCcw } from 'lucide-react';
import type { PetPalette, PixelOverrides } from '../pets/types';
import { buildTokenMap, resolveColor } from '../pets/color';

interface BrushToken {
  token: string;
  label: string;
}

export const BRUSH_TOKENS: BrushToken[] = [
  { token: 'B', label: 'Body' },
  { token: 'D', label: 'Shade' },
  { token: 'H', label: 'Highlight' },
  { token: 'L', label: 'Belly' },
  { token: 'A', label: 'Accent' },
  { token: 'C', label: 'Blush' },
  { token: 'O', label: 'Outline' },
  { token: 'E', label: 'Eye ink' },
  { token: 'W', label: 'White' },
  { token: 'S', label: 'Screen' },
  { token: 'G', label: 'Metal' },
  { token: 'Y', label: 'Gold' },
  { token: 'R', label: 'Red' },
  { token: 'T', label: 'Blue' },
  { token: 'P', label: 'Purple' },
  { token: 'F', label: 'Leaf' },
  { token: 'N', label: 'Wood' },
];

export interface CanvasOverlay {
  x: number;
  y: number;
  w: number;
  h: number;
  stroke: string;
}

interface PixelEditorProps {
  palette: PetPalette;
  baseMatrix: (string | null)[][];
  value: PixelOverrides | undefined;
  onChange: (next: PixelOverrides | undefined) => void;
  title?: string;
  hint?: string;
  compact?: boolean;
  overlays?: CanvasOverlay[];
}

export function PixelEditor({
  palette,
  baseMatrix,
  value,
  onChange,
  title,
  hint,
  compact = false,
  overlays,
}: PixelEditorProps) {
  const [tool, setTool] = useState<'brush' | 'eraser' | 'fill' | 'picker'>('brush');
  const [tok, setTok] = useState<string>('A');
  const [mirror, setMirror] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [past, setPast] = useState<(PixelOverrides | undefined)[]>([]);
  const [future, setFuture] = useState<(PixelOverrides | undefined)[]>([]);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);

  const drawingRef = useRef(false);
  const lastPaintedRef = useRef<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const up = () => {
      drawingRef.current = false;
      lastPaintedRef.current = null;
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('blur', up);
    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('blur', up);
    };
  }, []);

  // Keyboard undo shortcut (Ctrl/Cmd+Z) only while this editor is focused/hovered
  const containerRef = useRef<HTMLDivElement | null>(null);

  const currentOverrides = value ?? {};

  const displayMatrix = useMemo(() => {
    const copy = baseMatrix.map((row) => [...row]);
    for (const k of Object.keys(currentOverrides)) {
      const [xs, ys] = k.split(',').map(Number);
      if (xs >= 0 && xs < 24 && ys >= 0 && ys < 24) {
        copy[ys][xs] = currentOverrides[k] === '' ? null : currentOverrides[k];
      }
    }
    return copy;
  }, [baseMatrix, currentOverrides]);

  const tokenMap = useMemo(() => buildTokenMap(palette), [palette]);

  const pushHistory = (snapshot: PixelOverrides | undefined) => {
    setPast((p) => [...p.slice(-39), snapshot ? { ...snapshot } : undefined]);
    setFuture([]);
  };

  const commitMatrixChange = (matrix: (string | null)[][]) => {
    const next: PixelOverrides = {};
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        const cur = matrix[y][x];
        const base = baseMatrix[y]?.[x] ?? null;
        if (cur !== base) next[`${x},${y}`] = cur === null ? '' : cur;
      }
    }
    onChange(Object.keys(next).length ? next : undefined);
  };

  const setCellInMatrix = (m: (string | null)[][], x: number, y: number, v: string | null) => {
    if (x >= 0 && x < 24 && y >= 0 && y < 24) m[y][x] = v;
  };

  const applyToolAt = (x: number, y: number, isFirstInStroke: boolean) => {
    if (x < 0 || x > 23 || y < 0 || y > 23) return;
    if (tool === 'picker') {
      const picked = displayMatrix[y][x];
      if (picked) {
        setTok(picked);
        setTool('brush');
      }
      return;
    }

    if (tool === 'fill') {
      if (!isFirstInStroke) return;
      const next = displayMatrix.map((r) => [...r]);
      const target = next[y][x];
      const newVal = tok === '__ERASE' ? null : tok;
      if (target === newVal) return;
      const q: [number, number][] = [[x, y]];
      const seen = new Set<string>();
      while (q.length) {
        const [cx, cy] = q.shift()!;
        const key = `${cx},${cy}`;
        if (seen.has(key) || cx < 0 || cx > 23 || cy < 0 || cy > 23) continue;
        seen.add(key);
        if (next[cy][cx] !== target) continue;
        next[cy][cx] = newVal;
        q.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
      }
      commitMatrixChange(next);
      return;
    }

    // Brush or Eraser
    const key = `${x},${y}${mirror ? ',m' : ''}`;
    if (!isFirstInStroke && lastPaintedRef.current === key) return;
    lastPaintedRef.current = key;
    const paintVal = tool === 'eraser' ? null : tok;
    const next = displayMatrix.map((r) => [...r]);
    setCellInMatrix(next, x, y, paintVal);
    if (mirror) setCellInMatrix(next, 23 - x, y, paintVal);
    commitMatrixChange(next);
  };

  const coordsFromEvent = (e: React.PointerEvent) => {
    const el = svgRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * 24);
    const y = Math.floor(((e.clientY - r.top) / r.height) * 24);
    return { x, y };
  };

  const undo = () => {
    if (!past.length) return;
    const prev = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [currentOverrides, ...f]);
    onChange(prev && Object.keys(prev).length ? prev : undefined);
  };

  const redo = () => {
    if (!future.length) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p, currentOverrides]);
    onChange(next && Object.keys(next).length ? next : undefined);
  };

  // Grid lines path
  const gridPath = useMemo(() => {
    let d = '';
    for (let i = 1; i < 24; i++) d += `M${i} 0V24M0 ${i}H24`;
    return d;
  }, []);

  const activeCount = Object.keys(currentOverrides).length;

  return (
    <div ref={containerRef} className="space-y-3">
      {(title || hint) && (
        <div>
          {title && <div className="font-pixel text-lg font-bold leading-tight">{title}</div>}
          {hint && <p className="text-xs text-ink-soft mt-0.5 leading-relaxed">{hint}</p>}
        </div>
      )}

      <div className={`grid ${compact ? 'grid-cols-1 gap-3' : 'grid-cols-1 md:grid-cols-[auto_1fr] gap-4'} items-start`}>
        {/* Canvas box */}
        <div className="flex flex-col items-center gap-2 mx-auto">
          <div className="checkerboard relative rounded-xl border-2 border-ink shadow-[4px_4px_0_#2A2433] overflow-hidden touch-none select-none">
            <svg
              ref={svgRef}
              viewBox="0 0 24 24"
              shapeRendering="crispEdges"
              className="block w-[268px] h-[268px] cursor-crosshair touch-none"
              onPointerDown={(e) => {
                e.preventDefault();
                const c = coordsFromEvent(e);
                if (!c) return;
                if (tool === 'picker') {
                  applyToolAt(c.x, c.y, true);
                  return;
                }
                pushHistory(currentOverrides);
                drawingRef.current = true;
                lastPaintedRef.current = null;
                applyToolAt(c.x, c.y, true);
              }}
              onPointerMove={(e) => {
                const c = coordsFromEvent(e);
                if (c) setHoverCell([c.x, c.y]);
                if (drawingRef.current && c && tool !== 'fill' && tool !== 'picker') {
                  applyToolAt(c.x, c.y, false);
                }
              }}
              onPointerLeave={() => setHoverCell(null)}
            >
              {displayMatrix.map((row, y) =>
                row.map((t, x) => {
                  if (!t) return null;
                  return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={resolveColor(t, tokenMap) ?? t} />;
                }),
              )}
              {showGrid && <path d={gridPath} stroke="rgba(42,36,51,0.10)" strokeWidth={0.06} />}
              {overlays?.map((o, i) => (
                <rect
                  key={i}
                  x={o.x}
                  y={o.y}
                  width={o.w}
                  height={o.h}
                  fill="none"
                  stroke={o.stroke}
                  strokeWidth={0.22}
                  strokeDasharray="0.55 0.35"
                  pointerEvents="none"
                />
              ))}
              {hoverCell && (
                <g>
                  <rect x={hoverCell[0]} y={hoverCell[1]} width={1} height={1} fill="rgba(255,212,59,0.55)" stroke="#2A2433" strokeWidth={0.12} />
                  {mirror && (
                    <rect x={23 - hoverCell[0]} y={hoverCell[1]} width={1} height={1} fill="rgba(255,212,59,0.55)" stroke="#2A2433" strokeWidth={0.12} />
                  )}
                </g>
              )}
            </svg>
          </div>

          {/* Tool row */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {(
              [
                ['brush', 'Brush', Brush],
                ['eraser', 'Erase', Eraser],
                ['fill', 'Fill', PaintBucket],
                ['picker', 'Pick', Pipette],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                title={label}
                onClick={() => {
                  setTool(id);
                  if (id === 'eraser') setTool('eraser');
                }}
                className={`pixel-btn px-2 py-1 text-xs ${tool === id ? 'bg-butter' : ''}`}
              >
                <Icon size={14} />
                <span className="font-pixel">{label}</span>
              </button>
            ))}
            <button
              type="button"
              title="Mirror horizontally"
              onClick={() => setMirror((m) => !m)}
              className={`pixel-btn p-1.5 text-xs ${mirror ? 'bg-minty' : ''}`}
            >
              <FlipHorizontal size={14} />
            </button>
            <button
              type="button"
              title="Show grid"
              onClick={() => setShowGrid((g) => !g)}
              className={`pixel-btn p-1.5 text-xs ${showGrid ? 'bg-paper' : ''}`}
            >
              <Grid3X3 size={14} />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button type="button" onClick={undo} disabled={!past.length} className="pixel-btn px-2 py-1 text-xs disabled:opacity-40 disabled:pointer-events-none">
              <Undo2 size={13} /> Undo
            </button>
            <button type="button" onClick={redo} disabled={!future.length} className="pixel-btn px-2 py-1 text-xs disabled:opacity-40 disabled:pointer-events-none">
              <Redo2 size={13} /> Redo
            </button>
            <button
              type="button"
              onClick={() => {
                pushHistory(currentOverrides);
                onChange(undefined);
              }}
              disabled={activeCount === 0}
              className="pixel-btn px-2 py-1 text-xs disabled:opacity-40 disabled:pointer-events-none"
            >
              <RotateCcw size={13} /> Reset ({activeCount})
            </button>
          </div>
        </div>

        {/* Palette tokens */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wide text-ink-soft">
            Brush ink <span className="text-ink normal-case font-pixel ml-1">({BRUSH_TOKENS.find((b) => b.token === tok)?.label ?? 'Custom'})</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {BRUSH_TOKENS.map((bt) => {
              const hex = tokenMap[bt.token] ?? '#FF00FF';
              const selected = tok === bt.token && tool !== 'eraser';
              return (
                <button
                  key={bt.token}
                  type="button"
                  title={bt.label}
                  onClick={() => {
                    setTok(bt.token);
                    if (tool === 'eraser' || tool === 'picker') setTool('brush');
                  }}
                  className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1 transition-transform ${
                    selected ? 'border-ink bg-butter/40 -translate-y-0.5 shadow-[2px_2px_0_#2A2433]' : 'border-ink/20 hover:border-ink bg-white/60'
                  }`}
                >
                  <span className="w-6 h-6 rounded border-2 border-ink block" style={{ backgroundColor: hex }} />
                  <span className="text-[9px] font-semibold leading-none text-ink">{bt.label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-ink-soft leading-relaxed">
            Tip: Tokens like <strong>Body</strong>, <strong>Accent</strong> &amp; <strong>Blush</strong> automatically adapt when you change the pet’s colors! Choose <strong>Erase</strong> to remove pixels (including base sprite pixels).
          </p>
        </div>
      </div>
    </div>
  );
}
