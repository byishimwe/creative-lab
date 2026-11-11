/** Floodplain: mass-conserving, inertial 2-D hydraulic grid with editable bed height. */
export const WIDTH = 144
export const HEIGHT = 88
export const COUNT = WIDTH * HEIGHT
export const SOURCE = { x: 15, y: 45 }
export const GROVES = [
  { x: 124, y: 19, name: 'The northern grove' },
  { x: 129, y: 45, name: 'The eastern grove' },
  { x: 122, y: 72, name: 'The southern grove' },
] as const
export type Mode = 'carve' | 'raise'
export interface GroveState { growth: number; moisture: number; active: boolean }
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const index = (x: number, y: number) => y * WIDTH + x
const gaussian = (v: number, scale: number) => Math.exp(-((v / scale) ** 2))

function initialHeight(x: number, y: number): number {
  const nx = x / (WIDTH - 1)
  const ny = y / (HEIGHT - 1)
  const undulation = 0.019 * Math.sin(x * 0.113 + Math.cos(y * 0.13)) + 0.014 * Math.sin(y * 0.19 + x * 0.06)
  const distantRises = 0.105 * gaussian(nx - 0.69, 0.16) * gaussian(ny - 0.16, 0.24)
    + 0.095 * gaussian(nx - 0.71, 0.17) * gaussian(ny - 0.86, 0.23)
  const shoulder = 0.075 * gaussian(nx - 0.31, 0.19) * gaussian(ny - 0.22, 0.21)
  const basin = -0.075 * gaussian(nx - 0.24, 0.16) * gaussian(ny - 0.52, 0.3)
  // A continuous high central levee blocks the spring unless carved or bypassed.
  const levee = 0.36 * gaussian(nx - 0.515, 0.038) * (0.87 + 0.13 * Math.cos(ny * Math.PI * 2))
  return 0.38 - nx * 0.20 + undulation + distantRises + shoulder + basin + levee
}

export class FloodplainSimulation {
  readonly terrain = new Float32Array(COUNT)
  readonly water = new Float32Array(COUNT)
  readonly wet = new Float32Array(COUNT)
  readonly flowX = new Float32Array(COUNT)
  readonly flowY = new Float32Array(COUNT)
  readonly groves: GroveState[] = GROVES.map(() => ({ growth: 0, moisture: 0, active: false }))
  readonly surface = new Float32Array(COUNT)
  private readonly nextWater = new Float32Array(COUNT)
  private readonly outScale = new Float32Array(COUNT)
  time = 0
  totalSculpt = 0
  isRunning = true
  isComplete = false
  totalIntroduced = 0
  totalDrained = 0

  constructor() { this.resetLand() }

  resetLand(): void {
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) this.terrain[index(x,y)] = initialHeight(x,y)
    this.totalSculpt = 0
    this.restartWater()
  }

  restartWater(): void {
    this.water.fill(0)
    this.wet.fill(0)
    this.flowX.fill(0)
    this.flowY.fill(0)
    this.time = 0
    this.totalIntroduced = 0
    this.totalDrained = 0
    this.isRunning = true
    this.isComplete = false
    for (const grove of this.groves) { grove.growth = 0; grove.moisture = 0; grove.active = false }
  }

  /** Continuous brush stroke: caller supplies intermediate samples for fast pointer movement. */
  sculpt(cx: number, cy: number, mode: Mode, radius = 5, strength = 0.07): number {
    const sign = mode === 'carve' ? -1 : 1
    const r = Math.max(1.5, radius)
    let affected = 0
    for (let y = Math.max(1, Math.floor(cy-r)); y <= Math.min(HEIGHT-2, Math.ceil(cy+r)); y++) {
      for (let x = Math.max(1, Math.floor(cx-r)); x <= Math.min(WIDTH-2, Math.ceil(cx+r)); x++) {
        const dx = x - cx; const dy = y - cy
        const d = Math.hypot(dx,dy)/r
        if (d >= 1) continue
        // Smooth bell-shaped brush, precise center, naturally feathered edges.
        const weight = (1-d*d)**2
        const i = index(x,y)
        if (Math.hypot(x-SOURCE.x,y-SOURCE.y) < 3.5) continue
        this.terrain[i] = clamp(this.terrain[i] + sign * strength * weight, -0.18, 1.04)
        affected++
      }
    }
    if (affected) this.totalSculpt++
    return affected
  }

  heightAt(x: number, y: number): number {
    const ix = clamp(Math.round(x),0,WIDTH-1); const iy = clamp(Math.round(y),0,HEIGHT-1)
    return this.terrain[index(ix,iy)]
  }

  waterAt(x: number, y: number): number {
    const ix = clamp(Math.round(x),0,WIDTH-1); const iy = clamp(Math.round(y),0,HEIGHT-1)
    return this.water[index(ix,iy)]
  }

  /** Fixed step capped by the caller to ~1/50s; directionally conservative transfer. */
  step(dt = 1 / 50): void {
    if (!this.isRunning || !(dt > 0)) return
    dt = Math.min(dt, 1 / 35)
    this.time += dt
    this.addSpring(dt)

    const { terrain, water, surface, flowX, flowY, outScale, nextWater } = this
    const damping = Math.exp(-2.9 * dt)
    const acceleration = 210
    const maxFlux = 8.5
    // Pipe velocity acts on the free-surface gradient, with inertia and drag.
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      const i = index(x,y)
      surface[i] = terrain[i] + water[i]
    }
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      const i = index(x,y)
      if (x < WIDTH-1) {
        let flux = (flowX[i] + acceleration * dt * (surface[i] - surface[i+1])) * damping
        if (water[i] < 1e-5 && flux > 0) flux = 0
        if (water[i+1] < 1e-5 && flux < 0) flux = 0
        flowX[i] = clamp(flux, -maxFlux, maxFlux)
      } else flowX[i] = 0
      if (y < HEIGHT-1) {
        let flux = (flowY[i] + acceleration * dt * (surface[i] - surface[i+WIDTH])) * damping
        if (water[i] < 1e-5 && flux > 0) flux = 0
        if (water[i+WIDTH] < 1e-5 && flux < 0) flux = 0
        flowY[i] = clamp(flux, -maxFlux, maxFlux)
      } else flowY[i] = 0
    }
    // For every source cell, cap TOTAL outgoing volume to exactly the water held.
    // This prevents negative water under arbitrarily fast sculpting or high gradients.
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      const i = index(x,y)
      let out = 0
      if (x < WIDTH-1) out += Math.max(0, flowX[i])
      if (x > 0) out += Math.max(0, -flowX[i-1])
      if (y < HEIGHT-1) out += Math.max(0, flowY[i])
      if (y > 0) out += Math.max(0, -flowY[i-WIDTH])
      outScale[i] = out > 0 ? Math.min(1, water[i] / (out * dt)) : 1
    }
    nextWater.set(water)
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      const i = index(x,y)
      if (x < WIDTH-1) {
        const flow = flowX[i]
        const transferred = flow * (flow > 0 ? outScale[i] : outScale[i+1]) * dt
        nextWater[i] -= transferred; nextWater[i+1] += transferred
      }
      if (y < HEIGHT-1) {
        const flow = flowY[i]
        const transferred = flow * (flow > 0 ? outScale[i] : outScale[i+WIDTH]) * dt
        nextWater[i] -= transferred; nextWater[i+WIDTH] += transferred
      }
    }
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      const i = index(x,y)
      // Boundary spillway only on the far right edge; all other sides contain the water.
      let depth = Math.max(0, nextWater[i])
      if (x === WIDTH-1) {
        const loss = depth * Math.min(0.5, dt * 8)
        depth -= loss; this.totalDrained += loss
      }
      water[i] = depth
      if (depth > 0.004) this.wet[i] = Math.min(1, this.wet[i] + dt * 1.4)
      else this.wet[i] = Math.max(0, this.wet[i] - dt * 0.028)
    }
    this.updateGroves(dt)
  }

  private addSpring(dt: number): void {
    // Small stationary spring continuously feeds the landscape; not a scripted wave.
    const rate = 24 * dt
    let cells = 0
    for (let dy=-2; dy<=2; dy++) for (let dx=-2; dx<=2; dx++) if (dx*dx+dy*dy <= 5) cells++
    for (let dy=-2; dy<=2; dy++) for (let dx=-2; dx<=2; dx++) {
      if (dx*dx+dy*dy > 5) continue
      this.water[index(SOURCE.x+dx,SOURCE.y+dy)] += rate/cells
    }
    this.totalIntroduced += rate
  }

  private updateGroves(dt: number): void {
    GROVES.forEach((target, gi) => {
      let nearby = 0
      for (let dy=-5; dy<=5; dy++) for (let dx=-5; dx<=5; dx++) {
        if (dx*dx+dy*dy > 25) continue
        nearby += this.water[index(target.x+dx,target.y+dy)]
      }
      const g = this.groves[gi]
      if (nearby > 0.095) g.moisture = Math.min(1, g.moisture + dt * (0.28 + Math.min(nearby, 2) * 0.2))
      else g.moisture = Math.max(0, g.moisture - dt * 0.011)
      g.growth = Math.max(g.growth, Math.min(1, g.moisture * 1.25))
      if (g.growth >= 0.99) g.active = true
    })
    this.isComplete = this.groves.every(g => g.active)
  }

  get waterTotal(): number { let sum=0; for (let i=0;i<COUNT;i++) sum+=this.water[i]; return sum }
  get restoredGroves(): number { return this.groves.filter(g=>g.active).length }
}
