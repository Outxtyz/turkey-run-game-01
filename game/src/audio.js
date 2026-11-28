// Turkey Trot — every sound is synthesized with WebAudio, so the game
// ships no audio files and still gobbles, boings and stings.
export function createSoundBank() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.5, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(c.currentTime + dur);
  }

  function noise(dur, vol, low) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low || 800;
    const gain = c.createGain();
    gain.gain.value = vol || 0.5;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    jump() { tone(320, 0.16, 'square', 0.25, 640); },
    doubleJump() { tone(420, 0.14, 'square', 0.22, 840); },
    dash() { noise(0.18, 0.4, 2400); tone(180, 0.18, 'sawtooth', 0.2, 90); },
    pickup() { tone(880, 0.08, 'sine', 0.4); setTimeout(() => tone(1320, 0.1, 'sine', 0.35), 60); },
    gold() { tone(660, 0.1, 'triangle', 0.4); setTimeout(() => tone(990, 0.1, 'triangle', 0.4), 70); setTimeout(() => tone(1320, 0.16, 'triangle', 0.4), 140); },
    hit() { noise(0.25, 0.6, 500); tone(140, 0.3, 'sawtooth', 0.4, 60); },
    gobble() {
      const c = ensure();
      if (!c || muted) return;
      [0, 90, 180, 300].forEach((t, i) => {
        setTimeout(() => tone(i === 3 ? 520 : 380, 0.09, 'square', 0.3, 240), t);
      });
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.4), i * 130));
    },
    // A short two-note chirp when the turkey clears a stage boundary.
    stageClear() { tone(740, 0.1, 'triangle', 0.35); setTimeout(() => tone(988, 0.14, 'triangle', 0.35), 90); },
    lose() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sawtooth', 0.25), i * 160));
    },
    click() { tone(600, 0.05, 'sine', 0.25); },
  };
}
