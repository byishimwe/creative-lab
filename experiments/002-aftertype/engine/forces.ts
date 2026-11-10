import { SIMULATION_CONFIG } from './constants.ts'
import type { GestureState } from './gestures.ts'

export interface ForceBuffers {
  positions: Float32Array
  velocities: Float32Array
  targets: Float32Array
  alphas: Float32Array
  sizes: Float32Array
  activeCount: number
  maxCount: number
}

export function integrateForces(
  buffers: ForceBuffers,
  gesture: GestureState,
  dt: number,
  stageWidth: number,
  stageHeight: number,
  reducedMotion = false
): void {
  // Clamp delta time to avoid physics explosion on lag or tab wake
  const clampedDt = Math.max(0.001, Math.min(dt, SIMULATION_CONFIG.maxDeltaTime))

  const count = buffers.maxCount
  const activeCount = buffers.activeCount
  const pos = buffers.positions
  const vel = buffers.velocities
  const target = buffers.targets
  const alpha = buffers.alphas
  const size = buffers.sizes

  const shortestDim = Math.min(stageWidth, stageHeight)

  // Scale forces for reduced motion
  const motionFactor = reducedMotion ? 0.32 : 1.0

  const springK = SIMULATION_CONFIG.springStiffness * (reducedMotion ? 1.5 : 1.0)
  const dampingC = SIMULATION_CONFIG.damping * (reducedMotion ? 1.3 : 1.0)

  const hoverRadius = shortestDim * SIMULATION_CONFIG.hoverRadiusRatio
  const hoverForce = SIMULATION_CONFIG.hoverForce * motionFactor

  const dragRadius = shortestDim * SIMULATION_CONFIG.dragRadiusRatio
  const dragForce = SIMULATION_CONFIG.dragForce * motionFactor
  const dragShear = SIMULATION_CONFIG.dragShear

  const holdRadius = shortestDim * SIMULATION_CONFIG.holdRadiusRatio
  const holdAttraction = SIMULATION_CONFIG.holdAttraction * motionFactor
  const holdOrbit = SIMULATION_CONFIG.holdOrbitForce * motionFactor

  const vortexRadius = shortestDim * SIMULATION_CONFIG.vortexRadiusRatio
  const vortexStrength = SIMULATION_CONFIG.vortexStrength * motionFactor

  const hasBurst = gesture.activeBurst !== null
  const burst = gesture.activeBurst
  const burstForce = (burst?.force ?? SIMULATION_CONFIG.flickBurstImpulse) * 8.0 * motionFactor

  const gx = gesture.currentX
  const gy = gesture.currentY
  const gvx = gesture.velocityX
  const gvy = gesture.velocityY
  const gSpeed = gesture.speed

  const isHover = gesture.type === 'hover'
  const isDrag = gesture.type === 'drag'
  const isGather = gesture.type === 'gather'

  for (let i = 0; i < count; i++) {
    const idx = i * 3
    const px = pos[idx]
    const py = pos[idx + 1]
    const tx = target[idx]
    const ty = target[idx + 1]
    const tz = target[idx + 2]

    // If marked sleeping / hidden or beyond current active count
    if (i >= activeCount || tz < -5000) {
      if (alpha[i] > 0) {
        // Smoothly fade out retiring particles
        alpha[i] = Math.max(0, alpha[i] - clampedDt * 4.5)
        vel[idx] *= 0.88
        vel[idx + 1] *= 0.88
        pos[idx] += vel[idx] * clampedDt
        pos[idx + 1] += vel[idx + 1] * clampedDt
      }
      continue
    }

    // Active particle smoothly rises to full opacity
    alpha[i] = Math.min(1.0, alpha[i] + clampedDt * 3.5)

    let fx = 0
    let fy = 0

    // 1. Spring force toward target: F = -k * (x - x_target)
    const dxTarget = px - tx
    const dyTarget = py - ty
    fx += -springK * dxTarget
    fy += -springK * dyTarget

    // 2. Damping: F = -c * v
    fx += -dampingC * vel[idx]
    fy += -dampingC * vel[idx + 1]

    // 3. Pointer interactions
    const dxPointer = px - gx
    const dyPointer = py - gy
    const distSq = dxPointer * dxPointer + dyPointer * dyPointer
    const dist = Math.sqrt(distSq)

    if (isHover && dist < hoverRadius && dist > 0.001) {
      // Soft radial wake with smooth cubic falloff
      const norm = 1 - dist / hoverRadius
      const falloff = norm * norm * (3 - 2 * norm)
      const push = (hoverForce * falloff) / dist
      fx += dxPointer * push
      fy += dyPointer * push
    } else if (isDrag && dist < dragRadius && dist > 0.001) {
      // Directional entrainment along drag movement + perpendicular ribbon shear
      const norm = 1 - dist / dragRadius
      const falloff = norm * norm
      const pull = (dragForce * falloff) / (gSpeed + 40)
      fx += gvx * pull
      fy += gvy * pull

      // Perpendicular shear to create ribbons
      const perpX = -gvy * dragShear * falloff
      const perpY = gvx * dragShear * falloff
      fx += perpX
      fy += perpY
    } else if (isGather && dist < holdRadius && dist > 0.001) {
      // Strong inward attraction toward hold center
      const norm = 1 - dist / holdRadius
      const falloff = norm * norm
      const pull = (holdAttraction * falloff) / dist
      fx += -dxPointer * pull
      fy += -dyPointer * pull

      // Orbital breathing around the cluster
      const orbitX = -dyPointer * (holdOrbit * falloff) / dist
      const orbitY = dxPointer * (holdOrbit * falloff) / dist
      fx += orbitX
      fy += orbitY
    }

    // 4. Swirl / Vortex force
    if (gesture.swirlDirection !== 0 && gesture.swirlIntensity > 0) {
      const dxSwirl = px - gesture.swirlCenter.x
      const dySwirl = py - gesture.swirlCenter.y
      const distSwirl = Math.hypot(dxSwirl, dySwirl)
      if (distSwirl < vortexRadius && distSwirl > 0.001) {
        const norm = 1 - distSwirl / vortexRadius
        const falloff = norm * norm * gesture.swirlIntensity
        const tanX = -dySwirl / distSwirl
        const tanY = dxSwirl / distSwirl
        const force = vortexStrength * falloff * gesture.swirlDirection
        fx += tanX * force
        fy += tanY * force
      }
    }

    // 5. Flick Burst impulse
    if (hasBurst && burst) {
      const dxBurst = px - burst.x
      const dyBurst = py - burst.y
      const distBurst = Math.hypot(dxBurst, dyBurst)
      if (distBurst < burst.radius && distBurst > 0.001) {
        const norm = 1 - distBurst / burst.radius
        const falloff = norm * norm * norm
        const push = (burstForce * falloff) / distBurst
        fx += dxBurst * push
        fy += dyBurst * push
      }
    }

    // Integrate acceleration to velocity
    vel[idx] += fx * clampedDt
    vel[idx + 1] += fy * clampedDt

    // Velocity clamp to prevent runaway motion
    const speedSq = vel[idx] * vel[idx] + vel[idx + 1] * vel[idx + 1]
    const maxSpeed = 3200
    if (speedSq > maxSpeed * maxSpeed) {
      const scale = maxSpeed / Math.sqrt(speedSq)
      vel[idx] *= scale
      vel[idx + 1] *= scale
    }

    // Integrate velocity to position
    pos[idx] += vel[idx] * clampedDt
    pos[idx + 1] += vel[idx + 1] * clampedDt

    // Dynamic point size based on speed for luminous glint
    const speed = Math.hypot(vel[idx], vel[idx + 1])
    size[i] = Math.min(
      SIMULATION_CONFIG.maxPointSize,
      SIMULATION_CONFIG.basePointSize + speed * 0.003
    )
  }
}
