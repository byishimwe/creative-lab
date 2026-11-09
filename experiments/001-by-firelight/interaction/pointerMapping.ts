import { Camera, Plane, Raycaster, Vector2, Vector3 } from 'three'

const plane = new Plane(new Vector3(0, 0, 1))
const raycaster = new Raycaster()
const ndc = new Vector2()

export function screenToTableWorld(
  clientX: number,
  clientY: number,
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  camera: Camera,
  z: number,
  out: Vector3,
) {
  if (rect.width <= 0 || rect.height <= 0) return false

  ndc.set(
    (clientX - rect.left) / rect.width * 2 - 1,
    1 - (clientY - rect.top) / rect.height * 2,
  )
  plane.constant = -z
  raycaster.setFromCamera(ndc, camera)
  return raycaster.ray.intersectPlane(plane, out) !== null
}
