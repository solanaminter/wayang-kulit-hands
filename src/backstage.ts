import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Radial tool marks on turned surfaces, with small variations in polish.
function patina() {
  const data = new Uint8Array(256 * 256 * 4)
  for (let y = 0; y < 256; y++) {
    const line = Math.sin(y * 2.26) * 13 + 32 * Math.random()
    for (let x = 0; x < 256; x++) {
      const i = (y * 256 + x) * 4
      data[i] = 80 + line + 55 * Math.random()
      data[i + 1] = 136 + line + 76 * Math.random()
      data[i + 3] = 255
    }
  }
  const map = new T.DataTexture(data, 256, 256)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  return map
}

// Warm screen and a pair of narrow stage openings reflected in the metal.
function reflections() {
  const data = new Float32Array(256 * 128 * 4)
  for (let j = 0; j < 128; j++) {
    for (let i = 0; i < 256; i++) {
      const x = i / 256, y = j / 128
      const kelir = 2.4 * Math.exp(-12 * (x - .25) ** 2 - 14 * (y - .57) ** 2)
      const strip = (Math.abs(x - .67) < .025 || Math.abs(x - .82) < .03) && y > .41 && y < .79 ? 6 : 0
      data.set([.06 + kelir + strip, .03 + kelir * .5 + strip * .82, .02 + kelir * .14 + strip * .6, 1],
        (i + j * 256) * 4)
    }
  }
  const texture = new T.DataTexture(data, 256, 128, T.RGBAFormat, T.FloatType)
  texture.mapping = T.EquirectangularReflectionMapping
  texture.needsUpdate = true
  return texture
}

const marks = patina()
const metal = { bumpMap: marks, bumpScale: .45, roughnessMap: marks, metalness: .85 }
const brass = new T.MeshStandardMaterial({ ...metal, color: 0xffbf58, roughness: .32 })
const bronze = new T.MeshStandardMaterial({ ...metal, color: 0xc18346, roughness: .54 })
const teak = new T.MeshStandardMaterial({ color: 0x542015, roughness: .68, bumpMap: marks, bumpScale: .9 })
const dark = new T.MeshStandardMaterial({ color: 0x150806 })

// One draw per finish for rigid assemblies, including all 60 chain links.
function batch(group: T.Group) {
  const batches = new Map<T.Material, T.BufferGeometry[]>()
  group.updateMatrixWorld()
  group.traverse(mesh => {
    if (!(mesh instanceof T.Mesh)) return
    if (!batches.has(mesh.material)) batches.set(mesh.material, [])
    batches.get(mesh.material)!.push(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld))
  })
  group.clear()
  batches.forEach((geometries, material) => group.add(new T.Mesh(mergeGeometries(geometries), material)))
}

function turned(parent: T.Object3D, points: number[][], metal: T.Material = brass) {
  const lathe = new T.LatheGeometry(
    points.map((p) => new T.Vector2(...p)),
    56,
  )
  const mesh = new T.Mesh(lathe, metal)
  parent.add(mesh)
  return mesh
}
function trim(parent: T.Object3D, r: number, y: number, w: number, material: T.Material = brass) {
  const obj = new T.Mesh(new T.TorusGeometry(r, w, 8, 60), material)
  obj.rotation.x = Math.PI * 0.5
  obj.position.y = y
  parent.add(obj)
}
function bar(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  m: T.Material = teak,
) {
  const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

function gong() {
  const prop = new T.Group()
  for (const x of [-120, 120]) {
    bar(prop, x, 105, 0, 18, 260, 20)
    bar(prop, x, 239, 0, 26, 17, 25, bronze)
    bar(prop, x, 259, 0, 20, 20, 20).rotation.z = 0.785
    bar(prop, x * 0.41, 182, 0, 5, 95, 5, dark)
    for (let i = 0; i < 3; i++) bar(prop, x, 176 + i * 8, 0, 21, 3, 21, bronze)
  }
  bar(prop, 0, 218, 0, 300, 19, 17)
  bar(prop, 0, 229, 0, 316, 4, 22, bronze)
  for (let j = -6; j <= 6; j++) bar(prop, 20 * j, 218, 10, 7, 7, 3, brass).rotation.z = .785
  batch(prop)
  const body = turned(
    prop,
    [
      [0, -20],
      [96, -20],
      [100, -12],
      [100, 9],
      [96, 15],
      [76, 19],
      [39, 19],
      [30, 18],
      [26, 24],
      [22, 36],
      [14, 40],
      [0, 41],
    ],
    bronze,
  )
  body.rotation.x = Math.PI * 0.5
  body.position.y = 106
  trim(body, 91, 16, 1.9)
  trim(body, 70, 18, 1.4)
  trim(body, 39, 20, 1)
  trim(body, 86, 17, .8)
  trim(body, 30, 19, 1.3, dark)
  return { prop, body }
}

function lamp() {
  const head = new T.Group()
  turned(head, [
    [0, -58],
    [5, -55],
    [8, -47],
    [4, -41],
    [18, -38],
    [22, -34],
    [14, -30],
    [28, -26],
    [49, -19],
    [65, -7],
    [64, -5],
    [69, 0],
    [65, 3],
    [58, 1],
    [42, -9],
    [0, -9],
  ])
  for (const [r, y, w] of [
    [20, -33, 3],
    [54, -15, 1.6],
    [63, -7, 3],
    [68, 0, 2.3],
    [6, -45, 1.5],
  ])
    trim(head, r, y, w)
  turned(
    head,
    [
      [0, -10],
      [59, -3],
      [58, -2],
      [0, -1],
    ],
    dark,
  )
  turned(
    head,
    [
      [0, -12],
      [15, 0],
      [11, 4],
      [5, 7],
      [4, 14],
      [0, 15],
    ],
    bronze,
  )
  trim(head, 11, 5, 1.5)
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14
    const bead = new T.Mesh(new T.SphereGeometry(4.2, 10, 6), brass)
    bead.position.set(Math.sin(a) * 49, -19, Math.cos(a) * 49)
    bead.scale.y = 1.35
    head.add(bead)
  }
  const loop = new T.TorusGeometry(5.5, 1.9, 5, 12)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 20; j++) {
      const link = new T.Mesh(loop, bronze)
      link.scale.y = 1.49
      link.position.set(side * (61 - j * 2.89), 2 + j * 10.7, 0)
      link.rotation.z = side * 0.245
      link.rotation.y = j % 2 ? 1.17 : 0.05
      head.add(link)
    }
  }
  for (let j = 0; j < 20; j++) {
    const link = new T.Mesh(loop, bronze)
    link.position.y = 220 + j * 12
    link.scale.y = 1.7
    link.rotation.y = j % 2 ? 1.26 : 0
    head.add(link)
  }
  const hook = turned(head, [
    [0, -24],
    [8, -18],
    [13, -12],
    [8, -8],
    [10, -6],
    [7, -4],
    [9, -1],
    [4, 13],
    [0, 15],
  ])
  hook.position.y = 225
  batch(head)
  return head
}

function lightPlume() {
  const shader = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, power: { value: 1 } },
    vertexShader:
      'varying vec2 st; void main(){ st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      varying vec2 st;
      uniform float t;
      uniform float power;
      void main() {
        vec2 uv=st-.5;
        float y=uv.y*5.+.085;
        float x=uv.x*7.+.041*sin(6.*t+8.*y)*y;
        float h=.75+.065*sin(t*13.)+.04*sin(t*31.);
        float w=pow(max(.0,sin(3.14159*pow(max(y/h,0.),.69))),1.5);
        float a=1.-smoothstep(.0,.08,abs(x)-.095*w);
        float b=1.-smoothstep(.0,.047,abs(x+.022)-.052*w);
        vec3 col=vec3(1.,.26,.027)*exp(-length(uv)*10.)*1.7;
        if(y>0. && y<h) col+=(vec3(1.,.56,.09)*a+vec3(1.,.98,.73)*b)*w*3.;
        gl_FragColor=vec4(col*power,1.);
      }`,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const plume = new T.Mesh(new T.PlaneGeometry(452, 452), shader)
  plume.position.set(0, 20, 20)
  return plume
}

export class Backstage {
  private cam = new T.OrthographicCamera()
  private scene = new T.Scene()
  private pivot = new T.Group()
  private pelita = lamp()
  private glow = lightPlume()
  private light = new T.PointLight(0xffad4f, 11000, 0, 1.6)
  private left = gong()
  private right = gong()
  private keys = new T.Group()
  private depth = 0
  private instruments = new T.Group()

  constructor() {
    this.scene.environment = reflections()
    this.scene.environmentIntensity = .18
    this.scene.add(new T.HemisphereLight(0xffc889, 0xb6471a, 0.47))
    const rim = new T.DirectionalLight(0xffc474, 2.6)
    rim.position.set(80, 120, -67)
    const fill = new T.DirectionalLight(0xffbc63, 1.2)
    fill.position.set(-120, -20, 95)
    this.cam.position.z = 1400
    this.cam.near = 1
    this.cam.far = 2800
    this.scene.add(this.pivot, rim, fill, this.instruments)
    this.instruments.add(this.left.prop, this.right.prop, this.keys)
    this.pivot.add(this.pelita)
    this.pelita.add(this.glow, this.light)
    this.light.position.set(0, 45, 41)
    this.left.prop.rotation.y = 0.21
    this.right.prop.rotation.y = -0.32
    bar(this.keys, 0, 0, 0, 378, 66, 74)
    for (let i = 0; i < 12; i++) {
      const x = -161 + 29 * i
      bar(this.keys, x, 38, 0, 26, 10, 93 - 2.4 * i, bronze)
      bar(this.keys, x, 0, 40, 12, 28, 6, brass).rotation.z = 0.785
    }
    bar(this.keys, 0, 26, 39, 378, 4, 5, brass)
    bar(this.keys, 0, -25, 39, 378, 4, 5, bronze)
    batch(this.keys)
    this.keys.rotation.x = 0.34
    this.keys.rotation.y = -0.24
  }
  resize(w: number, h: number) {
    const scale = Math.min(h / 1000, w / 1080)
    const width = w / scale,
      height = h / scale
    this.cam.left = -width * 0.5
    this.cam.right = width * 0.5
    this.cam.bottom = -height * 0.5
    this.cam.top = height * 0.5
    this.cam.updateProjectionMatrix()
    this.pivot.position.y = height * 0.5
    this.depth = height * 0.304
    const tall = w / h < 1.23
    const base = height * (tall ? -.24 : -.382)
    const spacing = width * (tall ? .409 : .421)
    const scaleProp = tall ? .72 : .92
    this.left.prop.scale.setScalar(scaleProp)
    this.right.prop.scale.setScalar(scaleProp * .78)
    this.keys.scale.setScalar(scaleProp)
    this.left.prop.position.set(-spacing, base, 0)
    this.right.prop.position.set(spacing, base + scaleProp * 55, 0)
    this.keys.position.set(spacing, base + scaleProp * 26, 140)
  }
  draw(renderer: T.WebGLRenderer, t: number, swing: number, flicker: number, blend: number,
    zoom: number, rise: number, impact: number) {
    this.cam.zoom = zoom
    this.cam.position.y = (this.cam.top - this.cam.bottom) * rise / zoom
    this.cam.updateProjectionMatrix()
    this.pivot.rotation.z = swing
    this.pelita.position.y = -this.depth
    this.glow.material.uniforms.t.value = t
    this.glow.material.uniforms.power.value = flicker
    this.light.intensity = 9300 * flicker
    const ring = Math.sin(impact * 22) * Math.exp(-impact * 2.4)
    this.left.body.rotation.x = Math.PI / 2 + ring * .23
    this.right.body.rotation.x = Math.PI / 2 - ring * .14
    this.pelita.scale.setScalar(Math.min(1, blend * 1.2))
    this.instruments.position.y = -((1 - blend) ** 2) * this.cam.top
    renderer.clearDepth()
    renderer.render(this.scene, this.cam)
  }
}
