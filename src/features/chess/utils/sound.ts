// Web Audio API synthesizer for crisp chess board feedback (no external audio assets needed)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type ChessSoundType = 'move' | 'capture' | 'check' | 'castle' | 'promote' | 'gameEnd' | 'tacticRight' | 'tacticWrong';

export function playChessSound(type: ChessSoundType, enabled = true): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    endFreq: number,
    duration: number,
    gainVal: number,
    wave: OscillatorType = 'triangle',
    delay = 0
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + delay);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + delay + duration);

    gain.gain.setValueAtTime(gainVal, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + duration);
  };

  switch (type) {
    case 'move':
      playTone(220, 95, 0.055, 0.16, 'triangle');
      break;
    case 'capture':
      playTone(300, 75, 0.085, 0.24, 'sawtooth');
      playTone(150, 60, 0.09, 0.18, 'triangle');
      break;
    case 'castle':
      playTone(210, 100, 0.05, 0.15, 'triangle', 0);
      playTone(240, 110, 0.055, 0.15, 'triangle', 0.07);
      break;
    case 'check':
      playTone(540, 440, 0.08, 0.16, 'sine', 0);
      playTone(680, 520, 0.12, 0.16, 'sine', 0.07);
      break;
    case 'promote':
      playTone(392, 523, 0.09, 0.15, 'triangle', 0);
      playTone(523, 659, 0.14, 0.15, 'triangle', 0.08);
      break;
    case 'gameEnd':
      playTone(330, 330, 0.14, 0.14, 'sine', 0);
      playTone(261.6, 261.6, 0.24, 0.14, 'sine', 0.12);
      break;
    case 'tacticRight':
      playTone(440, 554, 0.09, 0.14, 'sine', 0);
      playTone(554, 659, 0.14, 0.14, 'sine', 0.08);
      break;
    case 'tacticWrong':
      playTone(220, 165, 0.16, 0.16, 'sawtooth', 0);
      break;
  }
}
