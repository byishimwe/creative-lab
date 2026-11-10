import { SIMULATION_CONFIG } from './constants.ts'

export type GestureType = 'idle' | 'hover' | 'pending' | 'drag' | 'gather'

export interface GestureSample {
  x: number
  y: number
  time: number
}

export interface BurstEvent {
  x: number
  y: number
  vx: number
  vy: number
  startTime: number
  radius: number
  force: number
}

export interface GestureState {
  type: GestureType
  pointerId: number | null
  currentX: number
  currentY: number
  startX: number
  startY: number
  startTime: number
  velocityX: number
  velocityY: number
  speed: number
  normalizedSpeed: number // viewport widths per second
  swirlDirection: number // 1: CCW, -1: CW, 0: none
  swirlCenter: { x: number; y: number }
  swirlIntensity: number
  activeBurst: BurstEvent | null
  isVirtual: boolean
}

export class GestureRecognizer {
  private state: GestureState = {
    type: 'idle',
    pointerId: null,
    currentX: 0,
    currentY: 0,
    startX: 0,
    startY: 0,
    startTime: 0,
    velocityX: 0,
    velocityY: 0,
    speed: 0,
    normalizedSpeed: 0,
    swirlDirection: 0,
    swirlCenter: { x: 0, y: 0 },
    swirlIntensity: 0,
    activeBurst: null,
    isVirtual: false,
  }

  private history: GestureSample[] = []
  private maxHistoryLength = 24
  private stageWidth = 1000
  private stageHeight = 800
  private lastBurstTime = 0

  constructor(stageWidth = 1000, stageHeight = 800) {
    this.stageWidth = stageWidth
    this.stageHeight = stageHeight
  }

  public resize(width: number, height: number): void {
    this.stageWidth = width
    this.stageHeight = height
  }

  public getState(): Readonly<GestureState> {
    return this.state
  }

  public onPointerMove(id: number, x: number, y: number, time = performance.now()): void {
    // If we have an active pointer and this event is from another pointer, ignore it
    if (this.state.pointerId !== null && this.state.pointerId !== id && this.state.type !== 'idle' && this.state.type !== 'hover') {
      return
    }

    this.updateVelocityAndHistory(x, y, time)

    if (this.state.type === 'idle' || this.state.type === 'hover') {
      this.state.type = 'hover'
      this.state.pointerId = id
      this.state.currentX = x
      this.state.currentY = y
      return
    }

    if (this.state.type === 'pending') {
      const dist = Math.hypot(x - this.state.startX, y - this.state.startY)
      const elapsed = time - this.state.startTime
      if (dist > 8) {
        this.state.type = 'drag'
      } else if (elapsed >= SIMULATION_CONFIG.holdDelayMs) {
        this.state.type = 'gather'
      }
    }

    this.state.currentX = x
    this.state.currentY = y

    if (this.state.type === 'drag') {
      this.evaluateSwirlAndBurst(time)
    }
  }

  public onPointerDown(id: number, x: number, y: number, time = performance.now()): void {
    if (this.state.pointerId !== null && this.state.type !== 'idle' && this.state.type !== 'hover') {
      return // Single pointer lock
    }

    this.history = [{ x, y, time }]
    this.state.type = 'pending'
    this.state.pointerId = id
    this.state.startX = x
    this.state.startY = y
    this.state.currentX = x
    this.state.currentY = y
    this.state.startTime = time
    this.state.velocityX = 0
    this.state.velocityY = 0
    this.state.speed = 0
    this.state.normalizedSpeed = 0
    this.state.swirlDirection = 0
    this.state.swirlIntensity = 0
    this.state.isVirtual = false
  }

  public onPointerUp(id: number, _x: number, _y: number, _time = performance.now()): void {
    if (this.state.pointerId === id) {
      this.resetToIdle()
    }
  }

  public onPointerCancel(id?: number): void {
    if (id === undefined || this.state.pointerId === id) {
      this.resetToIdle()
    }
  }

  public onBlur(): void {
    this.resetToIdle()
  }

  public resetToIdle(): void {
    this.state.type = 'idle'
    this.state.pointerId = null
    this.state.velocityX = 0
    this.state.velocityY = 0
    this.state.speed = 0
    this.state.normalizedSpeed = 0
    this.state.swirlDirection = 0
    this.state.swirlIntensity = 0
    this.history = []
  }

  public tick(time = performance.now(), dt = 0.016): void {
    // Check pending hold transition
    if (this.state.type === 'pending') {
      const elapsed = time - this.state.startTime
      const dist = Math.hypot(this.state.currentX - this.state.startX, this.state.currentY - this.state.startY)
      if (dist <= 8 && elapsed >= SIMULATION_CONFIG.holdDelayMs) {
        this.state.type = 'gather'
      }
    }

    // Time-based decay for swirl intensity (independent of frame rate)
    if (this.state.swirlIntensity > 0) {
      const decayRate = 2.2 // per second
      this.state.swirlIntensity = Math.max(0, this.state.swirlIntensity - dt * decayRate)
      if (this.state.swirlIntensity === 0) {
        this.state.swirlDirection = 0
      }
    }

    // Decay active burst
    if (this.state.activeBurst) {
      const burstAge = time - this.state.activeBurst.startTime
      if (burstAge > SIMULATION_CONFIG.burstDurationMs) {
        this.state.activeBurst = null
      }
    }
  }

  // Keyboard navigation & accessibility helpers
  public moveVirtualCursor(dx: number, dy: number, isShift = false, time = performance.now()): void {
    this.state.isVirtual = true
    this.state.pointerId = -1
    const step = 28
    const nx = this.state.currentX + dx * step
    const ny = this.state.currentY + dy * step
    this.state.currentX = Math.max(-this.stageWidth / 2, Math.min(this.stageWidth / 2, nx))
    this.state.currentY = Math.max(-this.stageHeight / 2, Math.min(this.stageHeight / 2, ny))
    this.state.type = isShift ? 'gather' : 'hover'
    this.updateVelocityAndHistory(this.state.currentX, this.state.currentY, time)
  }

  public pulseVirtualCursor(time = performance.now()): void {
    this.triggerBurst(this.state.currentX, this.state.currentY, 0, 0, time)
  }

  private updateVelocityAndHistory(x: number, y: number, time: number): void {
    this.history.push({ x, y, time })
    if (this.history.length > this.maxHistoryLength) {
      this.history.shift()
    }

    if (this.history.length >= 2) {
      const prev = this.history[this.history.length - 2]
      const dt = Math.max(1, time - prev.time) / 1000 // seconds
      const vx = (x - prev.x) / dt
      const vy = (y - prev.y) / dt

      // Exponential smoothing
      const alpha = 0.35
      this.state.velocityX = this.state.velocityX * (1 - alpha) + vx * alpha
      this.state.velocityY = this.state.velocityY * (1 - alpha) + vy * alpha
      this.state.speed = Math.hypot(this.state.velocityX, this.state.velocityY)
      this.state.normalizedSpeed = this.state.speed / Math.max(300, this.stageWidth)
    }
  }

  private evaluateSwirlAndBurst(time: number): void {
    // 1. Check Flick Burst
    if (
      this.state.normalizedSpeed >= SIMULATION_CONFIG.flickVelocityThreshold &&
      time - this.lastBurstTime > SIMULATION_CONFIG.burstCooldownMs
    ) {
      this.triggerBurst(
        this.state.currentX,
        this.state.currentY,
        this.state.velocityX,
        this.state.velocityY,
        time
      )
    }

    // 2. Check Swirl (Vortex) from curved trajectory
    if (this.history.length >= 6) {
      let totalAngle = 0
      let arcLength = 0
      let sumX = 0
      let sumY = 0

      for (let i = 2; i < this.history.length; i++) {
        const p0 = this.history[i - 2]
        const p1 = this.history[i - 1]
        const p2 = this.history[i]

        const v1x = p1.x - p0.x
        const v1y = p1.y - p0.y
        const v2x = p2.x - p1.x
        const v2y = p2.y - p1.y

        arcLength += Math.hypot(v2x, v2y)
        sumX += p2.x
        sumY += p2.y

        const cross = v1x * v2y - v1y * v2x
        const dot = v1x * v2x + v1y * v2y
        const angle = Math.atan2(cross, dot)
        totalAngle += angle
      }

      // If heading changes consistently > 2.8 radians (~160 deg) with sustained arc length
      if (Math.abs(totalAngle) > 2.8 && arcLength > 50) {
        this.state.swirlDirection = totalAngle > 0 ? 1 : -1
        this.state.swirlCenter = {
          x: sumX / (this.history.length - 2),
          y: sumY / (this.history.length - 2),
        }
        this.state.swirlIntensity = Math.min(1.0, Math.abs(totalAngle) / (Math.PI * 2))
      }
    }
  }

  private triggerBurst(x: number, y: number, vx: number, vy: number, time: number): void {
    this.lastBurstTime = time
    const radius = Math.min(this.stageWidth, this.stageHeight) * 0.32
    this.state.activeBurst = {
      x,
      y,
      vx,
      vy,
      startTime: time,
      radius,
      force: SIMULATION_CONFIG.flickBurstImpulse,
    }
  }
}
