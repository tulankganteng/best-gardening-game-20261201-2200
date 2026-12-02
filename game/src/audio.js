// Sunpatch Garden — sounds: tiny WebAudio synth blips, no audio files.
// All sounds are generated with oscillators, so the game needs no assets.

let ctx = null;

function audio(state) {
  if (state.muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(state, freq, dur, type = 'sine', vol = 0.12, when = 0) {
  const ac = audio(state);
  if (!ac) return;
  try {
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

export function sfxPlant(state) {
  tone(state, 520, 0.12, 'triangle', 0.12);
  tone(state, 780, 0.14, 'triangle', 0.1, 0.07);
}

export function sfxWater(state) {
  tone(state, 900, 0.25, 'sine', 0.07);
  tone(state, 620, 0.3, 'sine', 0.06, 0.08);
  tone(state, 420, 0.3, 'sine', 0.05, 0.16);
}

export function sfxHarvest(state) {
  tone(state, 660, 0.12, 'triangle', 0.12);
  tone(state, 880, 0.12, 'triangle', 0.12, 0.08);
  tone(state, 1320, 0.2, 'triangle', 0.1, 0.16);
}

export function sfxCoin(state) {
  tone(state, 1180, 0.1, 'square', 0.05);
  tone(state, 1560, 0.18, 'square', 0.05, 0.08);
}

export function sfxError(state) {
  tone(state, 180, 0.15, 'sawtooth', 0.05);
}
