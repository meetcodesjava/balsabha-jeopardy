let ctx = null;

function getCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (ctx.state === "suspended") {
    ctx.resume();
  }
  return ctx;
}

function tone(freq, duration, { type = "sine", startGain = 0.2, delay = 0 } = {}) {
  const audio = getCtx();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const startTime = audio.currentTime + delay;
  gain.gain.setValueAtTime(startGain, startTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

export function playClick() {
  tone(720, 0.08, { type: "square", startGain: 0.15 });
}

export function playReveal() {
  tone(523, 0.1, { startGain: 0.18 });
  tone(659, 0.12, { startGain: 0.18, delay: 0.08 });
  tone(784, 0.15, { startGain: 0.18, delay: 0.16 });
}

export function playSelect() {
  tone(600, 0.07, { type: "triangle", startGain: 0.15 });
}

export function playCorrect() {
  tone(523, 0.12, { startGain: 0.22 });
  tone(659, 0.12, { startGain: 0.22, delay: 0.1 });
  tone(784, 0.12, { startGain: 0.22, delay: 0.2 });
  tone(1047, 0.25, { startGain: 0.22, delay: 0.3 });
}

export function playWrong() {
  tone(220, 0.25, { type: "sawtooth", startGain: 0.2 });
  tone(160, 0.35, { type: "sawtooth", startGain: 0.2, delay: 0.12 });
}

export function playTick() {
  tone(1000, 0.06, { type: "square", startGain: 0.1 });
}

export function playTimeout() {
  tone(180, 0.3, { type: "sawtooth", startGain: 0.22 });
  tone(140, 0.5, { type: "sawtooth", startGain: 0.22, delay: 0.25 });
}
