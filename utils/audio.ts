export class Synthesizer {
  ctx: AudioContext | null = null;
  masterGain: GainNode | null = null;

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3; // Louder for kids
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn("AudioContext not supported");
    }
  }

  resume() {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq: number, duration: number = 0.2) {
    if (!this.ctx || !this.masterGain) this.init();
    if (!this.ctx) return;

    this.resume();

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    // Use Triangle wave for a "chiptune/flute" toy sound
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    // Envelope: Quick attack, smooth release
    env.gain.setValueAtTime(0, this.ctx.currentTime);
    env.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 0.02);
    env.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(env);
    env.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }
}

export const synth = new Synthesizer();

// Helper to map grid coordinates to a C Major Pentatonic Scale
export const getNoteFromPosition = (x: number, y: number) => {
  // C Major Pentatonic: C, D, E, G, A
  const scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
  const index = Math.abs(Math.floor(x + y)) % scale.length;
  return scale[index];
};