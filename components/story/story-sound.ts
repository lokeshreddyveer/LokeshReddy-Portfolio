// Quiet sound made on the spot: footsteps, engines, wind and keys. Nothing is downloaded,
// and nothing plays until the reader turns it on.

export type Noise = "walk" | "ride" | "fly" | "type" | "quiet";

export function startSound() {
  const audio = new AudioContext();
  const out = audio.createGain();
  out.gain.value = 0.5;
  out.connect(audio.destination);

  const hiss = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const samples = hiss.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  /** Filtered noise that loops, silent until asked for. */
  const bed = (type: BiquadFilterType, pitch: number) => {
    const source = audio.createBufferSource();
    source.buffer = hiss;
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = pitch;
    const level = audio.createGain();
    level.gain.value = 0;
    source.connect(filter).connect(level).connect(out);
    source.start();
    return level;
  };
  const wind = bed("lowpass", 700);
  const road = bed("lowpass", 180);

  const tap = (type: BiquadFilterType, pitch: number, volume: number, length: number) => {
    const source = audio.createBufferSource();
    source.buffer = hiss;
    const filter = audio.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = pitch;
    const level = audio.createGain();
    level.gain.setValueAtTime(volume, audio.currentTime);
    level.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
    source.connect(filter).connect(level).connect(out);
    source.start(0, Math.random() * 0.8, length);
  };

  let now: Noise = "quiet";
  let timer = 0;
  const beat = () => {
    if (now === "walk") tap("lowpass", 420, 0.3, 0.09);
    else if (now === "type" && Math.random() > 0.3) tap("highpass", 2600, 0.07, 0.03);
    timer = window.setTimeout(beat, now === "walk" ? 360 : 90 + Math.random() * 90);
  };
  beat();

  return {
    /** three rising notes for a good moment */
    cheer() {
      [523, 659, 784].forEach((pitch, i) => {
        const note = audio.createOscillator();
        const level = audio.createGain();
        const at = audio.currentTime + i * 0.11;
        note.type = "triangle";
        note.frequency.value = pitch;
        level.gain.setValueAtTime(0.14, at);
        level.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
        note.connect(level).connect(out);
        note.start(at);
        note.stop(at + 0.32);
      });
    },
    set(next: Noise) {
      if (next === now) return;
      now = next;
      wind.gain.setTargetAtTime(next === "fly" ? 0.22 : 0, audio.currentTime, 0.25);
      road.gain.setTargetAtTime(next === "ride" ? 0.3 : 0, audio.currentTime, 0.2);
    },
    stop() {
      clearTimeout(timer);
      void audio.close();
    },
  };
}
