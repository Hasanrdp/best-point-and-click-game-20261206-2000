// All of the game's sounds, made with the Web Audio API and nothing else: no
// sound files, no network. A soft click for a step, a chime for a discovery, a
// warm chord when the lamp lights. The context starts on the first gesture,
// so the game never plays before the player has touched it.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const Ctor = window.AudioContext ?? window.webkitAudioContext;
        context = Ctor ? new Ctor() : null;
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(freq, start, length, type, gain) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
    amp.gain.setValueAtTime(0, ctx.currentTime + start);
    amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + length + 0.05);
  }

  return {
    /** Call from any pointer or key gesture so later sounds may play. */
    unlock() {
      ensure();
    },
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    /** A short wooden click: a step, a selected slot, a picked-up object. */
    click() {
      tone(620, 0, 0.09, 'triangle', 0.12);
    },
    /** A two-note chime: the chest opening, the wick found, the telescope's view. */
    chime() {
      tone(523.25, 0, 0.35, 'sine', 0.14);
      tone(783.99, 0.09, 0.5, 'sine', 0.12);
    },
    /** A low thunk: a locked chest, a door that will not open. */
    thunk() {
      tone(140, 0, 0.16, 'square', 0.08);
      tone(90, 0.02, 0.2, 'sine', 0.12);
    },
    /** The warm chord when the lamp lights, and the win. */
    light() {
      tone(261.63, 0, 0.9, 'sine', 0.12);
      tone(329.63, 0.08, 0.9, 'sine', 0.11);
      tone(392.0, 0.16, 1.1, 'sine', 0.11);
      tone(523.25, 0.26, 1.3, 'sine', 0.09);
    },
    /** A soft mew, two notes close together, for Oyen. */
    mew() {
      tone(880, 0, 0.14, 'sine', 0.07);
      tone(1174.66, 0.12, 0.2, 'sine', 0.06);
    },
  };
}
