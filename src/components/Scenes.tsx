import type { SceneId } from '../pets/types';

export const SCENE_INFO: { id: SceneId; name: string; accent: string }[] = [
  { id: 'lab', name: 'Sunlit Studio', accent: '#FFD9B8' },
  { id: 'night', name: 'Midnight OS', accent: '#C4B5FD' },
  { id: 'meadow', name: 'Pixel Meadow', accent: '#B8E986' },
  { id: 'arcade', name: 'Candy Arcade', accent: '#FFB3C7' },
];

const INK = '#2A2433';

export function PixelMap({
  rows,
  colors,
  viewW,
  viewH,
  className,
  style,
}: {
  rows: string[];
  colors: Record<string, string>;
  viewW?: number;
  viewH?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const w = viewW ?? Math.max(...rows.map((r) => r.length));
  const h = viewH ?? rows.length;
  const rects: React.ReactNode[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (!colors[ch]) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === ch) end++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x} height={1} fill={colors[ch]} />);
      x = end;
    }
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className={className} style={style}>
      {rects}
    </svg>
  );
}

function FairyLights() {
  // Pixel-perfect swag garland: 3 drooping strings with glowing pixel bulbs
  const wireRects: React.ReactNode[] = [];
  const bulbNodes: React.ReactNode[] = [];
  const colors = ['#FF6B93', '#FFD43B', '#5EEAD4', '#B794F6', '#FF8A3D'];

  for (let s = 0; s < 3; s++) {
    const startX = s * 80;
    for (let dx = 0; dx <= 80; dx++) {
      const t = dx / 80;
      const y = 2 + Math.round(15 * 4 * t * (1 - t));
      wireRects.push(<rect key={`w-${s}-${dx}`} x={startX + dx} y={y} width={1} height={1} fill="#141126" />);
    }
    for (const frac of [0.18, 0.36, 0.5, 0.64, 0.82]) {
      const bx = Math.round(startX + frac * 80);
      const by = 2 + Math.round(15 * 4 * frac * (1 - frac));
      const col = colors[(s * 3 + Math.round(frac * 10)) % colors.length];
      bulbNodes.push(
        <g key={`b-${s}-${frac}`}>
          <rect x={bx} y={by + 1} width={1} height={2} fill="#141126" />
          <rect x={bx - 1} y={by + 3} width={3} height={4} fill={col} />
          <rect x={bx} y={by + 4} width={1} height={1} fill="#FFFFFF" />
        </g>,
      );
    }
  }

  return (
    <svg viewBox="0 0 240 26" width={960} height={104} shapeRendering="crispEdges" style={{ display: 'block', filter: 'drop-shadow(0 0 5px rgba(255,200,220,0.35))' }}>
      {wireRects}
      {bulbNodes}
    </svg>
  );
}

function DayWindow() {
  return (
    <svg viewBox="0 0 68 60" shapeRendering="crispEdges" className="block h-auto w-full">
      <rect x={2} y={2} width={64} height={52} fill={INK} />
      <rect x={4} y={4} width={60} height={48} fill="#D69B6A" />
      <rect x={4} y={4} width={60} height={3} fill="#EBB886" />
      <rect x={10} y={10} width={48} height={36} fill="#8FDCFF" />
      <rect x={10} y={39} width={48} height={7} fill="#8ADB8C" />
      <rect x={14} y={36} width={16} height={3} fill="#8ADB8C" />
      <rect x={36} y={37} width={20} height={2} fill="#7ACF80" />
      <rect x={38} y={35} width={12} height={2} fill="#7ACF80" />
      <rect x={42} y={14} width={9} height={9} fill="#FFD43B" />
      <rect x={14} y={17} width={15} height={5} fill="#FFFFFF" />
      <rect x={17} y={14} width={9} height={3} fill="#FFFFFF" />
      <rect x={14} y={21} width={15} height={1} fill="#CDEFFB" />
      <rect x={30} y={28} width={10} height={3} fill="#FFFFFF" />
      <rect x={32} y={10} width={4} height={36} fill="#D69B6A" />
      <rect x={10} y={26} width={48} height={4} fill="#D69B6A" />
      <rect x={0} y={53} width={68} height={5} fill={INK} />
      <rect x={1} y={53} width={66} height={3} fill="#EBB886" />
    </svg>
  );
}

function NightWindow() {
  return (
    <svg viewBox="0 0 68 60" shapeRendering="crispEdges" className="block h-auto w-full">
      <rect x={2} y={2} width={64} height={52} fill="#100D21" />
      <rect x={4} y={4} width={60} height={48} fill="#4D4378" />
      <rect x={4} y={4} width={60} height={3} fill="#6D5FA8" />
      <rect x={10} y={10} width={48} height={36} fill="#16122E" />
      <rect x={12} y={36} width={6} height={10} fill="#241E49" />
      <rect x={20} y={32} width={8} height={14} fill="#2B2358" />
      <rect x={30} y={38} width={5} height={8} fill="#241E49" />
      <rect x={38} y={34} width={9} height={12} fill="#2B2358" />
      <rect x={49} y={37} width={8} height={9} fill="#241E49" />
      <rect x={22} y={35} width={1} height={2} fill="#FFD43B" />
      <rect x={25} y={39} width={1} height={2} fill="#FFD43B" />
      <rect x={40} y={37} width={2} height={1} fill="#FFD43B" />
      <g fill="#FFE478">
        <rect x={21} y={13} width={6} height={2} />
        <rect x={19} y={15} width={6} height={2} />
        <rect x={18} y={17} width={5} height={5} />
        <rect x={19} y={22} width={6} height={2} />
        <rect x={21} y={24} width={6} height={2} />
      </g>
      <g fill="#FFF6C2">
        <rect x={40} y={15} width={2} height={2} />
        <rect x={50} y={21} width={2} height={2} />
        <rect x={33} y={19} width={1} height={2} />
        <rect x={46} y={28} width={1} height={2} />
      </g>
      <rect x={32} y={10} width={4} height={36} fill="#4D4378" />
      <rect x={10} y={27} width={48} height={3} fill="#4D4378" />
      <rect x={0} y={53} width={68} height={5} fill="#17132B" />
      <rect x={1} y={53} width={66} height={3} fill="#6D5FA8" />
    </svg>
  );
}

function Bookshelf() {
  return (
    <svg viewBox="0 0 64 36" shapeRendering="crispEdges" className="block h-auto w-full">
      <rect x={4} y={7} width={6} height={21} fill="#FF6B93" />
      <rect x={5} y={10} width={4} height={2} fill="#FFD6E3" />
      <rect x={11} y={4} width={7} height={24} fill="#5EEAD4" />
      <rect x={12} y={8} width={5} height={2} fill="#2A2433" />
      <rect x={19} y={9} width={6} height={19} fill="#FFD43B" />
      <rect x={26} y={5} width={6} height={23} fill="#B794F6" />
      <rect x={27} y={9} width={4} height={2} fill="#FFFFFF" />
      <rect x={33} y={8} width={5} height={20} fill="#FF8A3D" />
      <rect x={47} y={16} width={10} height={12} fill="#E07A5F" />
      <rect x={46} y={15} width={12} height={3} fill="#C26045" />
      <rect x={51} y={7} width={2} height={8} fill="#3D9E55" />
      <rect x={46} y={5} width={6} height={6} fill="#58C974" />
      <rect x={52} y={3} width={6} height={7} fill="#52C77A" />
      <rect x={0} y={28} width={64} height={6} fill={INK} />
      <rect x={0} y={28} width={64} height={4} fill="#D69B6A" />
      <rect x={4} y={34} width={4} height={2} fill="#9C6339" />
      <rect x={56} y={34} width={4} height={2} fill="#9C6339" />
    </svg>
  );
}

function PottedPlant() {
  return (
    <svg viewBox="0 0 32 40" shapeRendering="crispEdges" className="block h-auto w-full">
      <rect x={15} y={10} width={2} height={14} fill="#3D9E55" />
      <rect x={9} y={12} width={2} height={12} fill="#3D9E55" />
      <rect x={21} y={11} width={2} height={13} fill="#3D9E55" />
      <rect x={12} y={4} width={8} height={8} fill="#58C974" />
      <rect x={14} y={2} width={4} height={2} fill="#8EE6A2" />
      <rect x={4} y={8} width={9} height={7} fill="#52C77A" />
      <rect x={6} y={6} width={5} height={2} fill="#8EE6A2" />
      <rect x={19} y={7} width={9} height={8} fill="#58C974" />
      <rect x={22} y={5} width={4} height={2} fill="#8EE6A2" />
      <rect x={9} y={22} width={14} height={15} fill={INK} />
      <rect x={10} y={23} width={12} height={13} fill="#E8896A" />
      <rect x={8} y={20} width={16} height={6} fill={INK} />
      <rect x={9} y={21} width={14} height={4} fill="#F39A7D" />
      <rect x={18} y={25} width={3} height={10} fill="#C96A4D" />
    </svg>
  );
}

function ArcadeCabinet() {
  return (
    <svg viewBox="0 0 44 68" shapeRendering="crispEdges" className="block h-auto w-full">
      <rect x={4} y={0} width={34} height={66} fill={INK} />
      <rect x={6} y={2} width={30} height={62} fill="#8B6CEF" />
      <rect x={6} y={2} width={5} height={62} fill="#A78BFA" />
      <rect x={6} y={2} width={30} height={10} fill="#FF6B93" />
      <rect x={10} y={5} width={4} height={4} fill="#FFE66D" />
      <rect x={16} y={5} width={10} height={4} fill="#FFFDF8" />
      <rect x={28} y={5} width={4} height={4} fill="#5EEAD4" />
      <rect x={8} y={15} width={26} height={20} fill={INK} />
      <rect x={11} y={18} width={20} height={14} fill="#1C1633" />
      <g fill="#5EEAD4">
        <rect x={17} y={21} width={8} height={2} />
        <rect x={15} y={23} width={12} height={3} />
        <rect x={17} y={26} width={2} height={2} />
        <rect x={23} y={26} width={2} height={2} />
      </g>
      <rect x={16} y={23} width={2} height={2} fill="#1C1633" />
      <rect x={24} y={23} width={2} height={2} fill="#1C1633" />
      <rect x={4} y={36} width={34} height={6} fill="#C4B5FD" />
      <rect x={4} y={41} width={34} height={2} fill={INK} />
      <rect x={12} y={31} width={2} height={5} fill={INK} />
      <rect x={10} y={28} width={6} height={4} fill="#FF6B93" />
      <rect x={22} y={34} width={3} height={3} fill="#FFD43B" />
      <rect x={27} y={34} width={3} height={3} fill="#5EEAD4" />
      <rect x={10} y={46} width={22} height={14} fill="#6C52C8" />
      <rect x={19} y={49} width={4} height={7} fill={INK} />
      <rect x={20} y={50} width={2} height={3} fill="#FFD43B" />
    </svg>
  );
}

function GumballMachine() {
  return (
    <svg viewBox="0 0 34 54" shapeRendering="crispEdges" className="block h-auto w-full">
      <rect x={5} y={2} width={24} height={24} fill={INK} />
      <rect x={7} y={4} width={20} height={20} fill="#E8F8FF" />
      <rect x={9} y={15} width={5} height={5} fill="#FF6B93" />
      <rect x={15} y={16} width={5} height={5} fill="#FFD43B" />
      <rect x={21} y={15} width={4} height={5} fill="#5EEAD4" />
      <rect x={11} y={11} width={5} height={5} fill="#B794F6" />
      <rect x={17} y={10} width={5} height={6} fill="#FF8A3D" />
      <rect x={8} y={8} width={4} height={4} fill="#5EEAD4" />
      <rect x={8} y={5} width={3} height={6} fill="#FFFFFF" />
      <rect x={7} y={0} width={20} height={4} fill={INK} />
      <rect x={9} y={0} width={16} height={3} fill="#FF6B93" />
      <rect x={7} y={26} width={20} height={26} fill={INK} />
      <rect x={9} y={27} width={16} height={23} fill="#FF6B93" />
      <rect x={19} y={27} width={6} height={23} fill="#E14E78" />
      <rect x={13} y={32} width={8} height={7} fill={INK} />
      <rect x={15} y={34} width={4} height={3} fill="#FFD43B" />
      <rect x={9} y={51} width={16} height={3} fill={INK} />
    </svg>
  );
}

const CLOUD_ROWS = [
  '....WWWW........',
  '..WWWWWWWW..WWWW',
  '.WWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWWWW',
  '.SSSSSSSSSSSSSS.',
];
const CLOUD_COLORS = { W: '#FFFFFF', S: '#D9F3FD' };

function MeadowHill({ dark = false }: { dark?: boolean }) {
  const col = dark ? '#6ECF83' : '#93E39C';
  return (
    <svg viewBox="0 0 80 28" shapeRendering="crispEdges" className="block h-auto w-full">
      <g fill={col}>
        <rect x={24} y={0} width={32} height={2} />
        <rect x={16} y={2} width={48} height={4} />
        <rect x={10} y={6} width={60} height={6} />
        <rect x={4} y={12} width={72} height={8} />
        <rect x={0} y={20} width={80} height={8} />
      </g>
    </svg>
  );
}

const HEART_BANNER = ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'];

export function SceneBackground({ scene }: { scene: SceneId }) {
  if (scene === 'night') {
    return (
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="absolute inset-x-0 top-0"
          style={{
            bottom: 64,
            backgroundColor: '#231E40',
            backgroundImage: 'radial-gradient(#3A3263 1.5px, transparent 1.5px)',
            backgroundSize: '22px 22px',
          }}
        />
        {/* Crisp garland centered on wall (exact 4px pixel units) */}
        <div className="absolute hidden sm:flex inset-x-0 justify-center" style={{ top: 16 }}>
          <FairyLights />
        </div>
        <div className="absolute" style={{ left: '11%', bottom: 108, width: 204 }}>
          <NightWindow />
        </div>
        <div className="absolute hidden md:block" style={{ right: '16%', bottom: 156, width: 84 }}>
          <div className="p-2 rounded-md border-2" style={{ background: '#1A1631', borderColor: '#3B3263' }}>
            <PixelMap rows={['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']} colors={{ R: '#FF6B9D' }} style={{ filter: 'drop-shadow(0 0 6px #FF6B9D)' }} />
          </div>
        </div>
        <div className="absolute hidden lg:block" style={{ right: '31%', bottom: 130, width: 192, filter: 'brightness(0.72) saturate(0.85)' }}>
          <Bookshelf />
        </div>
        <div className="absolute inset-x-0 border-t-2" style={{ bottom: 56, height: 10, background: '#463B73', borderColor: '#161229' }} />
        <div
          className="floor-checker absolute inset-x-0 bottom-0"
          style={{ height: 56, ['--floor-a' as string]: '#2F2856', ['--floor-b' as string]: '#393063' }}
        />
      </div>
    );
  }

  if (scene === 'meadow') {
    return (
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute inset-x-0 top-0" style={{ bottom: 64, background: 'linear-gradient(180deg, #7CC8FF 0%, #A9DDFF 45%, #D7EEFF 100%)' }} />
        <PixelMap
          rows={['..YYY..', '.YYYYY.', 'YYYYYYY', 'YYYYYYY', '.YYYYY.', '..YYY..']}
          colors={{ Y: '#FFE066' }}
          className="absolute"
          style={{ left: '12%', top: 24, width: 56, height: 48 }}
        />
        <div className="absolute animate-cloud" style={{ left: '28%', top: 24, width: 128 }}>
          <PixelMap rows={CLOUD_ROWS} colors={CLOUD_COLORS} />
        </div>
        <div className="absolute animate-cloud hidden sm:block" style={{ left: '64%', top: 38, width: 160, animationDelay: '-5s' }}>
          <PixelMap rows={CLOUD_ROWS} colors={CLOUD_COLORS} />
        </div>
        <div className="absolute" style={{ left: '-3%', bottom: 50, width: 320 }}>
          <MeadowHill />
        </div>
        <div className="absolute" style={{ left: '24%', bottom: 50, width: 320 }}>
          <MeadowHill dark />
        </div>
        <div className="absolute hidden md:block" style={{ left: '58%', bottom: 50, width: 320 }}>
          <MeadowHill />
        </div>
        {/* Picket fence (from the Mochi meadow) */}
        <div className="absolute inset-x-0" style={{ bottom: 60, height: 40 }}>
          <div
            className="absolute inset-0"
            style={{ backgroundImage: 'repeating-linear-gradient(90deg, #FFF6E8 0px, #FFF6E8 12px, transparent 12px, transparent 36px)', clipPath: 'polygon(0 12%, 100% 12%, 100% 100%, 0 100%)' }}
          />
          <div className="absolute inset-x-0" style={{ top: 10, height: 6, background: '#F3E2C8', borderTop: '2px solid #E2CBA6' }} />
          <div className="absolute inset-x-0" style={{ top: 26, height: 6, background: '#F3E2C8', borderTop: '2px solid #E2CBA6' }} />
        </div>
        <div
          className="absolute inset-x-0 bottom-0"
          style={{
            height: 64,
            backgroundColor: '#84D98B',
            backgroundImage: 'repeating-linear-gradient(90deg, #7AD182 0px, #7AD182 4px, transparent 4px, transparent 16px)',
          }}
        />
        {[
          { left: '6%', b: 14, c: '#FFFFFF' },
          { left: '21%', b: 30, c: '#FF6B93' },
          { left: '47%', b: 10, c: '#FFD43B' },
          { left: '68%', b: 26, c: '#FFFFFF' },
          { left: '88%', b: 18, c: '#FF6B93' },
        ].map((fl, i) => (
          <div key={i} className="absolute" style={{ left: fl.left, bottom: fl.b }}>
            <svg viewBox="0 0 8 8" shapeRendering="crispEdges" width={24} height={24}>
              <rect x={3} y={4} width={2} height={4} fill="#3D9E55" />
              <rect x={1} y={1} width={6} height={4} fill={fl.c} />
              <rect x={3} y={0} width={2} height={5} fill={fl.c} />
              <rect x={3} y={2} width={2} height={2} fill="#FFD43B" />
            </svg>
          </div>
        ))}
      </div>
    );
  }

  if (scene === 'arcade') {
    return (
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="absolute inset-x-0 top-0"
          style={{
            bottom: 64,
            backgroundColor: '#FFE0EC',
            backgroundImage: 'radial-gradient(#FFC2DA 2px, transparent 2px)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="absolute top-3 inset-x-0 flex justify-around px-6">
          {['#FF6B93', '#FFD43B', '#5EEAD4', '#B794F6', '#FF8A3D', '#5EEAD4', '#FFD43B', '#FF6B93'].map((c, i) => (
            <svg key={i} width={24} height={28} viewBox="0 0 6 7" shapeRendering="crispEdges">
              <rect x={0} y={0} width={6} height={1} fill={INK} />
              <rect x={0} y={1} width={6} height={2} fill={c} />
              <rect x={1} y={3} width={4} height={2} fill={c} />
              <rect x={2} y={5} width={2} height={2} fill={c} />
            </svg>
          ))}
        </div>
        <div className="absolute hidden sm:block" style={{ left: '8%', bottom: 56, width: 132 }}>
          <ArcadeCabinet />
        </div>
        <div className="absolute" style={{ right: '7%', bottom: 56, width: 102 }}>
          <GumballMachine />
        </div>
        <div className="absolute inset-x-0 border-t-2" style={{ bottom: 56, height: 10, background: '#F2AECB', borderColor: INK }} />
        <div
          className="floor-checker absolute inset-x-0 bottom-0"
          style={{ height: 56, ['--floor-a' as string]: '#B49AF5', ['--floor-b' as string]: '#C5AEFC' }}
        />
      </div>
    );
  }

  // Default: Sunlit Studio ('lab')
  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
      <div
        className="absolute inset-x-0 top-0"
        style={{
          bottom: 64,
          backgroundColor: '#FCEFE0',
          backgroundImage: 'repeating-linear-gradient(90deg, rgba(214,155,106,0.13) 0px, rgba(214,155,106,0.13) 6px, transparent 6px, transparent 28px)',
        }}
      />
      <div className="absolute" style={{ left: '12%', bottom: 118, width: 204 }}>
        <DayWindow />
      </div>
      <div className="absolute hidden sm:block" style={{ left: '47%', bottom: 164, width: 72, transform: 'rotate(-3deg)' }}>
        <div className="border-2 p-2.5 rounded-sm shadow-[3px_3px_0_rgba(42,36,51,0.18)]" style={{ background: '#FFFDF8', borderColor: INK }}>
          <PixelMap rows={HEART_BANNER} colors={{ R: '#FF6B93' }} />
        </div>
      </div>
      <div className="absolute hidden md:block" style={{ left: '56%', bottom: 174, width: 66, transform: 'rotate(2deg)' }}>
        <div className="border-2 p-2 rounded-sm" style={{ background: '#2E2940', borderColor: INK }}>
          <svg viewBox="0 0 20 16" shapeRendering="crispEdges" className="w-full h-auto">
            <path d="M5 3L1 8l4 5M15 3l4 5-4 5" stroke="#5EEAD4" strokeWidth={2} fill="none" />
            <rect x={9} y={2} width={2} height={12} fill="#FF6B93" />
          </svg>
        </div>
      </div>
      <div className="absolute hidden lg:block" style={{ right: '9%', bottom: 128, width: 192 }}>
        <Bookshelf />
      </div>
      <div className="absolute hidden sm:block" style={{ left: '2.5%', bottom: 52, width: 96 }}>
        <PottedPlant />
      </div>
      <div className="absolute inset-x-0 border-t-2" style={{ bottom: 56, height: 10, background: '#F2D5B5', borderColor: '#C98B5B' }} />
      <div
        className="floor-checker absolute inset-x-0 bottom-0"
        style={{ height: 56, ['--floor-a' as string]: '#F2D0A6', ['--floor-b' as string]: '#E8C191' }}
      />
    </div>
  );
}
