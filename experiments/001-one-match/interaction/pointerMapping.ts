import * as THREE from 'three'

/**
 * Maps pointer coordinates into world space on the table interaction plane (Z = 0)
 */

const tablePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
const raycaster = new THREE.Raycaster()
const intersectionPoint = new THREE.Vector3()

export function screenToTableWorld(
  clientX: number,
  clientY: number,
  width: number,
  height: number,
  camera: THREE.Camera,
  outVector: THREE.Vector3
): boolean {
  if (width <= 0 || height <= 0) return false

  const ndcX = (clientX / width) * 2 - 1
  const ndcY = -(clientY / height) * 2 + 1

  raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera)

  const hit = raycaster.ray.intersectPlane(tablePlane, intersectionPoint)
  if (hit) {
    outVector.copy(hit)
    return true
  }
  return false
}

export function lerpVector3(current: THREE.Vector3, target: THREE.Vector3, alpha: number) {
  current.x += (target.x - current.x) * alpha
  current.y += (target.y - current.y) * alpha
  current.z += (target.z - current.z) * alpha
}
