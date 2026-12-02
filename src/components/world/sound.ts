// Tiny chiptune sound effects with WebAudio. No audio files to load.

const KEY = "world-muted";
let ac: AudioContext | null = null;
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
})();

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  try {
    localStorage.setItem(KEY, m ? "1" : "0");
  } catch {}
}

function audio() {
  if (muted) return null;
  try {
    ac ??= new AudioContext();
    if (ac.state === "suspended") void ac.resume();
    return ac;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = "square", vol = 0.03, delay = 0) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  step: () => tone(95 + Math.random() * 30, 0.05, "triangle", 0.05),
  type: () => tone(520 + Math.random() * 160, 0.03, "square", 0.012),
  open: () => {
    tone(660, 0.07, "square", 0.025);
    tone(990, 0.1, "square", 0.025, 0.07);
  },
  close: () => tone(440, 0.06, "square", 0.02),
};
