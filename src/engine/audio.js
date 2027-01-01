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
    this.samples = new Map();
    this.next = 0;
  }

  unlock() {
    if (!this.enabled) return;
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
        this.samples.clear();
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.bus = this.ctx.createDynamicsCompressor();
        this.bus.threshold.value = -12;
        this.bus.connect(this.ctx.destination);
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    } catch {}
  }

  async loadSample(name) {
    try {
      const fart = name === 'raspberry' || name === 'sputter';
      const response = await fetch((fart ? '/src/media/' : '/src/media/sfx/') + name + '.mp3');
      if (!response.ok) return;
      const buffer = await this.ctx.decodeAudioData(await response.arrayBuffer());
      const data = buffer.getChannelData(0);
      let sum = 0, peak = 0, active = 0;
      for (const value of data) {
        peak = Math.max(peak, Math.abs(value));
        if (Math.abs(value) > .002) { sum += value * value; active++; }
      }
      const rms = Math.sqrt(sum / Math.max(1, active));
      return {buffer, volume: Math.min(4, (fart ? .075 : .28) / Math.max(.001,peak), (fart ? .014 : .065) / Math.max(.001,rms))};
    } catch {}
  }

  sample(name) {
    if (!this.samples.has(name)) this.samples.set(name, this.loadSample(name).then(sample => {
      if (!sample) this.samples.delete(name);
      return sample;
    }));
    return this.samples.get(name);
  }

  preload(items) {
    if (!this.ctx) return;
    for (const {sound} of items) {
      for (const name of sound === 'fart' ? ['raspberry','sputter'] : [sound]) this.sample(name);
    }
  }

  async play(type = 'pop') {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx || !this.bus) return;
    const name = type === 'fart' ? ['raspberry','sputter'][this.next++ % 2] : type;
    const sample = Object.hasOwn(tones,name) ? null : await this.sample(name);
    if (!this.enabled) return;
    const t = this.ctx.currentTime;
    const gain = this.ctx.createGain();
    let source, stopAt;
    if (sample) {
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
      gain.gain.exponentialRampToValueAtTime(.20, t + .008);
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
