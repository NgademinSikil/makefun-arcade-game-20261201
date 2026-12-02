// NOVA HARVEST — synthesised sound. Every effect is a WebAudio
// oscillator built in code: no audio files, no network, nothing to load.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      context = new AudioContextClass();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone({ frequency, endFrequency, duration, type, volume, delay }) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const startAt = ctx.currentTime + (delay || 0);
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type || 'square';
    oscillator.frequency.setValueAtTime(frequency, startAt);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startAt + duration);
    gain.gain.setValueAtTime(volume || 0.08, startAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  }

  return {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    shoot() {
      tone({ frequency: 880, endFrequency: 320, duration: 0.09, type: 'square', volume: 0.045 });
    },
    collect(combo) {
      const base = 520 + Math.min(combo, 8) * 60;
      tone({ frequency: base, endFrequency: base * 1.6, duration: 0.12, type: 'sine', volume: 0.09 });
    },
    wispDown() {
      tone({ frequency: 220, endFrequency: 55, duration: 0.28, type: 'sawtooth', volume: 0.09 });
      tone({ frequency: 440, endFrequency: 110, duration: 0.18, type: 'triangle', volume: 0.06, delay: 0.02 });
    },
    nearMiss() {
      tone({ frequency: 1200, endFrequency: 1800, duration: 0.08, type: 'sine', volume: 0.05 });
    },
    playerHit() {
      tone({ frequency: 160, endFrequency: 40, duration: 0.4, type: 'sawtooth', volume: 0.14 });
    },
    waveStart() {
      tone({ frequency: 330, duration: 0.1, type: 'triangle', volume: 0.08 });
      tone({ frequency: 495, duration: 0.12, type: 'triangle', volume: 0.08, delay: 0.1 });
      tone({ frequency: 660, duration: 0.16, type: 'triangle', volume: 0.08, delay: 0.2 });
    },
    waveClear() {
      [523, 659, 784, 1047].forEach((frequency, index) => {
        tone({ frequency, duration: 0.14, type: 'triangle', volume: 0.08, delay: index * 0.09 });
      });
    },
    gameOver() {
      [392, 311, 262, 196].forEach((frequency, index) => {
        tone({ frequency, duration: 0.3, type: 'sawtooth', volume: 0.07, delay: index * 0.22 });
      });
    },
  };
}
