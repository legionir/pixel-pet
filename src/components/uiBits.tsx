import {
  Sparkles,
  Footprints,
  Zap,
  Heart,
  CloudRain,
  Hammer,
  Laptop,
  Moon,
  Cookie,
  Music,
  Hand,
  Star,
} from 'lucide-react';
import type { ActionIcon } from '../pets/types';

export function ActionIconGlyph({ icon, size = 18, className }: { icon: ActionIcon; size?: number; className?: string }) {
  const props = { size, className, strokeWidth: 2.4 };
  switch (icon) {
    case 'footprints':
      return <Footprints {...props} />;
    case 'zap':
      return <Zap {...props} />;
    case 'heart':
      return <Heart {...props} />;
    case 'cloudRain':
      return <CloudRain {...props} />;
    case 'hammer':
      return <Hammer {...props} />;
    case 'laptop':
      return <Laptop {...props} />;
    case 'moon':
      return <Moon {...props} />;
    case 'cookie':
      return <Cookie {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'hand':
      return <Hand {...props} />;
    case 'star':
      return <Star {...props} />;
    default:
      return <Sparkles {...props} />;
  }
}

export function PixelHeart({ size = 16, color = '#FF5D73' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 7 6" shapeRendering="crispEdges" style={{ display: 'inline-block' }}>
      <path
        d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"
        fill="#2A2433"
      />
      <path d="M1 1h2v1h1V1h2v2H5v1H4v1H3V4H2V3H1z" fill={color} />
      <rect x={1} y={1} width={1} height={1} fill="#FFFFFF" />
    </svg>
  );
}

export function StatMeter({ label, value, color, compact = false }: { label: string; value: number; color: string; compact?: boolean }) {
  const filled = Math.round(value / 10);
  return (
    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="text-ink">{label}</span>
        <span className="font-pixel text-sm leading-none text-ink-soft">{value}</span>
      </div>
      <div className="grid grid-cols-10 gap-0.5">
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            className={`rounded-[2px] border ${compact ? 'h-2' : 'h-2.5'} border-ink`}
            style={{ backgroundColor: i < filled ? color : '#EFE9DF' }}
          />
        ))}
      </div>
    </div>
  );
}
