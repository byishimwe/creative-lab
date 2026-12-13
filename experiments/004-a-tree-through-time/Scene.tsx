import { Clearing } from './environment/Clearing.tsx'
import { CameraRig } from './scene/CameraRig.tsx'
import { Lighting } from './scene/Lighting.tsx'
import { SkyDome } from './scene/SkyDome.tsx'
import { JapaneseMaple } from './tree/JapaneseMaple.tsx'

export interface SceneProps {
  progressRef: { current: number }
  isLowPower: boolean
  reducedMotion: boolean
}

export default function Scene({ progressRef, isLowPower, reducedMotion }: SceneProps) {
  return (
    <>
      <CameraRig />
      <SkyDome progressRef={progressRef} />
      <Lighting progressRef={progressRef} isLowPower={isLowPower} />
      <Clearing progressRef={progressRef} isLowPower={isLowPower} />
      <JapaneseMaple
        progressRef={progressRef}
        isLowPower={isLowPower}
        reducedMotion={reducedMotion}
      />
    </>
  )
}
