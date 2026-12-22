// Synthesized Web Audio API glass-bell & console chime palette (no external audio assets)

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

function getContext(): AudioContext | null {
  if (!soundEnabled) return null;
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      audioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0,
  endFreq?: number
): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  hover(): void {
    playTone(1046, 0.055, 'sine', 0.03, 0, 1220);
  },

  click(): void {
    playTone(698, 0.075, 'triangle', 0.055, 0, 880);
  },

  openChannel(): void {
    playTone(523.25, 0.16, 'sine', 0.055, 0);
    playTone(659.25, 0.18, 'sine', 0.05, 0.05);
    playTone(1046.5, 0.28, 'sine', 0.04, 0.11);
  },

  back(): void {
    playTone(587.33, 0.12, 'sine', 0.05, 0, 440);
  },

  startGame(): void {
    playTone(523.25, 0.14, 'triangle', 0.06, 0);
    playTone(783.99, 0.18, 'sine', 0.055, 0.07);
    playTone(1046.5, 0.28, 'sine', 0.05, 0.14);
  },

  flip(): void {
    playTone(540, 0.07, 'sine', 0.045, 0, 760);
  },

  match(): void {
    playTone(659.25, 0.16, 'sine', 0.06, 0);
    playTone(987.77, 0.24, 'sine', 0.055, 0.08);
  },

  correct(): void {
    playTone(587.33, 0.12, 'sine', 0.06, 0);
    playTone(880, 0.2, 'sine', 0.06, 0.065);
  },

  wrong(): void {
    playTone(260, 0.14, 'triangle', 0.06, 0, 196);
    playTone(196, 0.2, 'triangle', 0.05, 0.09, 155);
  },

  ready(): void {
    playTone(440, 0.1, 'sine', 0.045, 0);
  },

  go(): void {
    playTone(880, 0.12, 'triangle', 0.07, 0);
    playTone(1318.5, 0.22, 'sine', 0.06, 0.05);
  },

  falseStart(): void {
    playTone(220, 0.22, 'sawtooth', 0.04, 0, 140);
  },

  echoNote(index: number): void {
    const notes = [392.0, 523.25, 659.25, 783.99]; // G4 C5 E5 G5 pentatonic glass chime
    const freq = notes[index % notes.length];
    playTone(freq, 0.34, 'sine', 0.08, 0);
    playTone(freq * 2, 0.22, 'sine', 0.025, 0.01);
  },

  win(): void {
    playTone(523.25, 0.22, 'sine', 0.06, 0);
    playTone(659.25, 0.22, 'sine', 0.06, 0.09);
    playTone(783.99, 0.24, 'sine', 0.06, 0.18);
    playTone(1046.5, 0.42, 'sine', 0.065, 0.27);
  },

  newBest(): void {
    playTone(523.25, 0.18, 'triangle', 0.055, 0);
    playTone(659.25, 0.18, 'triangle', 0.055, 0.07);
    playTone(783.99, 0.18, 'triangle', 0.055, 0.14);
    playTone(1046.5, 0.22, 'sine', 0.065, 0.21);
    playTone(1318.5, 0.48, 'sine', 0.06, 0.3);
  },
};
