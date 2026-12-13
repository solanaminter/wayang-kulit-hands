import * as T from 'three'
import { Puppet } from './puppets/rig'
import { scenery, teak, clothTexture } from './scenery'
import kelir from './kelir.glsl?raw'
import atmosphere from './atmosphere.glsl?raw'
import { Backstage } from './backstage'

const clamp = T.MathUtils.clamp
const damp = T.MathUtils.damp

function boltTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1300
  canvas.height = 900
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  const map = new T.CanvasTexture(canvas)
  const redraw = () => {
    c.clearRect(0, 0, 1300, 900)
    const fork = (x: number, y: number, dx: number, n: number, weight: number) => {
      for (let i = 0; i < n; i++) {
        c.beginPath()
        c.moveTo(x, y)
        x += dx + (Math.random() - 0.5) * 41
        y += 4 + Math.random() * 20
        c.lineTo(x, y)
        c.lineWidth = weight * (1 - i / n) * 4 + 0.4
        c.strokeStyle = 'white'
        c.shadowColor = 'white'
        c.shadowBlur = 16
        c.stroke()
        if (weight > 0.16 && Math.random() < 0.094)
          fork(x, y, dx + 35 * (Math.random() - 0.5), Math.ceil(n * 0.5), weight * 0.4)
      }
    }
    fork(660 + Math.random() * 110, -10, -1, 57, 1)
    map.needsUpdate = true
  }
  return { map, redraw }
}

function sparks() {
  // The two final groups burst from the moving pins, in the same draw as the fireflies.
  const geometry = new T.BufferGeometry()
  const seeds = Float32Array.from({ length: (170 + 2 * 34) * 3 }, () => Math.random())
  geometry.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const mat = new T.ShaderMaterial({
    vertexShader: `
      uniform float t;
      uniform float dpi;
      uniform float storm;
      uniform vec2 size;
      uniform vec3 pins[2];
      varying float alpha;
      void main(){
        float a=position.z;
        float h=fract(position.y+t*(.013+a*.034));
        vec2 p=vec2(position.x+.018*sin(4.*h+a*456.+t*.53),h);
        float radius=6.+a*a*22.;
        alpha=sin(h*3.14)*(.6+.4*sin(256.*a+t*3.3));
        if(gl_VertexID>=170){
          vec3 pin=pins[(gl_VertexID-170)/34];
          float life=t-pin.z;
          float angle=position.x*6.283185;
          vec2 kick=vec2(cos(angle),sin(angle)+.48)*(.1+a*.29);
          vec2 delta=kick*life/(1.+life)-vec2(0.,.24*life*life);
          p=pin.xy+delta*min(size.y,size.x*.89)/size;
          alpha=1.-smoothstep(.03,.36+position.y*.55,life);
          radius=10.+16.*a;
        }else{
          p.y+=storm*a*.085;
          alpha+=storm*.76;
        }
        gl_Position=vec4(p*2.-1.,.0,1.);
        gl_PointSize=dpi*radius*step(.01,alpha);
      }`,
    fragmentShader: `
      varying float alpha;
      void main(){
        float r=length(gl_PointCoord-.5);
        float glow=pow(max(0.,1.-r*2.),4.)*.56+1.-smoothstep(.026,.078,r);
        gl_FragColor=vec4(1.,.6,.17,glow*alpha);
      }`,
    uniforms: {
      t: { value: 0 }, dpi: { value: 1 }, storm: { value: 0 },
      size: { value: new T.Vector2() },
      pins: { value: [new T.Vector3(0, 0, -10), new T.Vector3(0, 0, -10)] },
    },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const system = new T.Points(geometry, mat)
  system.frustumCulled = false
  return system
}

export type Quality = 'auto' | 'low' | 'medium' | 'high'

export type Aim = { x: number; y: number; tilt: number; bend: number; active: boolean }
const aim = (): Aim => ({ x: 0, y: 0, tilt: 0, bend: 0, active: false })

export class Theatre {
  private renderer: T.WebGLRenderer
  private dolls = [new Puppet(0), new Puppet(1)]
  private shadows = new T.Scene()
  private camera = new T.OrthographicCamera(0, 1, 0, 1, 0.1, 2000)
  private kelir = new T.Scene()
  private lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 10)
  private target = new T.WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  private motes = sparks()
  private backstage = new Backstage()
  private lightning = boltTexture()
  private width = 0
  private height = 0
  private air = new T.Scene()
  private airMap = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  private panel = {
    atmosphere: { value: this.airMap.texture },
    shadowMap: { value: this.target.texture },
    cloth: { value: clothTexture() },
    bolt: { value: this.lightning.map },
    lands: { value: new T.Texture() },
    border: { value: new T.Texture() },
    time: { value: 0 },
    lamp: { value: new T.Vector2(0.5, 0.5) },
    flame: { value: 1 },
    pixel: { value: new T.Vector2() },
    size: { value: new T.Vector2() },
    backstage: { value: 0 },
    flash: { value: 0 },
    focal: { value: 0 },
    zoom: { value: 1 },
    rise: { value: 0 },
  }
  private timer = 0
  private quality: Quality = 'auto'
  private framing = 0
  private reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  private pin = new T.Vector3()
  private strike = -20
  private swing = 0
  private velocity = 0.04
  private poses = [aim(), aim()]
  private switchTime = 0
  private pressTime = [-10, -10]
  aims = [aim(), aim()]
  speed = 0
  closeup = false
  isBackstage = false
  selected = -1
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    })
    this.renderer.toneMapping = T.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.12
    this.renderer.autoClear = false
    this.camera.position.z = 520
    this.lens.position.z = 1
    const pass = (fragmentShader: string) =>
      new T.Mesh(
        new T.PlaneGeometry(2, 2),
        new T.ShaderMaterial({
          uniforms: this.panel,
          depthTest: false,
          depthWrite: false,
          vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader,
        }),
      )
    this.air.add(pass(atmosphere))
    this.kelir.add(pass(kelir), this.motes)
    this.shadows.add(...this.dolls.map((d) => d.root))
    this.select(0)
    this.resize()
    let pending = 0
    window.addEventListener('resize', () => {
      clearTimeout(pending)
      pending = window.setTimeout(() => this.resize(), 110)
    })
  }
  select(k: number) {
    if (this.selected === k) return
    this.dolls[0].set(k)
    this.dolls[1].set(k === 1 ? 0 : 1)
    if (this.selected >= 0) this.switchTime = this.timer
    else this.switchTime = -10
    this.selected = k
  }
  press(index: number) {
    this.pressTime[index] = this.timer
  }
  thunder() {
    this.strike = this.timer
    this.velocity += this.swing > 0 ? -0.56 : 0.56
    this.lightning.redraw()
  }
  setQuality(level: Quality) {
    this.quality = level
    this.resolution()
  }
  private resolution(capture = false) {
    const w = this.width, h = this.height
    const auto = Math.min(devicePixelRatio, 2)
    const [scale, budget] = capture ? [Math.max(2, auto), 5_000_000]
      : {
          low: [1, 850_000],
          medium: [1.4, 1_900_000],
          high: [Math.max(1.75, Math.min(devicePixelRatio, 2.5)), 4_300_000],
          auto: [auto, matchMedia('(pointer: coarse)').matches ? 1_650_000 : 2_600_000],
        }[this.quality]
    const dpi = Math.min(scale, Math.sqrt(budget / (w * h)), 4096 / Math.max(w, h))
    this.renderer.setDrawingBufferSize(w, h, dpi)
    // A little supersampling preserves pierced detail even on 1x displays.
    const detail = !capture && this.quality === 'auto' && dpi === 1 && w * h < 1_150_000 ? 1.35 : dpi
    this.target.setSize(Math.floor(w * detail), Math.floor(h * detail))
    const airScale = Math.min(1, dpi) / (this.quality === 'low' && !capture ? 5 : 3)
    this.airMap.setSize(Math.ceil(w * airScale), Math.ceil(h * airScale))
    this.motes.material.uniforms.dpi.value = dpi
  }
  snapshot() {
    // toBlob takes its copy synchronously. Restore live resolution before the next frame.
    try {
      this.resolution(true)
      this.render()
      return new Promise<Blob | null>((resolve) => this.renderer.domElement.toBlob(resolve, 'image/png'))
    } finally {
      this.resolution()
      this.render()
    }
  }
  reset() {
    this.closeup = false
    this.aims.forEach(a => Object.assign(a, aim()))
    this.poses.forEach(p => Object.assign(p, aim()))
    this.pressTime.fill(-10)
    this.motes.material.uniforms.pins.value.forEach((v: T.Vector3) => (v.z = -10))
    this.strike = this.switchTime = -10
    this.speed = this.swing = this.velocity = 0
  }
  private resize() {
    const w = (this.width = window.innerWidth),
      h = (this.height = window.innerHeight)
    this.camera.right = w
    this.camera.bottom = h
    this.camera.updateProjectionMatrix()
    this.resolution()
    this.motes.material.uniforms.size.value.set(w, h)
    const u = this.panel
    u.size.value.set(w, h)
    u.pixel.value.set(1 / w, 1 / h)
    u.lands.value.dispose()
    u.border.value.dispose()
    u.lands.value = scenery(w, h)
    u.border.value = teak(w, h)
    this.backstage.resize(w, h)
    this.poses.forEach((p) => (p.active = false))
  }
  update(dt: number) {
    const t = (this.timer += dt),
      { width: w, height: h, panel: u } = this
    const impact = t - this.strike
    const flash = impact < 0.85 ? Math.exp(-impact * 5.7) + 0.71 * Math.exp(-Math.abs(impact - 0.19) * 22) : 0
    this.velocity +=
      dt * (-5.1 * this.swing - 0.9 * this.velocity + 0.164 * Math.cos(2.14 * t) + 0.08 * Math.sin(t * 0.87))
    this.swing += dt * this.velocity
    const flicker =
      1 +
      0.027 * Math.sin(3 * t) +
      0.015 * Math.sin(t * 7.2) +
      0.007 * Math.sin(t * 21.1) +
      0.012 * Math.random()
    const portrait = w < h
    const reduced = this.reduceMotion.matches
    this.framing = damp(this.framing, Number(this.closeup), reduced ? 60 : 8.2, dt)
    const shock = reduced ? 0 : Math.exp(-impact * 8) * Math.sin(impact * 68)
    const zoom = 1 + this.framing * (portrait ? .49 : .36)
    const rise = this.framing * (portrait ? .015 : .098) + shock * .007
    u.zoom.value = this.camera.zoom = zoom
    u.rise.value = rise
    this.camera.position.y = -rise * h / zoom
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
    u.time.value = t
    u.flash.value = reduced ? flash * .18 : flash
    u.flame.value = flicker
    u.lamp.value.set(
      0.5 + (this.swing * 0.305 * h * zoom) / w,
      0.5 + (.022 + 0.014 * Math.cos(t * 0.86) + this.swing ** 2 * 0.22) * zoom - rise,
    )
    u.backstage.value = damp(u.backstage.value, Number(this.isBackstage), 12, dt)
    if (u.backstage.value < 0.003) u.backstage.value = 0
    const motes = this.motes.material.uniforms
    motes.t.value = t
    motes.storm.value = reduced ? 0 : impact * 10 * Math.exp(-impact * 4)
    const unit = Math.min(h * (h < 500 ? 0.000732 : 0.000772), w * (0.000695 - 0.00012 * clamp((w / h - 0.79) / 0.55, 0, 1)))
    const separation = Math.min(0.245 * w, unit * 399)
    let speed = 0
    for (const [i, puppet] of this.dolls.entries()) {
      const a = this.aims[i],
        pose = this.poses[i]
      const k = i ? (this.selected === 1 ? 0 : 1) : this.selected
      const idleX = w * 0.5 + (i ? 1 : -1) * separation
      const idleY = h * (portrait ? 0.486 : 0.47) + (k === 1 ? 32 : 0) * unit
      const px = a.active ? w * (.5 + (clamp(a.x, .08, .92) - .5) / zoom) : idleX
      const py = a.active ? h * (.5 + (clamp(a.y, .2, .74) - .5 - rise) / zoom) : idleY
      if (!pose.active) {
        pose.x = px
        pose.y = py
        pose.active = true
      }
      const tilt = clamp(((px - pose.x) / w) * 1.6, -0.2, 0.2) + a.tilt
      speed += Math.hypot(px - pose.x, py - pose.y) / w
      pose.x = damp(pose.x, px, 14, dt)
      pose.y = damp(pose.y, py, 14, dt)
      pose.tilt = damp(pose.tilt, tilt, 7, dt)
      const held = t - this.pressTime[i]
      const bend = held < 0.16 ? 1 : a.bend
      pose.bend = damp(pose.bend, bend, bend > pose.bend ? 24 : 13, dt)
      const sway = t * 1.4 + i * 1.5
      const elapsed = t - this.switchTime
      const enter = i || reduced ? 0 : Math.exp(-9 * elapsed) * Math.cos(elapsed * 11)
      puppet.pose(
        pose.x + Math.sin(sway) * unit * 6,
        pose.y + Math.cos(sway) * unit * 6 + unit * 95 * enter,
        unit * (k === 1 ? 1.026 : 1),
        pose.tilt + 0.026 * Math.sin(sway * 0.68) + 0.15 * flash * (i ? 1 : -1),
        pose.bend + 0.067 * Math.sin(t * 2.14 + i) + flash * 0.42,
        t,
      )
      const pin = motes.pins.value[i]
      if (pin.z !== this.pressTime[i] && !reduced) {
        puppet.wrist(this.pin).project(this.camera)
        pin.set(this.pin.x * .5 + .5, this.pin.y * .5 + .5, this.pressTime[i])
      }
    }
    this.speed = damp(this.speed, Math.min(1, speed * 7), 6, dt)
    u.focal.value = this.speed * 0.68
    this.render()
  }
  private render() {
    const { renderer, panel: u } = this
    renderer.setRenderTarget(this.target)
    renderer.setClearColor(0, 0)
    renderer.clear()
    renderer.render(this.shadows, this.camera)
    renderer.setRenderTarget(this.airMap)
    renderer.render(this.air, this.lens)
    renderer.setRenderTarget(null)
    renderer.clear()
    renderer.render(this.kelir, this.lens)
    if (u.backstage.value > 0.07) {
      this.backstage.draw(renderer, this.timer, this.swing, u.flame.value, u.backstage.value,
        u.zoom.value, u.rise.value, this.timer - this.strike)
    }
  }
}
