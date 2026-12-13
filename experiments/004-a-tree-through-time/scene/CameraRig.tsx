import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import type { PerspectiveCamera } from 'three'

/**
 * Fixed, composed viewpoint that frames the monumental tree silhouette,
 * exposed roots, and foreground leaf carpet across desktop, tablet, and mobile.
 * No orbit controls, no pointer parallax, no camera shake.
 */
export function CameraRig() {
  const { camera, size } = useThree()

  useEffect(() => {
    const cam = camera as PerspectiveCamera
    const aspect = size.width / Math.max(1, size.height)

    // Pull back on narrower / portrait screens so the ~14-wide canopy remains framed
    if (aspect < 0.72) {
      cam.fov = 46
      cam.position.set(0.1, 3.65, 22.8)
      cam.lookAt(0, 3.7, 0)
    } else if (aspect < 1.15) {
      cam.fov = 42
      cam.position.set(0.1, 3.6, 19.6)
      cam.lookAt(0, 3.8, 0)
    } else {
      cam.fov = 38
      cam.position.set(0.1, 3.55, 18.2)
      cam.lookAt(0, 3.75, 0)
    }

    cam.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  return null
}
