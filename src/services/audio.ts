export class AudioService {
  enabled = true;
  private context?: AudioContext;
  unlock() {
    if (!this.enabled) return;
    try { this.context ??= new AudioContext(); void this.context.resume(); } catch { /* Silent mode remains playable. */ }
  }
  play(kind: 'start' | 'level' | 'select' | 'result') {
    if (!this.enabled || !this.context) return;
    const ctx = this.context;
    const notes = kind === 'level' ? [523.25, 659.25, 783.99] : kind === 'start' ? [261.6, 392, 523.25] : kind === 'result' ? [392, 329.6, 261.6] : [659.25];
    notes.forEach((frequency, i) => {
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      const at = ctx.currentTime + i * 0.12;
      osc.type = 'sine'; osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(0.07, at + 0.015); gain.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
      osc.connect(gain); gain.connect(ctx.destination); osc.start(at); osc.stop(at + 0.32);
    });
  }
}
