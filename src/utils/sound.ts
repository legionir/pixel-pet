type SfxName = 'click' | 'boop' | 'happy' | 'love' | 'sad' | 'type' | 'work' | 'eat' | 'sleep' | 'save' | 'pop';

let ctx: AudioContext | null = null;
let muted = false;

export function setSoundMuted(m: boolean) {
  muted = m;
}

export function isSoundMuted() {
  return muted;
}

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, offset: number, dur: number, type: OscillatorType = 'square', vol = 0.04, slideTo?: number) {
  const ac = getCtx();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + offset;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // ignore audio errors
  }
}

export function playSfx(name: SfxName) {
  switch (name) {
    case 'click':
      tone(720, 0, 0.045, 'square', 0.028, 920);
      break;
    case 'pop':
      tone(480, 0, 0.08, 'triangle', 0.06, 900);
      break;
    case 'boop':
      tone(580, 0, 0.09, 'square', 0.035, 920);
      tone(980, 0.07, 0.12, 'triangle', 0.05, 1320);
      break;
    case 'happy':
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.065, 0.11, 'square', 0.035));
      break;
    case 'love':
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) => tone(f, i * 0.075, 0.16, 'triangle', 0.06));
      break;
    case 'sad':
      tone(392, 0, 0.18, 'triangle', 0.055, 349);
      tone(330, 0.18, 0.3, 'triangle', 0.05, 247);
      break;
    case 'type':
      tone(1100 + Math.random() * 600, 0, 0.025, 'square', 0.022);
      break;
    case 'work':
      tone(210, 0, 0.06, 'square', 0.045, 120);
      tone(620, 0.03, 0.05, 'square', 0.03);
      break;
    case 'eat':
      tone(480, 0, 0.05, 'square', 0.04, 340);
      tone(560, 0.08, 0.05, 'square', 0.04, 420);
      break;
    case 'sleep':
      tone(523, 0, 0.3, 'sine', 0.06, 440);
      tone(392, 0.26, 0.45, 'sine', 0.05, 330);
      break;
    case 'save':
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.05, 0.14, 'square', 0.03));
      break;
  }
}

export function playActionSfx(actionId: string) {
  switch (actionId) {
    case 'happy':
    case 'dance':
    case 'play':
      playSfx('happy');
      break;
    case 'love':
    case 'wave':
      playSfx('love');
      break;
    case 'sad':
    case 'grumpy':
      playSfx('sad');
      break;
    case 'typing':
      playSfx('type');
      break;
    case 'working':
      playSfx('work');
      break;
    case 'eat':
      playSfx('eat');
      break;
    case 'sleep':
      playSfx('sleep');
      break;
    case 'walk':
    case 'run':
      playSfx('pop');
      break;
    default:
      playSfx('boop');
  }
}
