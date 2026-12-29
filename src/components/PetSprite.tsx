import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { ActionDef, PetSpec } from '../pets/types';
import { resolveSpeciesAction, renderPetMatrix, matrixToPaths, VIEWBOX_Y_MIN, spritePresentation } from '../pets/sprites';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface PetSpriteProps {
  pet: PetSpec;
  action: ActionDef;
  size?: number; // width in px (height = size * 27/24)
  facing?: 1 | -1; // 1 = world right, -1 = world left (species-aware)
  playing?: boolean;
  frameIndex?: number; // used when playing === false
  showShadow?: boolean;
  shadowColor?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const PetSprite = memo(function PetSprite({
  pet,
  action: requestedAction,
  size = 112,
  facing = 1,
  playing = true,
  frameIndex = 0,
  showShadow = true,
  shadowColor = 'rgba(42,36,51,0.17)',
  className,
  style,
}: PetSpriteProps) {
  const action = useMemo(() => resolveSpeciesAction(pet.species, requestedAction), [pet.species, requestedAction]);
  const reducedMotion = useReducedMotion();
  const animate = playing && !reducedMotion;
  const [tick, setTick] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!animate) return;
    setTick(0);
    const ms = Math.max(40, Math.round(1000 / (action.fps || 6)));
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, ms);
    timerRef.current = id;
    return () => {
      window.clearInterval(id);
      timerRef.current = null;
    };
  }, [action.id, action.fps, animate]);

  const frames = action.frames.length > 0 ? action.frames : [{ id: 'fallback', eye: 'normal' as const }];
  const idx = animate ? (action.loop ? tick % frames.length : Math.min(tick, frames.length - 1)) : Math.max(0, Math.min(frames.length - 1, frameIndex));
  const frame = frames[idx];

  const blink = animate && (tick / (action.fps || 6)) % 3.9 > 3.72;

  const matrix = useMemo(
    () =>
      renderPetMatrix(pet.species, pet.accessory, pet.pixelEdits, frame, idx, tick, {
        blink,
      }),
    [pet.species, pet.accessory, pet.pixelEdits, frame, idx, tick, blink],
  );

  const paths = useMemo(() => matrixToPaths(matrix, pet.palette, VIEWBOX_Y_MIN), [matrix, pet.palette]);

  const presentation = spritePresentation(pet.species, facing);
  const height = (size * 27) / 24;
  const dy = frame.dy ?? 0;
  const shadowW = Math.max(6, Math.round(14 + dy * 1.3));
  const shadowX = Math.round(12 - shadowW / 2);

  return (
    <svg
      width={size}
      height={height}
      viewBox={`0 ${VIEWBOX_Y_MIN} 24 27`}
      shapeRendering="crispEdges"
      className={className}
      style={{ display: 'block', overflow: 'visible', ...style }}
      aria-label={pet.name}
    >
      {showShadow && (
        <g opacity={pet.species === 'bloop' ? 0.8 : 1}>
          <rect x={shadowX} y={22} width={shadowW} height={1} fill={shadowColor} />
          <rect x={shadowX + 2} y={21} width={Math.max(2, shadowW - 4)} height={1} fill={shadowColor} />
        </g>
      )}
      <g data-sprite-body data-facing={facing} data-native-facing={presentation.nativeFacing} transform={`translate(0 ${presentation.groundOffsetY})${presentation.flip ? ' translate(24,0) scale(-1,1)' : ''}`}>
        {paths.map((p) => (
          <path key={p.color} d={p.d} fill={p.color} />
        ))}
      </g>
    </svg>
  );
});
