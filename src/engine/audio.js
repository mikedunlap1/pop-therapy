const tones = {
  pop: [480, 155, .095, 'sine'],
  squeak: [980, 390, .12, 'triangle'],
  clink: [1250, 650, .13, 'sine'],
  bark: [230, 80, .13, 'triangle'],
  miss: [255, 130, .11, 'triangle'],
  wave: [470, 910, .17, 'sine']
};

export class Sound {
  constructor(enabled = true) {
    this.enabled = enabled;
    this.samples = [];
    this.next = 0;
  }

  unlock() {
    if (!this.enabled) return;
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.bus = this.ctx.createDynamicsCompressor();
        this.bus.threshold.value = -18;
        this.bus.connect(this.ctx.destination);
        for (const name of ['raspberry', 'sputter']) this.loadSample(name);
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    } catch {}
  }

  async loadSample(name) {
    try {
      const response = await fetch('/src/media/' + name + '.mp3');
      if (!response.ok) return;
      const buffer = await this.ctx.decodeAudioData(await response.arrayBuffer());
      const data = buffer.getChannelData(0);
      let sum = 0;
      for (const value of data) sum += value * value;
      const rms = Math.sqrt(sum / data.length);
      this.samples.push({buffer, volume: Math.min(.35, .020 / Math.max(.001, rms))});
    } catch {}
  }

  play(type = 'pop') {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx || !this.bus) return;
    const t = this.ctx.currentTime;
    const gain = this.ctx.createGain();
    let source, stopAt;
    if (type === 'fart' && this.samples.length) {
      const sample = this.samples[this.next++ % this.samples.length];
      source = this.ctx.createBufferSource();
      source.buffer = sample.buffer;
      gain.gain.value = sample.volume;
    } else {
      const [high, low, duration, wave] = tones[type] || tones.pop;
      source = this.ctx.createOscillator();
      source.type = wave;
      source.frequency.setValueAtTime(high, t);
      source.frequency.exponentialRampToValueAtTime(low, t + duration);
      gain.gain.setValueAtTime(.001, t);
      gain.gain.exponentialRampToValueAtTime(.15, t + .008);
      gain.gain.exponentialRampToValueAtTime(.001, t + duration);
      stopAt = t + duration + .01;
    }
    source.connect(gain);
    gain.connect(this.bus);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start(t);
    if (stopAt) source.stop(stopAt);
  }
}
