// Small WebAudio voices: cast plip, bite chirp, reel clicks, landing splash.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = .08, slide = 0) {
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}
export const sfx = {
  cast: () => tone(620, .18, 'sine', .05, -380),
  bite: () => { tone(980, .09, 'triangle', .09); setTimeout(() => tone(1240, .12, 'triangle', .09), 90); },
  hook: () => tone(340, .16, 'square', .05, 260),
  snap: () => tone(1500, .22, 'sawtooth', .06, -1300),
  land: () => { tone(220, .3, 'sine', .1, -120); setTimeout(() => tone(880, .25, 'triangle', .07), 140); },
  coin: () => tone(1320, .14, 'triangle', .06, 420),
};
