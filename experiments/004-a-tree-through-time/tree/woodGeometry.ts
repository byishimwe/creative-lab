import {
  BufferAttribute,
  BufferGeometry,
  MeshDepthMaterial,
  MeshStandardMaterial,
  RGBADepthPacking,
  Vector3,
} from 'three'
import type { MapleSkeleton } from './treeSkeleton.ts'
import type { BarkTextureSet } from './barkTextures.ts'

export interface WoodMaterialUniforms {
  uProgress: { value: number }
}

/**
 * Merges the entire hierarchical branch & root skeleton into a single BufferGeometry
 * with per-vertex growth attributes for deterministic, reversible GPU growth.
 */
export function buildWoodGeometry(skeleton: MapleSkeleton): BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const spinePositions: number[] = []
  const parentOrigins: number[] = []
  const growTimings: number[] = []
  const orders: number[] = []

  const up = new Vector3(0, 1, 0)
  const altUp = new Vector3(1, 0, 0)
  const tangent = new Vector3()
  const normal = new Vector3()
  const binormal = new Vector3()
  const radialDir = new Vector3()

  let vertexOffset = 0

  for (const branch of skeleton.branches) {
    const tSegs = branch.tubularSegments
    const rSegs = branch.radialSegments
    const orderVal = branch.isRoot ? -1.0 : branch.order

    // Build parallel-transported frame along the curve
    const prevNormal = new Vector3()

    for (let i = 0; i <= tSegs; i++) {
      const t = i / tSegs
      const center = branch.curve.getPoint(t)
      branch.curve.getTangent(t, tangent).normalize()

      if (i === 0) {
        const ref = Math.abs(tangent.dot(up)) > 0.92 ? altUp : up
        binormal.crossVectors(tangent, ref).normalize()
        normal.crossVectors(binormal, tangent).normalize()
        prevNormal.copy(normal)
      } else {
        // Project previous normal onto plane perpendicular to new tangent
        normal.copy(prevNormal).addScaledVector(tangent, -prevNormal.dot(tangent))
        if (normal.lengthSq() < 1e-6) {
          const ref = Math.abs(tangent.dot(up)) > 0.92 ? altUp : up
          normal.crossVectors(tangent, ref).normalize()
        } else {
          normal.normalize()
        }
        binormal.crossVectors(tangent, normal).normalize()
        prevNormal.copy(normal)
      }

      // Organic taper: trunk flares slightly near the base
      const flare =
        !branch.isRoot && branch.order === 0 ? 1.0 + 0.35 * Math.pow(1.0 - t, 2.5) : 1.0
      const baseRingRadius = (branch.baseRadius + (branch.tipRadius - branch.baseRadius) * t) * flare

      for (let j = 0; j <= rSegs; j++) {
        const v = j / rSegs
        const theta = v * Math.PI * 2

        const cosT = Math.cos(theta)
        const sinT = Math.sin(theta)
        radialDir.set(0, 0, 0).addScaledVector(normal, cosT).addScaledVector(binormal, sinT)

        // Subtle organic bark fluting on trunk & roots
        const fluting =
          branch.order === 0
            ? 1.0 + 0.06 * Math.sin(theta * 5.0 + t * 4.0) * (1.0 - t * 0.5)
            : 1.0
        const r = baseRingRadius * fluting

        const px = center.x + radialDir.x * r
        const py = center.y + radialDir.y * r
        const pz = center.z + radialDir.z * r

        positions.push(px, py, pz)
        normals.push(radialDir.x, radialDir.y, radialDir.z)
        uvs.push(v, t * (branch.order === 0 ? 2.5 : 1.2))

        spinePositions.push(center.x, center.y, center.z)
        parentOrigins.push(branch.parentOrigin.x, branch.parentOrigin.y, branch.parentOrigin.z)
        growTimings.push(branch.growStart, branch.growEnd, t)
        orders.push(orderVal)
      }
    }

    const ringStride = rSegs + 1
    for (let i = 0; i < tSegs; i++) {
      for (let j = 0; j < rSegs; j++) {
        const a = vertexOffset + i * ringStride + j
        const b = vertexOffset + (i + 1) * ringStride + j
        const c = vertexOffset + (i + 1) * ringStride + (j + 1)
        const d = vertexOffset + i * ringStride + (j + 1)

        indices.push(a, b, d)
        indices.push(b, c, d)
      }
    }

    vertexOffset += (tSegs + 1) * ringStride
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
  geometry.setAttribute('aSpinePos', new BufferAttribute(new Float32Array(spinePositions), 3))
  geometry.setAttribute('aParentOrigin', new BufferAttribute(new Float32Array(parentOrigins), 3))
  geometry.setAttribute('aGrowTiming', new BufferAttribute(new Float32Array(growTimings), 3))
  geometry.setAttribute('aOrder', new BufferAttribute(new Float32Array(orders), 1))
  geometry.setIndex(indices)
  geometry.computeBoundingSphere()

  return geometry
}

const WOOD_VERTEX_HEADER = /* glsl */ `
uniform float uProgress;
attribute vec3 aSpinePos;
attribute vec3 aParentOrigin;
attribute vec3 aGrowTiming;
attribute float aOrder;

float woodEaseOutCubic(float t) {
  float inv = 1.0 - clamp(t, 0.0, 1.0);
  return 1.0 - inv * inv * inv;
}

vec3 computeGrownWoodPos(vec3 pos, vec3 spinePos, vec3 parentOrig, vec3 growTiming, float orderVal, float progress) {
  float heightT = smoothstep(0.0, 0.38, progress);
  float heightScale = mix(0.24, 1.0, woodEaseOutCubic(heightT));

  float radiusT = smoothstep(0.02, 0.42, progress);
  float radiusScale = mix(0.06, 1.0, pow(clamp(radiusT, 0.0, 1.0), 1.2));

  float trunkAnchorY = -0.04;

  // Roots (orderVal < -0.5): emerge outward from trunk center along terrain
  if (orderVal < -0.5) {
    float rootGrow = woodEaseOutCubic(smoothstep(growTiming.x, growTiming.y, progress));
    if (rootGrow <= 0.002) {
      return vec3(0.0, -5.0, 0.0);
    }
    vec3 scaledOrig = vec3(parentOrig.x * radiusScale, trunkAnchorY + (parentOrig.y - trunkAnchorY) * heightScale, parentOrig.z * radiusScale);
    vec3 scaledSpine = vec3(spinePos.x * mix(0.25, 1.0, rootGrow), spinePos.y, spinePos.z * mix(0.25, 1.0, rootGrow));
    vec3 spine = mix(scaledOrig, scaledSpine, rootGrow);
    vec3 radial = (pos - spinePos) * radiusScale * rootGrow;
    return spine + radial;
  }

  // Trunk (orderVal < 0.5): rises and thickens from sapling to monumental base
  if (orderVal < 0.5) {
    vec3 spine = vec3(
      spinePos.x * heightScale,
      trunkAnchorY + (spinePos.y - trunkAnchorY) * heightScale,
      spinePos.z * heightScale
    );
    vec3 radial = (pos - spinePos) * radiusScale;
    return spine + radial;
  }

  // Branches (orders 1..4): extend hierarchically from their scaled parent attachment
  float branchGrow = woodEaseOutCubic(smoothstep(growTiming.x, growTiming.y, progress));
  if (branchGrow <= 0.002) {
    return vec3(0.0, -5.0, 0.0);
  }
  vec3 scaledParent = vec3(
    parentOrig.x * heightScale,
    trunkAnchorY + (parentOrig.y - trunkAnchorY) * heightScale,
    parentOrig.z * heightScale
  );
  vec3 scaledSpine = vec3(
    spinePos.x * heightScale,
    trunkAnchorY + (spinePos.y - trunkAnchorY) * heightScale,
    spinePos.z * heightScale
  );

  vec3 spine = mix(scaledParent, scaledSpine, branchGrow);
  float tipMask = smoothstep(0.0, 0.22, branchGrow);
  vec3 radial = (pos - spinePos) * radiusScale * tipMask * mix(0.45, 1.0, branchGrow);
  return spine + radial;
}
`

function patchWoodShader(
  shader: { vertexShader: string; uniforms: Record<string, { value: unknown }> },
  uniforms: WoodMaterialUniforms,
) {
  shader.uniforms.uProgress = uniforms.uProgress
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${WOOD_VERTEX_HEADER}`)
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
transformed = computeGrownWoodPos(transformed, aSpinePos, aParentOrigin, aGrowTiming, aOrder, uProgress);`,
    )
}

export function createWoodMaterials(
  textures: BarkTextureSet,
  uniforms: WoodMaterialUniforms,
): {
  material: MeshStandardMaterial
  depthMaterial: MeshDepthMaterial
  dispose: () => void
} {
  const material = new MeshStandardMaterial({
    map: textures.map,
    roughnessMap: textures.roughnessMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.045,
    roughness: 0.92,
    metalness: 0.02,
  })
  material.customProgramCacheKey = () => 'maple-wood-v1'
  material.onBeforeCompile = (shader) => patchWoodShader(shader, uniforms)

  const depthMaterial = new MeshDepthMaterial({
    depthPacking: RGBADepthPacking,
  })
  depthMaterial.customProgramCacheKey = () => 'maple-wood-depth-v1'
  depthMaterial.onBeforeCompile = (shader) => patchWoodShader(shader, uniforms)

  return {
    material,
    depthMaterial,
    dispose: () => {
      material.dispose()
      depthMaterial.dispose()
    },
  }
}
