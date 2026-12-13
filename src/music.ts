// A small modal synthesizer. Inharmonic partials have individual decay times,
// so a suspended gong rings on after its brighter overtones have died away.
class Ensemble {
  private mix: GainNode
  private noise: AudioBuffer
  private output: GainNode
  private room: GainNode
  private backdrop: BiquadFilterNode
  private beat = 0
  private next = 0
  private pitches = [196, 222, 259, 294, 338, 392, 444, 518, 588, 676]
  constructor(private ctx: AudioContext) {
    this.mix = ctx.createGain()
    this.mix.gain.value = 0.55
    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.value = -18
    compressor.ratio.value = 5
    this.output = ctx.createGain()
    this.mix.connect(compressor).connect(this.output).connect(ctx.destination)
    const echo = ctx.createConvolver()
    const n = ctx.sampleRate * 2
    const response = ctx.createBuffer(2, n, ctx.sampleRate)
    this.noise = ctx.createBuffer(1, n, ctx.sampleRate)
    const noise = this.noise.getChannelData(0)
    const l = response.getChannelData(0),
      r = response.getChannelData(1)
    for (let i = 0; i < n; i++) {
      noise[i] = 2 * Math.random() - 1
      const decay = (1 - i / n) ** 4
      l[i] = noise[i] * decay
      r[i] = (2 * Math.random() - 1) * decay
    }
    echo.buffer = response
    this.room = ctx.createGain()
    this.room.gain.value = .39
    this.mix.connect(echo).connect(this.room).connect(compressor)
    // Palm rustle. A slow filter sweep keeps the loop from feeling metronomic.
    const air = ctx.createBufferSource()
    air.buffer = this.noise
    air.loop = true
    this.backdrop = ctx.createBiquadFilter()
    this.backdrop.type = 'bandpass'
    this.backdrop.frequency.value = 570
    const breeze = ctx.createOscillator()
    breeze.frequency.value = .137
    const range = ctx.createGain()
    range.gain.value = 215
    breeze.connect(range).connect(this.backdrop.frequency)
    const level = ctx.createGain()
    level.gain.value = .047
    air.connect(this.backdrop).connect(level).connect(this.mix)
    breeze.start()
    air.start()
  }
  mute(muted: boolean) {
    this.output.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, .009)
  }
  view(backstage: boolean) {
    const t = this.ctx.currentTime
    this.room.gain.setTargetAtTime(backstage ? .19 : .39, t, .16)
    this.backdrop.frequency.setTargetAtTime(backstage ? 950 : 570, t, .3)
  }
  private envelope(start: number, attack: number, gain: number, duration: number, pan = 0) {
    const env = this.ctx.createGain()
    const a = env.gain
    a.setValueAtTime(0, start)
    a.linearRampToValueAtTime(gain, start + attack)
    a.exponentialRampToValueAtTime(0.00003, start + duration)
    if (pan) {
      const stereo = this.ctx.createStereoPanner()
      stereo.pan.value = pan
      env.connect(stereo).connect(this.mix)
    } else env.connect(this.mix)
    return env
  }
  private tone(start: number, pitch: number, volume: number, duration: number, attack = 0.004, bend = 1, pan = 0) {
    const src = this.ctx.createOscillator()
    src.frequency.setValueAtTime(pitch * bend, start)
    src.frequency.exponentialRampToValueAtTime(pitch, start + 0.09)
    src.connect(this.envelope(start, attack, volume, duration, pan))
    src.start(start)
    src.stop(start + duration + 0.02)
    return src
  }
  private air(t: number, cut: number, v: number, len: number, attack: number) {
    const src = this.ctx.createBufferSource()
    src.buffer = this.noise
    src.loop = true
    const low = this.ctx.createBiquadFilter()
    low.type = 'lowpass'
    low.frequency.value = cut
    src.connect(low).connect(this.envelope(t, attack, v, len))
    src.start(t, Math.random())
    src.stop(t + len)
  }
  private gong(t: number, force: number) {
    const ratios = [1, 1.009, 1.53, 1.92, 2.68, 2.71, 3.91, 5.41, 7.05, 9.33]
    ratios.forEach((r, i) =>
      this.tone(t, r * 73, (force * 0.37) / (1 + i * 0.45), 7 / (1 + i * 0.23), i > 5 ? 0.004 : 0.036, 1.027),
    )
    this.air(t, 360, 0.5 * force, 0.39, 0.003)
  }
  private gamelan(t: number, n: number, strength: number) {
    const pitch = this.pitches[n]
    ;[1, 1.004, 2.56, 3.03, 4.42, 6.7].forEach((r, i) => {
      this.tone(t, pitch * r, (strength * 0.105) / (1 + i * 0.95), 2.7 / (1 + i * 0.66))
    })
  }
  private gendang(t: number, high: boolean, force: number) {
    const f = high ? 202 : 106
    this.tone(t, f, 0.21 * force, 0.44, 0.003, 1.93)
    this.tone(t, f * 1.54, 0.086 * force, 0.32, 0.003, 1.64)
    this.air(t, high ? 3500 : 950, 0.15 * force, 0.125, 0.002)
  }
  private serunai(t: number, index: number) {
    const note = this.pitches[index]
    const vibrato = this.ctx.createOscillator()
    vibrato.frequency.value = 5.3
    const intensity = this.ctx.createGain()
    intensity.gain.value = 16
    vibrato.connect(intensity)
    for (let i = 1; i <= 6; i++) {
      const reed = this.tone(t, note * i, 0.026 / (i * 0.79), 2.4, 0.22, 0.933)
      reed.frequency.setTargetAtTime(this.pitches[index - 1] * i, t + 0.43, 0.046)
      reed.frequency.setTargetAtTime(note * i, t + 0.62, 0.023)
      intensity.connect(reed.detune)
    }
    vibrato.start(t)
    vibrato.stop(t + 2.5)
  }
  schedule(motion: number) {
    const now = this.ctx.currentTime
    if (now > this.next) this.next = now + 0.01
    while (this.next < now + 0.12) {
      const t = this.next,
        beat = this.beat++,
        slot = beat % 16
      const melody = [0, 2, 3, 2, 5, 4, 2, 1, 0, 3, 4, 2, 6, 5, 3, 2]
      const pitch = melody[(beat >> 1) % melody.length]
      if (beat % 16 === 5 && motion < .16) {
        const side = beat % 32 === 5 ? -.8 : .7
        for (let i = 0; i < 3; i++)
          this.tone(t + i * .074, 3090 + 70 * i, .006, .093, .017, .89, side)
      }
      if (beat % 32 === 0) this.gong(t, 0.32)
      if (beat % 2 === 0) this.gamelan(t, pitch, slot % 4 === 0 ? 0.92 : 0.57)
      if (slot === 0 || slot === 6 || slot === 10 || slot === 13) this.gendang(t, slot === 10, 0.6)
      if (beat % 32 === 8 || beat % 32 === 20) this.serunai(t, slot === 8 ? 6 : 5)
      if (motion > 0.12 && beat % 2 === 1) this.gamelan(t, Math.min(9, pitch + 3), motion * 0.78)
      if (motion > 0.38 && beat % 4 !== 0) this.gendang(t, true, motion)
      this.next += 0.258 - 0.103 * motion
    }
  }
  strike(x: number) {
    const now = this.ctx.currentTime
    const pan = (x - .5) * 1.5
    // The bamboo pin clicks just before the drum answers it.
    this.tone(now, 790, .096, .096, .001, 1.35, pan)
    this.tone(now + .012, 1320, .047, .072, .001, 1.24, pan)
    this.gendang(now, true, 1)
    this.gamelan(now + 0.038, 7, 0.78)
  }
  thunder() {
    const t = this.ctx.currentTime
    this.gong(t, 1.42)
    this.air(t, 2800, 0.63, 0.26, 0.002)
    this.air(t + 0.08, 220, 3.5, 3.8, 0.08)
    this.air(t + 0.25, 620, 0.62, 1.4, 0.016)
    this.tone(t + 0.1, 42, 0.32, 3, 0.1, 2.38)
    this.air(t + 0.64, 140, 3.7, 3.1, 0.24)
  }
}

export class Score {
  private ctx?: AudioContext
  private ensemble?: Ensemble
  private muted = false
  private backstage = false
  enabled = false
  private lastHit = -1000
  constructor(private onChange: (playing: boolean) => void) {}
  toggle() {
    if (this.enabled) {
      this.enabled = false
      this.muted = true
      this.onChange(false)
      this.ensemble?.mute(true)
    } else {
      this.muted = false
      this.play()
    }
  }
  play() {
    if (this.muted || this.enabled) return
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.ensemble = new Ensemble(this.ctx)
    }
    this.ensemble?.mute(false)
    this.ensemble?.view(this.backstage)
    void this.ctx.resume()
    this.enabled = true
    this.onChange(true)
  }
  view(back: boolean) {
    this.backstage = back
    this.ensemble?.view(back)
  }
  beat(speed: number) {
    if (this.enabled) this.ensemble?.schedule(speed)
  }
  strike(x = .5) {
    if (this.enabled && performance.now() - this.lastHit > 175) {
      this.lastHit = performance.now()
      this.ensemble?.strike(x)
    }
  }
  thunder() {
    if (this.enabled) this.ensemble?.thunder()
  }
}
