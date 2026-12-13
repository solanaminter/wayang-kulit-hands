import type { HandLandmarker, HandLandmarkerResult, NormalizedLandmark } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import type { Aim } from './stage'

const modelAssetPath = import.meta.env.BASE_URL + 'hand_landmarker.task'
const stop = (stream?: MediaStream) => stream?.getTracks().forEach((t) => t.stop())
const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n))

function handPose(points: NormalizedLandmark[], aspect: number) {
  const distance = (a: number, b: number) =>
    Math.hypot((points[a].x - points[b].x) * aspect, points[a].y - points[b].y)
  const center = (key: 'x' | 'y') => [0, 5, 9, 13, 17].reduce((s, i) => s + points[i][key] * 0.2, 0)
  const span = Math.max(0.04, distance(5, 17), distance(0, 9))
  const bend = clamp((0.63 - distance(4, 8) / span) / 0.38)
  const angle = Math.atan2((points[0].x - points[9].x) * aspect, points[0].y - points[9].y)
  return { x: 1 - center('x'), y: center('y'), tilt: clamp(angle * 0.66, -0.92, 0.92), bend, span }
}

// Handedness keeps the two rods assigned even when the palms cross.
// The first visible hand gets the selected puppet when performing one-handed.
export class Gestures {
  private lastSeen = [-10000, -10000]
  private labels = ['', '']
  private apart = 0
  private prevGap = 0
  private lastClap = -10000
  constructor(
    private aims: Aim[],
    private clap: () => void,
    private hit: (index: number) => void,
  ) {}
  apply(result: HandLandmarkerResult, aspect: number, now: number) {
    const poses = result.landmarks.map((landmarks, i) => ({
      ...handPose(landmarks, aspect),
      label: result.handedness[i][0].categoryName,
    }))
    for (let i = 0; i < 2; i++)
      if (now - this.lastSeen[i] > 480) {
        this.labels[i] = ''
        Object.assign(this.aims[i], { active: false, tilt: 0, bend: 0 })
      }
    if (poses.length === 2) {
      const [a, b] = poses.sort((a, b) => a.x - b.x)
      const gap = Math.hypot((a.x - b.x) * aspect, a.y - b.y) / ((a.span + b.span) / 2)
      if (gap > 2.1) this.apart = now
      if (
        this.apart > 0 &&
        now - this.apart < 520 &&
        gap < 1.23 &&
        gap < this.prevGap &&
        now - this.lastClap > 1300
      ) {
        this.clap()
        this.lastClap = now
        this.apart = 0
      }
      this.prevGap = gap
    }
    const used = new Set<number>()
    for (const hand of poses) {
      let index = this.labels.indexOf(hand.label)
      if (index < 0 || used.has(index)) {
        index = this.labels.findIndex((label, i) => !label && !used.has(i))
        if (index === -1) index = used.has(0) ? 1 : 0
      }
      used.add(index)
      this.labels[index] = hand.label
      this.lastSeen[index] = now
      const aim = this.aims[index]
      const pinch = hand.bend > 0.78 && aim.bend < 0.55
      Object.assign(aim, {
        active: true,
        x: clamp((hand.x - 0.5) * 1.24 + 0.5),
        y: clamp((hand.y - 0.5) * 1.21 + 0.5),
        tilt: hand.tilt,
        bend: hand.bend,
      })
      if (pinch) this.hit(index)
    }
  }
}

export class Tracker {
  private video = document.createElement('video')
  private stream?: MediaStream
  private model?: HandLandmarker
  private startId = 0
  private loadTimer = 0
  private lastFrame = -1
  private lastTime = -1
  private gestures?: Gestures
  enabled = false
  constructor(
    private aims: Aim[],
    private clap: () => void,
    private hit: (index: number) => void,
    private status: (on: boolean, message: string, persistent?: boolean) => void,
  ) {
    this.video.muted = true
    this.video.playsInline = true
    window.addEventListener('pagehide', () => this.off())
  }
  off(message = '') {
    if (!this.enabled) return
    this.enabled = false
    ++this.startId
    clearTimeout(this.loadTimer)
    this.model?.close()
    this.model = undefined
    this.gestures = undefined
    stop(this.stream)
    this.stream = undefined
    this.video.srcObject = null
    this.aims.forEach((aim) => Object.assign(aim, { tilt: 0, bend: 0, active: false }))
    this.status(false, message)
  }
  async toggle() {
    if (this.enabled) {
      this.off('Webcam off')
      return
    }
    const run = ++this.startId
    this.enabled = true
    this.status(true, 'Allow camera access to play with your hands', true)
    if (!navigator.mediaDevices?.getUserMedia) {
      this.off('Webcam requires HTTPS or localhost. Mouse and touch are ready.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 },
        },
      })
      if (this.startId !== run) {
        stop(stream)
        return
      }
      this.stream = stream
      stream.getVideoTracks()[0].onended = () => {
        if (this.startId === run) this.off('Camera disconnected. Mouse and touch are ready.')
      }
      this.status(true, 'Loading hand tracking…', true)
      this.loadTimer = window.setTimeout(
        () => this.off('Hand tracking timed out. Mouse and touch are ready.'),
        25000,
      )
      this.video.srcObject = stream
      await this.video.play()
      const { HandLandmarker } = await import('@mediapipe/tasks-vision')
      if (this.startId !== run) return
      const vision = { wasmLoaderPath, wasmBinaryPath }
      // Emscripten sends even TFLite's CPU startup info to stderr. Classify
      // those lines locally, leaving genuine errors on the error channel.
      const runtime = self as Window & { Module?: { printErr: (line: string) => void } }
      runtime.Module ??= {
        printErr(line) {
          if (line.startsWith('INFO:')) console.info(line)
          else console.error(line)
        },
      }
      const tracker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath, delegate: 'CPU' },
        numHands: 2,
        runningMode: 'VIDEO',
        minHandDetectionConfidence: 0.55,
        minTrackingConfidence: 0.54,
      })
      if (this.startId !== run) {
        tracker.close()
        return
      }
      clearTimeout(this.loadTimer)
      this.model = tracker
      this.gestures = new Gestures(this.aims, this.clap, this.hit)
      this.status(true, 'Show your palms · Pinch to perform · Clap for thunder')
    } catch (error) {
      if (this.startId !== run) return
      const denied = error instanceof DOMException && error.name === 'NotAllowedError'
      const reason = denied
        ? 'Camera access denied'
        : this.stream
          ? 'Hand tracking could not load'
          : 'Camera unavailable'
      this.off(reason + '. Mouse and touch are ready.')
    }
  }
  detect(now: number) {
    if (
      !this.model ||
      this.video.readyState < 2 ||
      now - this.lastTime < 40 ||
      this.video.currentTime === this.lastFrame
    )
      return
    this.lastFrame = this.video.currentTime
    this.lastTime = now
    try {
      const hands = this.model.detectForVideo(this.video, now)
      this.gestures?.apply(hands, this.video.videoWidth / this.video.videoHeight, now)
    } catch {
      this.off('Tracking interrupted. Mouse and touch are ready.')
    }
  }
}
