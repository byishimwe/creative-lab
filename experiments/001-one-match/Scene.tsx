import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import { MathUtils, OrthographicCamera, Vector3 } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import ReferenceStage from './components/ReferenceStage'
import HeldMatch from './components/HeldMatch'
import SceneLighting from './components/SceneLighting'
import Atmosphere from './components/Atmosphere'
import { experienceStore } from './interaction/experienceStore'
import { BOX, CAMERA_HEIGHT, CAMERA_LEAN, CARRY_Z, DRAWER, LANDMARK_CENTERS, LANDMARK_IDS, boxToWorld, drawerMatch, onMatchbox, stageLayout, worldToBox } from './interaction/stageLayout'
import { screenToTableWorld } from './interaction/pointerMapping'
import { soundEngine } from './effects/audioManager'

const directions: Record<string, readonly [number, number]> = {
  ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
}
const canCarry = (phase: string) => phase === 'HOLDING' || phase === 'STRIKING' || phase === 'BURNING'

function createMotion() {
  return {
    target: new Vector3(),
    head: new Vector3(),
    lightPosition: new Vector3(),
    velocity: new Vector3(),
    contact: new Vector3(),
    sparkEvent: 0,
    scrapeDirection: 1,
    intensity: 0,
    catchLight: 0,
    shape: 0,
    pickupAt: -Infinity,
    pickupAngle: 0,
    clock: 0,
    active: false,
    suspended: false,
    skipFrame: false,
    hovering: false,
    idleFrames: 0,
  }
}

export type MatchMotion = ReturnType<typeof createMotion>

export default function Scene({ stage }: { stage: RefObject<HTMLDivElement | null> }) {
  const { camera, gl, invalidate, size } = useThree()
  const aspect = size.width / Math.max(1, size.height)
  const layout = stageLayout(aspect)
  const { x, y, height, boxX, boxY } = layout
  const [motion] = useState(createMotion)
  const [keys] = useState(() => new Set<string>())

  useLayoutEffect(() => {
    if (!(camera instanceof OrthographicCamera)) return
    camera.position.set(x, y - CAMERA_LEAN, CAMERA_HEIGHT)
    camera.lookAt(x, y, 0)
    camera.left = -height * aspect / 2
    camera.right = height * aspect / 2
    camera.top = height / 2
    camera.bottom = -height / 2
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    gl.shadowMap.needsUpdate = true
    invalidate()
  }, [camera, gl, invalidate, x, y, height, aspect])

  useEffect(() => {
    const node = stage.current
    if (!node) return
    const canvas = gl.domElement
    const point = new Vector3()
    const box = { boxX, boxY }
    let pointer: number | null = null
    let contextLost = gl.getContext().isContextLost()
    let frozen = false
    let lastFriction = -Infinity
    let previous = experienceStore.getState()

    const release = (id?: number) => {
      if (pointer === null || (id !== undefined && pointer !== id)) return
      const released = pointer
      pointer = null
      experienceStore.cancelGesture(released)
      if (node.hasPointerCapture(released)) node.releasePointerCapture(released)
    }

    const locate = (e: PointerEvent, z: number) =>
      screenToTableWorld(e.clientX, e.clientY, canvas.getBoundingClientRect(), camera, z, point)

    const hover = (hovering: boolean) => {
      if (motion.hovering === hovering) return
      motion.hovering = hovering
      motion.idleFrames = 8
      invalidate()
    }

    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || pointer !== null || contextLost) return
      const { phase } = experienceStore.getState()
      if (!locate(e, BOX.strikerZ)) return
      const [localX, localY] = worldToBox(point.x, point.y, box)

      if (phase === 'READY' || phase === 'READY_NEXT') {
        if (!onMatchbox(localX, localY)) return
        soundEngine.unlock()
        experienceStore.pickupMatch()
      } else if (!canCarry(phase)) return

      node.focus({ preventScroll: true })
      pointer = e.pointerId
      node.setPointerCapture(pointer)
      experienceStore.beginGesture(pointer, localX, localY)
      if (phase === 'BURNING') {
        if (locate(e, CARRY_Z)) motion.target.copy(point)
      } else {
        motion.target.copy(point)
      }
    }

    const move = (e: PointerEvent) => {
      if (!e.isPrimary || (pointer !== null && pointer !== e.pointerId)) return
      const { phase } = experienceStore.getState()
      if (!locate(e, phase === 'BURNING' ? CARRY_Z : BOX.strikerZ)) return

      const [localX, localY] = worldToBox(point.x, point.y, box)
      hover((phase === 'READY' || phase === 'READY_NEXT') && onMatchbox(localX, localY))
      node.dataset.cursor = motion.hovering ? 'pickup' : canCarry(phase) ? 'carry' : 'rest'

      if (canCarry(phase) && (e.pointerType !== 'touch' || pointer === e.pointerId)) {
        motion.target.copy(point)
      }

      if (pointer === e.pointerId && (phase === 'HOLDING' || phase === 'STRIKING')) {
        // The ignition source stays on the physical strip, even on a fast swipe.
        motion.contact.set(
          ...boxToWorld(
            MathUtils.clamp(localX, BOX.strikerX - BOX.strikerHalfWidth, BOX.strikerX + BOX.strikerHalfWidth),
            MathUtils.clamp(localY, -BOX.strikerHalfLength, BOX.strikerHalfLength),
            box,
          ),
          BOX.strikerZ,
        )
        const contact = experienceStore.moveGesture(pointer, localX, localY)
        if (contact) motion.scrapeDirection = Math.sign(contact)
        if (contact && motion.clock - lastFriction > 0.075) {
          lastFriction = motion.clock
          if (experienceStore.getState().phase !== 'IGNITING') motion.sparkEvent++
          soundEngine.playStrikeFriction(Math.min(1, Math.abs(contact) * 8))
        }
      }
    }

    const up = (e: PointerEvent) => release(e.pointerId)
    const leave = () => {
      hover(false)
      node.dataset.cursor = 'rest'
    }
    const keyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey || experienceStore.getState().phase !== 'BURNING') return
      if (Object.hasOwn(directions, e.code)) {
        e.preventDefault()
        keys.add(e.code)
      } else if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
        e.preventDefault()
        const id = LANDMARK_IDS[Number(e.code.at(-1)) - 1]
        motion.target.set(...LANDMARK_CENTERS[id], CARRY_Z)
      }
    }
    const keyUp = (e: KeyboardEvent) => { keys.delete(e.code) }
    const blur = () => { keys.clear() }
    const interrupt = () => { release(); blur() }

    const syncVisibility = () => {
      const suspended = document.hidden || contextLost || frozen
      motion.suspended = suspended
      experienceStore.setSuspended(suspended)
      motion.skipFrame = true
      if (suspended) {
        interrupt()
        soundEngine.silence()
      } else if (experienceStore.getState().phase === 'BURNING') {
        soundEngine.startCrackle()
      }
      invalidate()
    }
    const freeze = () => { frozen = true; syncVisibility() }
    const resume = () => { frozen = false; syncVisibility() }
    const loseContext = (event: Event) => {
      event.preventDefault()
      contextLost = true
      syncVisibility()
      node.dataset.context = 'lost'
    }
    const restoreContext = () => {
      contextLost = false
      syncVisibility()
      delete node.dataset.context
    }

    const sync = () => {
      const state = experienceStore.getState()
      const before = previous
      previous = state
      if (state.run !== before.run) {
        release()
        keys.clear()
        soundEngine.silence()
        motion.intensity = 0
        motion.catchLight = 0
        motion.shape = 0
        motion.pickupAt = -Infinity
        motion.velocity.set(0, 0, 0)
        motion.hovering = false
        motion.idleFrames = 0
        node.dataset.cursor = 'rest'
      }
      if (state.isMuted !== before.isMuted) {
        soundEngine.setMuted(state.isMuted)
        if (!state.isMuted && state.phase === 'BURNING' && !document.hidden) soundEngine.startCrackle()
      }
      if (state.phase !== before.phase) {
        if (state.phase === 'HOLDING' && before.phase !== 'STRIKING') {
          const slot = drawerMatch(experienceStore.matchesInBox)
          motion.pickupAt = motion.clock
          motion.scrapeDirection = 1
          motion.pickupAngle = Math.PI + BOX.angle + slot.angle
          motion.head.set(...boxToWorld(
            slot.x + Math.sin(slot.angle) * .233,
            DRAWER.y + slot.y - Math.cos(slot.angle) * .233,
            box,
          ), DRAWER.z + .051)
          motion.target.copy(motion.head)
          motion.target.y -= .045
          motion.contact.set(...boxToWorld(BOX.strikerX, -0.23, box), BOX.strikerZ)
          motion.hovering = false
          soundEngine.playPickup()
        }
        if (state.phase === 'IGNITING') {
          motion.head.copy(motion.contact)
          motion.target.copy(motion.contact)
          motion.velocity.set(0, 0, 0)
          motion.sparkEvent++
          soundEngine.playIgnition()
        }
        if (state.phase === 'BURNING') soundEngine.startCrackle()
        if (state.phase === 'EXTINGUISHING') {
          release()
          soundEngine.playExtinction()
        }
        if (state.phase === 'FINAL_REVEAL') {
          release()
          soundEngine.playFinale(state.ending === 'complete')
        }
      }
      if (state.totalDiscoveriesCount > before.totalDiscoveriesCount) soundEngine.playDiscoveryChime()
      invalidate()
    }

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncPreference = () => experienceStore.setReducedMotion(motionPreference.matches)
    const unsubscribe = experienceStore.subscribe(sync)
    syncPreference()
    syncVisibility()
    node.addEventListener('pointerdown', down)
    node.addEventListener('pointermove', move)
    node.addEventListener('pointerup', up)
    node.addEventListener('pointercancel', up)
    node.addEventListener('lostpointercapture', up)
    node.addEventListener('pointerleave', leave)
    node.addEventListener('keydown', keyDown)
    node.addEventListener('keyup', keyUp)
    node.addEventListener('blur', blur)
    window.addEventListener('blur', interrupt)
    document.addEventListener('visibilitychange', syncVisibility)
    document.addEventListener('freeze', freeze)
    document.addEventListener('resume', resume)
    motionPreference.addEventListener('change', syncPreference)
    canvas.addEventListener('webglcontextlost', loseContext)
    canvas.addEventListener('webglcontextrestored', restoreContext)
    return () => {
      unsubscribe()
      release()
      keys.clear()
      soundEngine.silence()
      node.removeEventListener('pointerdown', down)
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerup', up)
      node.removeEventListener('pointercancel', up)
      node.removeEventListener('lostpointercapture', up)
      node.removeEventListener('pointerleave', leave)
      node.removeEventListener('keydown', keyDown)
      node.removeEventListener('keyup', keyUp)
      node.removeEventListener('blur', blur)
      window.removeEventListener('blur', interrupt)
      document.removeEventListener('visibilitychange', syncVisibility)
      document.removeEventListener('freeze', freeze)
      document.removeEventListener('resume', resume)
      motionPreference.removeEventListener('change', syncPreference)
      canvas.removeEventListener('webglcontextlost', loseContext)
      canvas.removeEventListener('webglcontextrestored', restoreContext)
    }
  }, [camera, gl, invalidate, stage, boxX, boxY, motion, keys])

  useFrame((_, rawDelta) => {
    // A suspended renderer can return one large delta before its next normal frame.
    const activeDelta = motion.skipFrame || motion.suspended || document.hidden || rawDelta > 1 ? 0 : rawDelta
    const dt = Math.min(activeDelta, 0.12)
    motion.skipFrame = false
    motion.clock += dt
    const { phase, reducedMotion } = experienceStore.getState()
    const { elapsed, burn } = experienceStore.frame
    const moving = canCarry(phase)
    motion.active = moving || phase === 'IGNITING' || phase === 'EXTINGUISHING'

    if (phase === 'BURNING' && keys.size) {
      let dx = 0
      let dy = 0
      for (const key of keys) {
        dx += directions[key][0]
        dy += directions[key][1]
      }
      const speed = dt * 1.65 / (Math.hypot(dx, dy) || 1)
      motion.target.x = MathUtils.clamp(motion.target.x + dx * speed, x - height * aspect * 0.47, x + height * aspect * 0.47)
      motion.target.y = MathUtils.clamp(motion.target.y + dy * speed, y - height * 0.43, y + height * 0.43)
    }
    if (moving) {
      motion.target.z = phase === 'BURNING' ? CARRY_Z : BOX.strikerZ
      if (phase === 'STRIKING') motion.target.copy(motion.contact)
      motion.velocity.subVectors(motion.target, motion.head).multiplyScalar(reducedMotion ? 0 : 10)
      const lifting = phase === 'HOLDING' && motion.clock - motion.pickupAt < .16
      motion.head.lerp(motion.target, 1 - Math.exp(-dt * (reducedMotion ? 75 : lifting ? 12 : 24)))
    } else {
      motion.velocity.multiplyScalar(Math.exp(-dt * 10))
    }

    let intensity = 0
    let bounce = 0
    if (phase === 'IGNITING') {
      const catchLight = MathUtils.smoothstep(elapsed, 0.035, 0.16)
      const flare = Math.exp(-Math.pow((elapsed - 0.145) / 0.084, 2))
      intensity = catchLight * (0.94 + (reducedMotion ? 0.17 : 1.26) * flare)
      // Broad reflected light falls away before the match settles.
      bounce = (reducedMotion ? .18 : .92) * flare
    } else if (phase === 'BURNING') {
      intensity = (1 - 0.78 * MathUtils.smoothstep(burn, 0.79, 1)) *
        (reducedMotion ? 1 : 1 + 0.055 * Math.sin(motion.clock * 15) + 0.025 * Math.sin(motion.clock * 31))
      intensity *= 1 - 0.79 * MathUtils.smoothstep(experienceStore.settling, 0.05, 1)
    } else if (phase === 'EXTINGUISHING') {
      intensity = 0.23 * Math.exp(-elapsed * 13)
    }
    motion.catchLight = MathUtils.damp(motion.catchLight, bounce, phase === 'IGNITING' ? 29 : 15, dt)
    motion.intensity = MathUtils.damp(motion.intensity, intensity, 24, dt)
    motion.shape = MathUtils.damp(motion.shape, Math.min(1.42, intensity), 20, dt)
    motion.lightPosition.copy(motion.head)
    motion.lightPosition.y += .055 * motion.shape
    motion.lightPosition.z += .083

    experienceStore.tick(activeDelta, motion.head.x, motion.head.y)
    if (!motion.suspended && !document.hidden &&
        (moving || phase === 'ARRIVAL' || phase === 'IGNITING' || phase === 'EXTINGUISHING' ||
         phase === 'FINAL_REVEAL' || motion.idleFrames > 0)) {
      motion.idleFrames = Math.max(0, motion.idleFrames - 1)
      invalidate()
    }
  }, -3)

  return (
    <>
      <color attach="background" args={['#100c09']} />
      <ReferenceStage motion={motion} />
      <HeldMatch motion={motion} />
      <Atmosphere motion={motion} />
      <SceneLighting motion={motion} />
    </>
  )
}
